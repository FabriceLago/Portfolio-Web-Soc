import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import {
  UPLOADS_DIR,
  db,
  deleteSetting,
  getSetting,
  logSecurityEvent,
  pruneExpiredAuthRecords,
  setSetting,
} from './server/db.ts';
import {
  RESET_TOKEN_TTL_MS,
  SESSION_TTL_MS,
  SlidingRateLimiter,
  cleanPlainText,
  computeVerifiedEstimate,
  detectSuspiciousPayload,
  generateSecureToken,
  getClientIp,
  hashPassword,
  loadAndValidateEnv,
  normalizeRedirectPath,
  parseAndValidateImageDataUrl,
  parseCookies,
  sanitizeRedirectHost,
  sha256Hex,
  validateEmail,
  validateHttpUrl,
  validatePasswordStrength,
  verifyConstantTimeSecret,
  verifyPassword,
} from './server/security.ts';

const ENV = loadAndValidateEnv();
const SESSION_COOKIE_NAME = 'fl_session';
const OWNER_EMAIL = 'fabricelago153@icloud.com';

const globalApiLimiter = new SlidingRateLimiter(120, 15 * 60 * 1000);
const contactLimiter = new SlidingRateLimiter(10, 15 * 60 * 1000);
const authLimiter = new SlidingRateLimiter(6, 15 * 60 * 1000);

interface AuthenticatedSession {
  id: string;
  userEmail: string;
  csrfToken: string;
  expiresAt: number;
}

interface AuthedRequest extends Request {
  adminSession?: AuthenticatedSession;
}

function isRequestHttps(req: Request): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string') {
    return proto.split(',')[0].trim().toLowerCase() === 'https';
  }
  return req.secure;
}

function getRequestHost(req: Request): string {
  const fwd = req.headers['x-forwarded-host'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim().toLowerCase();
  }
  return (req.headers.host || '').toLowerCase();
}

function isOriginTrusted(req: Request, origin: string): boolean {
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const reqHost = getRequestHost(req);
    if (reqHost && parsed.host.toLowerCase() === reqHost) return true;
    return ENV.allowedOrigins.includes(parsed.origin);
  } catch {
    return false;
  }
}

function getAdminUserRow(): { email: string; password_hash: string; password_salt: string } | undefined {
  return db
    .prepare('SELECT email, password_hash, password_salt FROM admin_users LIMIT 1')
    .get() as { email: string; password_hash: string; password_salt: string } | undefined;
}

function isAdminConfigured(): boolean {
  return Boolean(ENV.adminPasscode) || Boolean(getAdminUserRow());
}

function extractSessionToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token.length >= 20) return token;
  }
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[SESSION_COOKIE_NAME];
  return cookieToken && cookieToken.length >= 20 ? cookieToken : null;
}

function lookupActiveSession(req: Request): AuthenticatedSession | null {
  const rawToken = extractSessionToken(req);
  if (!rawToken) return null;
  const tokenHash = sha256Hex(rawToken);
  const row = db
    .prepare(
      'SELECT id, user_email, csrf_token, expires_at FROM sessions WHERE token_hash = ? AND expires_at > ?'
    )
    .get(tokenHash, Date.now()) as
    | { id: string; user_email: string; csrf_token: string; expires_at: number }
    | undefined;
  if (!row) return null;
  return {
    id: row.id,
    userEmail: row.user_email,
    csrfToken: row.csrf_token,
    expiresAt: row.expires_at,
  };
}

function createSession(req: Request, res: Response, userEmail: string): {
  sessionToken: string;
  csrfToken: string;
} {
  pruneExpiredAuthRecords();
  const sessionId = generateSecureToken(16);
  const sessionToken = generateSecureToken(32);
  const csrfToken = generateSecureToken(24);
  const expiresAt = Date.now() + SESSION_TTL_MS;

  db.prepare(
    `INSERT INTO sessions (id, token_hash, csrf_token, user_email, ip, user_agent, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    sessionId,
    sha256Hex(sessionToken),
    csrfToken,
    userEmail,
    getClientIp(req),
    cleanPlainText(req.headers['user-agent'] || 'unknown', 200),
    expiresAt,
    new Date().toISOString()
  );

  const https = isRequestHttps(req) || ENV.isProduction;
  res.cookie(SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: https,
    sameSite: https ? 'none' : 'lax',
    ...(https ? { partitioned: true } : {}),
    path: '/',
    maxAge: SESSION_TTL_MS,
  });

  return { sessionToken, csrfToken };
}

function clearSessionCookie(req: Request, res: Response): void {
  const https = isRequestHttps(req) || ENV.isProduction;
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: https,
    sameSite: https ? 'none' : 'lax',
    ...(https ? { partitioned: true } : {}),
    path: '/',
  });
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const session = lookupActiveSession(req);
  if (!session) {
    logSecurityEvent('UNAUTHORIZED_ADMIN_ACCESS', 'warning', getClientIp(req), req.path, 'Missing or expired admin session');
    res.status(401).json({ error: 'Authentification administrateur requise.' });
    return;
  }
  req.adminSession = session;
  next();
}

function requireTrustedOrigin(req: Request, res: Response, next: NextFunction): void {
  const origin = req.headers.origin;
  if (typeof origin === 'string' && !isOriginTrusted(req, origin)) {
    logSecurityEvent('CSRF_ORIGIN_MISMATCH', 'high', getClientIp(req), req.path, `Rejected origin: ${origin}`);
    res.status(403).json({ error: 'Origine de requête non autorisée.' });
    return;
  }
  next();
}

function requireCsrf(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }

  const origin = req.headers.origin;
  if (typeof origin === 'string' && !isOriginTrusted(req, origin)) {
    logSecurityEvent('CSRF_ORIGIN_MISMATCH', 'high', getClientIp(req), req.path, `Rejected origin: ${origin}`);
    res.status(403).json({ error: 'Origine de requête non autorisée.' });
    return;
  }

  const hasBearer = typeof req.headers.authorization === 'string' && req.headers.authorization.startsWith('Bearer ');
  if (typeof origin !== 'string' && !hasBearer && req.headers['x-requested-with'] !== 'XMLHttpRequest') {
    logSecurityEvent('CSRF_HEADER_MISSING', 'warning', getClientIp(req), req.path, 'Missing X-Requested-With on cookie-authenticated mutation');
    res.status(403).json({ error: 'En-tête de protection CSRF manquant.' });
    return;
  }

  const session = req.adminSession;
  if (session) {
    const providedCsrf = req.headers['x-csrf-token'];
    if (
      typeof providedCsrf !== 'string' ||
      !verifyConstantTimeSecret(providedCsrf, session.csrfToken)
    ) {
      logSecurityEvent('CSRF_TOKEN_INVALID', 'high', getClientIp(req), req.path, 'Invalid or missing X-CSRF-Token');
      res.status(403).json({ error: 'Jeton CSRF invalide ou manquant.' });
      return;
    }
  }

  next();
}

export async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // 1. Enforce HTTPS in production (outside localhost loopback) with validated host & path
  app.use((req, res, next) => {
    const host = getRequestHost(req);
    const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1');
    if (ENV.isProduction && !isLocal && !isRequestHttps(req)) {
      const safeHost = sanitizeRedirectHost(host, ENV.appUrl);
      if (!safeHost) {
        res.status(400).json({ error: 'En-tête Host invalide.' });
        return;
      }
      const safePath = normalizeRedirectPath(req.originalUrl || '/');
      res.redirect(301, `https://${safeHost}${safePath}`);
      return;
    }
    next();
  });

  // 2. Security headers middleware (iframe-safe for AI Studio preview)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    if (isRequestHttps(req) || ENV.isProduction) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    const cspDirectives = [
      "default-src 'self'",
      ENV.isProduction
        ? "script-src 'self'"
        : "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob:",
      "connect-src 'self' ws: wss:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ];
    res.setHeader('Content-Security-Policy', cspDirectives.join('; '));
    next();
  });

  // 3. Block exposed dotfiles, DB files, server source, source maps, and malformed/traversal URIs
  app.use((req, res, next) => {
    let decodedPath = '';
    try {
      decodedPath = decodeURIComponent(req.path || '');
    } catch {
      logSecurityEvent(
        'MALFORMED_URI_PROBE',
        'warning',
        getClientIp(req),
        String(req.originalUrl || '').slice(0, 120),
        'Blocked malformed percent-encoded URI'
      );
      res.status(400).json({ error: 'URL invalide.' });
      return;
    }

    const rawUrl = String(req.originalUrl || '');
    const blocked =
      /^\/(\.env|\.git|data\/|server(\.ts|\/)|package\.json|bun\.lock)/i.test(decodedPath) ||
      /\.(db|db-wal|db-shm|pem|key|map)$/i.test(decodedPath) ||
      decodedPath.includes('..') ||
      /(%2e%2e|%252e|\.\.\\)/i.test(rawUrl);
    if (blocked) {
      logSecurityEvent(
        'EXPOSED_FILE_PROBE',
        'high',
        getClientIp(req),
        req.path,
        'Blocked request targeting sensitive path or hidden file'
      );
      res.status(404).json({ error: 'Ressource introuvable.' });
      return;
    }
    next();
  });

  // 4. Strict CORS for /api/* (no wildcard on API endpoints)
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    res.setHeader('Vary', 'Origin');
    if (typeof origin === 'string') {
      if (!isOriginTrusted(req, origin)) {
        logSecurityEvent('CORS_BLOCKED', 'warning', getClientIp(req), req.path, `Blocked CORS origin: ${origin}`);
        res.status(403).json({ error: 'Origine CORS refusée.' });
        return;
      }
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-CSRF-Token, X-Requested-With');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // 5. Strict JSON payload size limits (default 256 KB; portrait route explicitly capped to 3.2 MB base64 for 2 MB binary)
  app.use('/api/admin/portrait', express.json({ limit: '3.2mb' }));
  app.use('/api', express.json({ limit: '256kb' }));

  // 6. Global API rate limiting + suspicious payload monitor
  app.use('/api', (req, res, next) => {
    const ip = getClientIp(req);
    const rate = globalApiLimiter.check(`global:${ip}`);
    if (!rate.allowed) {
      logSecurityEvent('RATE_LIMIT_EXCEEDED', 'warning', ip, req.path, 'Global API rate limit reached');
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({ error: 'Trop de requêtes. Veuillez patienter avant de réessayer.' });
      return;
    }

    let decodedUrl = req.originalUrl;
    try {
      decodedUrl = decodeURIComponent(req.originalUrl);
    } catch {
      // Keep raw originalUrl if malformed
    }
    const inspectTarget = `${req.originalUrl} ${decodedUrl} ${
      req.path.includes('/portrait') ? '' : JSON.stringify(req.body || {})
    }`;
    const suspicious = detectSuspiciousPayload(inspectTarget);
    if (suspicious) {
      logSecurityEvent(suspicious, 'high', ip, req.path, 'Suspicious pattern detected in API request');
    }
    next();
  });

  // Prevent caching of sensitive authentication and admin API responses
  app.use(['/api/auth', '/api/admin'], (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    next();
  });

  // ---------- PUBLIC ROUTES ----------

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/portfolio', (_req, res) => {
    const customRows = db
      .prepare('SELECT * FROM custom_projects ORDER BY created_at DESC')
      .all() as Array<Record<string, string | null>>;

    const customProjects = customRows.map((row) => ({
      id: row.id,
      title: row.title,
      category: row.category,
      year: row.year,
      role: row.role,
      summary: row.summary,
      challenge: row.challenge,
      solution: row.solution,
      outcomes: JSON.parse(row.outcomes_json || '[]'),
      stack: JSON.parse(row.stack_json || '[]'),
      visualKey: row.visual_key,
      codeLanguage: row.code_language,
      codeSnippet: row.code_snippet,
      liveUrl: row.live_url || undefined,
      repoUrl: row.repo_url || undefined,
    }));

    const linkRows = db
      .prepare('SELECT project_id, live_url, repo_url FROM project_links')
      .all() as Array<{ project_id: string; live_url: string | null; repo_url: string | null }>;

    const projectLinks: Record<string, { liveUrl?: string; repoUrl?: string }> = {};
    for (const row of linkRows) {
      projectLinks[row.project_id] = {
        liveUrl: row.live_url || undefined,
        repoUrl: row.repo_url || undefined,
      };
    }

    const recommendations = db
      .prepare('SELECT id, author, role, context, quote FROM recommendations ORDER BY created_at DESC')
      .all();

    let socialLinks = { linkedinUrl: '', githubUrl: '', bookingUrl: '' };
    const savedSocial = getSetting('social_links');
    if (savedSocial) {
      try {
        socialLinks = { ...socialLinks, ...JSON.parse(savedSocial) };
      } catch {
        // Keep defaults
      }
    }

    const portraitFile = getSetting('portrait_file');
    const portraitVersion = getSetting('portrait_version') || '1';

    res.json({
      customProjects,
      projectLinks,
      recommendations,
      socialLinks,
      portraitUrl: portraitFile ? `/api/portrait?v=${encodeURIComponent(portraitVersion)}` : '',
    });
  });

  app.get('/api/portrait', (_req, res) => {
    const filename = getSetting('portrait_file');
    const mime = getSetting('portrait_mime');
    if (!filename || !mime) {
      res.status(404).end();
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, path.basename(filename));
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    res.setHeader('Content-Type', mime);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    res.setHeader('Content-Disposition', `inline; filename="${path.basename(resolved)}"`);
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.sendFile(resolved);
  });

  // Server-side SME Quote Estimator price & VAT verification
  app.post('/api/estimate', (req, res) => {
    const rate = contactLimiter.check(`estimate:${getClientIp(req)}`);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({ error: 'Trop d’estimations demandées. Patientez un instant.' });
      return;
    }

    const { projectType, addons, pace } = req.body || {};
    const verified = computeVerifiedEstimate(projectType, addons, pace, ENV.signingSecret);
    if (!verified) {
      res.status(400).json({ error: 'Paramètres de devis invalides.' });
      return;
    }
    res.json(verified);
  });

  // Server-side validated Contact & 15-min Booking submission
  app.post('/api/contact', (req, res) => {
    const ip = getClientIp(req);
    const rate = contactLimiter.check(`contact:${ip}`);
    if (!rate.allowed) {
      logSecurityEvent('CONTACT_RATE_LIMIT', 'warning', ip, req.path, 'Contact form rate limit exceeded');
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({ error: 'Trop de messages envoyés. Réessayez dans quelques minutes.' });
      return;
    }

    const mode = req.body?.mode === 'booking' ? 'booking' : 'message';
    const name = cleanPlainText(req.body?.name, 100);
    const email = validateEmail(req.body?.email);
    const subject = cleanPlainText(req.body?.subject, 160) || 'Contact portfolio';
    const message = cleanPlainText(req.body?.message, 2500);
    const bookingDay = cleanPlainText(req.body?.bookingDay, 20);
    const bookingSlot = cleanPlainText(req.body?.bookingSlot, 10);

    if (!name || name.length < 2) {
      res.status(400).json({ error: 'Veuillez indiquer votre nom (minimum 2 caractères).' });
      return;
    }
    if (!email) {
      res.status(400).json({ error: 'Veuillez indiquer une adresse e-mail valide.' });
      return;
    }
    if (mode === 'message' && message.length < 10) {
      res.status(400).json({ error: 'Veuillez écrire un message d’au moins 10 caractères.' });
      return;
    }
    if (mode === 'booking' && (!/^\d{4}-\d{2}-\d{2}$/.test(bookingDay) || !/^\d{2}:\d{2}$/.test(bookingSlot))) {
      res.status(400).json({ error: 'Veuillez sélectionner un jour et un créneau valides.' });
      return;
    }

    const id = `inq-${generateSecureToken(10)}`;
    db.prepare(
      `INSERT INTO inquiries (id, mode, name, email, subject, message, booking_day, booking_slot, ip, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      mode,
      name,
      email,
      subject,
      mode === 'booking' ? message || `Demande d'appel 15 min le ${bookingDay} à ${bookingSlot}` : message,
      mode === 'booking' ? bookingDay : null,
      mode === 'booking' ? bookingSlot : null,
      ip,
      new Date().toISOString()
    );

    res.status(201).json({ ok: true, id });
  });

  // ---------- AUTHENTICATION & PASSWORD RESET ROUTES ----------

  app.get('/api/auth/status', (req, res) => {
    const session = lookupActiveSession(req);
    res.json({
      configured: isAdminConfigured(),
      envOverride: Boolean(ENV.adminPasscode),
      authenticated: Boolean(session),
      email: session?.userEmail || null,
      csrfToken: session?.csrfToken || null,
    });
  });

  // One-time first-run admin setup (atomic transaction; locks permanently once claimed or when ADMIN_PASSCODE env var is set)
  app.post('/api/auth/setup', requireTrustedOrigin, (req, res) => {
    const ip = getClientIp(req);
    const rate = authLimiter.check(`auth:${ip}`);
    if (!rate.allowed) {
      logSecurityEvent('AUTH_RATE_LIMIT', 'warning', ip, req.path, 'Setup rate limit exceeded');
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({ error: 'Trop de tentatives. Patientez quelques minutes.' });
      return;
    }

    if (ENV.adminPasscode) {
      logSecurityEvent('DUPLICATE_SETUP_ATTEMPT', 'high', ip, req.path, 'Attempted setup while ADMIN_PASSCODE env override is active');
      res.status(403).json({ error: 'Le compte administrateur est déjà configuré.' });
      return;
    }

    const email = validateEmail(req.body?.email || OWNER_EMAIL) || OWNER_EMAIL;
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const strengthErr = validatePasswordStrength(password);
    if (strengthErr) {
      res.status(400).json({ error: strengthErr });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const now = new Date().toISOString();

    let created = false;
    db.exec('BEGIN IMMEDIATE');
    try {
      const existing = db.prepare('SELECT COUNT(*) as cnt FROM admin_users').get() as { cnt: number };
      if (existing.cnt === 0) {
        db.prepare(
          `INSERT INTO admin_users (email, password_hash, password_salt, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?)`
        ).run(email, hash, salt, now, now);
        created = true;
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    if (!created) {
      logSecurityEvent('DUPLICATE_SETUP_ATTEMPT', 'high', ip, req.path, 'Attempted first-run setup after admin already configured');
      res.status(403).json({ error: 'Le compte administrateur est déjà configuré.' });
      return;
    }

    const { sessionToken, csrfToken } = createSession(req, res, email);
    logSecurityEvent('ADMIN_SETUP_COMPLETED', 'info', ip, req.path, `Admin account claimed for ${email}`);
    res.status(201).json({ ok: true, email, csrfToken, sessionToken });
  });

  app.post('/api/auth/login', requireTrustedOrigin, (req, res) => {
    const ip = getClientIp(req);
    const rate = authLimiter.check(`auth:${ip}`);
    if (!rate.allowed) {
      logSecurityEvent('LOGIN_RATE_LIMIT', 'high', ip, req.path, 'Repeated login attempts throttled');
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({ error: 'Trop de tentatives de connexion. Réessayez plus tard.' });
      return;
    }

    if (!isAdminConfigured()) {
      res.status(400).json({ error: 'Créez d’abord votre mot de passe administrateur.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const adminRow = getAdminUserRow();
    let valid = false;
    let userEmail = adminRow?.email || OWNER_EMAIL;

    if (ENV.adminPasscode) {
      valid = verifyConstantTimeSecret(password, ENV.adminPasscode);
    } else if (adminRow) {
      valid = verifyPassword(password, adminRow.password_hash, adminRow.password_salt);
    }

    if (!valid) {
      logSecurityEvent('AUTH_FAILURE', 'high', ip, req.path, 'Invalid admin login attempt');
      res.status(401).json({ error: 'Identifiants invalides.' });
      return;
    }

    const { sessionToken, csrfToken } = createSession(req, res, userEmail);
    logSecurityEvent('ADMIN_LOGIN_SUCCESS', 'info', ip, req.path, `Admin signed in (${userEmail})`);
    res.json({ ok: true, email: userEmail, csrfToken, sessionToken });
  });

  app.post('/api/auth/logout', requireAdmin, requireCsrf, (req: AuthedRequest, res) => {
    if (req.adminSession) {
      db.prepare('DELETE FROM sessions WHERE id = ?').run(req.adminSession.id);
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // Expiring single-use password reset token (15 minutes TTL, stored hashed in DB)
  app.post('/api/auth/reset-request', requireAdmin, requireCsrf, (req: AuthedRequest, res) => {
    const ip = getClientIp(req);
    const rate = authLimiter.check(`reset:${ip}`);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({ error: 'Trop de demandes de réinitialisation.' });
      return;
    }
    if (ENV.adminPasscode) {
      res.status(400).json({
        error: 'Le mot de passe est défini via la variable serveur ADMIN_PASSCODE (modifiez-la dans Settings → Secrets).',
      });
      return;
    }

    const userEmail = req.adminSession?.userEmail || OWNER_EMAIL;
    const rawToken = generateSecureToken(24);
    const expiresAt = Date.now() + RESET_TOKEN_TTL_MS;

    db.prepare('DELETE FROM password_resets WHERE user_email = ?').run(userEmail);
    db.prepare(
      `INSERT INTO password_resets (id, user_email, token_hash, expires_at, used_at, created_at)
       VALUES (?, ?, ?, ?, NULL, ?)`
    ).run(generateSecureToken(12), userEmail, sha256Hex(rawToken), expiresAt, new Date().toISOString());

    logSecurityEvent('PASSWORD_RESET_ISSUED', 'info', ip, req.path, 'Issued 15-minute single-use password reset token');
    res.json({
      ok: true,
      resetToken: rawToken,
      expiresAt,
      ttlMinutes: 15,
    });
  });

  app.post('/api/auth/reset-confirm', requireTrustedOrigin, (req, res) => {
    const ip = getClientIp(req);
    const rate = authLimiter.check(`reset-confirm:${ip}`);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({ error: 'Trop de tentatives. Réessayez plus tard.' });
      return;
    }

    if (ENV.adminPasscode) {
      res.status(400).json({
        error: 'Le mot de passe est défini via la variable serveur ADMIN_PASSCODE (modifiez-la dans Settings → Secrets).',
      });
      return;
    }

    const rawToken = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const strengthErr = validatePasswordStrength(newPassword);
    if (!rawToken || strengthErr) {
      res.status(400).json({ error: strengthErr || 'Jeton de réinitialisation requis.' });
      return;
    }

    const tokenHash = sha256Hex(rawToken);
    const { hash, salt } = hashPassword(newPassword);
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();

    let rotated = false;
    db.exec('BEGIN IMMEDIATE');
    try {
      const resetRow = db
        .prepare(
          'SELECT id, user_email FROM password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?'
        )
        .get(tokenHash, nowMs) as { id: string; user_email: string } | undefined;

      if (resetRow) {
        const consume = db
          .prepare('UPDATE password_resets SET used_at = ? WHERE id = ? AND used_at IS NULL AND expires_at > ?')
          .run(nowIso, resetRow.id, nowMs);
        if (consume.changes === 1) {
          db.prepare('UPDATE admin_users SET password_hash = ?, password_salt = ?, updated_at = ? WHERE email = ?').run(
            hash,
            salt,
            nowIso,
            resetRow.user_email
          );
          // Revoke all existing sessions after password change
          db.prepare('DELETE FROM sessions WHERE user_email = ?').run(resetRow.user_email);
          rotated = true;
        }
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    if (!rotated) {
      logSecurityEvent('INVALID_OR_EXPIRED_RESET_TOKEN', 'warning', ip, req.path, 'Rejected expired/invalid password reset token');
      res.status(400).json({ error: 'Lien de réinitialisation invalide ou expiré (validité 15 min).' });
      return;
    }

    clearSessionCookie(req, res);
    logSecurityEvent('PASSWORD_RESET_COMPLETED', 'info', ip, req.path, 'Admin password rotated & active sessions revoked');
    res.json({ ok: true });
  });

  // ---------- LOCKED ADMIN ROUTES (Auth + CSRF required) ----------

  app.post('/api/admin/projects', requireAdmin, requireCsrf, (req: AuthedRequest, res) => {
    const title = cleanPlainText(req.body?.title, 140);
    const category = ['Cybersécurité', 'Full-Stack', 'UX/UI'].includes(req.body?.category)
      ? req.body.category
      : 'Full-Stack';
    const year = cleanPlainText(req.body?.year, 12) || '2026';
    const role = cleanPlainText(req.body?.role, 120) || 'Développeur Web';
    const summary = cleanPlainText(req.body?.summary, 1000);
    const liveCheck = validateHttpUrl(req.body?.liveUrl);
    const repoCheck = validateHttpUrl(req.body?.repoUrl);

    if (!title || !summary) {
      res.status(400).json({ error: 'Le titre et la description sont obligatoires.' });
      return;
    }
    if (!liveCheck.ok || !repoCheck.ok) {
      res.status(400).json({ error: 'Les URLs doivent commencer par https:// ou http://.' });
      return;
    }

    const stack: string[] = Array.isArray(req.body?.stack)
      ? req.body.stack.map((s: unknown) => cleanPlainText(s, 40)).filter(Boolean).slice(0, 8)
      : ['Web'];

    const project = {
      id: `custom-${Date.now()}`,
      title,
      category,
      year,
      role,
      summary,
      challenge: summary,
      solution: 'Projet enregistré via l’espace administrateur sécurisé.',
      outcomes: [
        'Interface responsive adaptée aux écrans desktop et mobiles',
        'Validation serveur et architecture maintenable',
      ],
      stack: stack.length > 0 ? stack : ['Web'],
      visualKey: 'custom',
      codeLanguage: 'TypeScript',
      codeSnippet: `export const project = {\n  title: ${JSON.stringify(title)},\n  category: ${JSON.stringify(category)},\n  year: ${JSON.stringify(year)},\n  stack: ${JSON.stringify(stack)}\n};`,
      liveUrl: liveCheck.value || undefined,
      repoUrl: repoCheck.value || undefined,
    };

    db.prepare(
      `INSERT INTO custom_projects
       (id, title, category, year, role, summary, challenge, solution, outcomes_json, stack_json, visual_key, code_language, code_snippet, live_url, repo_url, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      project.id,
      project.title,
      project.category,
      project.year,
      project.role,
      project.summary,
      project.challenge,
      project.solution,
      JSON.stringify(project.outcomes),
      JSON.stringify(project.stack),
      project.visualKey,
      project.codeLanguage,
      project.codeSnippet,
      project.liveUrl || null,
      project.repoUrl || null,
      new Date().toISOString()
    );

    res.status(201).json({ project });
  });

  app.delete('/api/admin/projects/:id', requireAdmin, requireCsrf, (req, res) => {
    const id = cleanPlainText(req.params.id, 64);
    db.prepare('DELETE FROM custom_projects WHERE id = ?').run(id);
    res.json({ ok: true });
  });

  app.put('/api/admin/project-links/:projectId', requireAdmin, requireCsrf, (req, res) => {
    const projectId = cleanPlainText(req.params.projectId, 64);
    const liveCheck = validateHttpUrl(req.body?.liveUrl);
    const repoCheck = validateHttpUrl(req.body?.repoUrl);

    if (!projectId || !liveCheck.ok || !repoCheck.ok) {
      res.status(400).json({ error: 'URLs invalides (seuls https:// et http:// sont autorisés).' });
      return;
    }

    db.prepare(
      `INSERT INTO project_links (project_id, live_url, repo_url, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(project_id) DO UPDATE SET live_url = excluded.live_url, repo_url = excluded.repo_url, updated_at = excluded.updated_at`
    ).run(projectId, liveCheck.value, repoCheck.value, new Date().toISOString());

    res.json({
      projectId,
      liveUrl: liveCheck.value || undefined,
      repoUrl: repoCheck.value || undefined,
    });
  });

  app.post('/api/admin/recommendations', requireAdmin, requireCsrf, (req, res) => {
    const author = cleanPlainText(req.body?.author, 100);
    const role = cleanPlainText(req.body?.role, 120) || 'Collaborateur / Client';
    const context = cleanPlainText(req.body?.context, 120) || 'Recommandation vérifiée';
    const quote = cleanPlainText(req.body?.quote, 1000);

    if (!author || !quote) {
      res.status(400).json({ error: 'Le nom et le texte de la recommandation sont requis.' });
      return;
    }

    const item = {
      id: `rec-${Date.now()}`,
      author,
      role,
      context,
      quote,
    };

    db.prepare(
      `INSERT INTO recommendations (id, author, role, context, quote, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(item.id, item.author, item.role, item.context, item.quote, new Date().toISOString());

    res.status(201).json({ recommendation: item });
  });

  app.delete('/api/admin/recommendations/:id', requireAdmin, requireCsrf, (req, res) => {
    const id = cleanPlainText(req.params.id, 64);
    db.prepare('DELETE FROM recommendations WHERE id = ?').run(id);
    res.json({ ok: true });
  });

  app.put('/api/admin/social-links', requireAdmin, requireCsrf, (req, res) => {
    const linkedin = validateHttpUrl(req.body?.linkedinUrl);
    const github = validateHttpUrl(req.body?.githubUrl);
    const booking = validateHttpUrl(req.body?.bookingUrl);

    if (!linkedin.ok || !github.ok || !booking.ok) {
      res.status(400).json({ error: 'Chaque lien doit utiliser le protocole https:// ou http://.' });
      return;
    }

    const links = {
      linkedinUrl: linkedin.value || '',
      githubUrl: github.value || '',
      bookingUrl: booking.value || '',
    };

    setSetting('social_links', JSON.stringify(links));
    res.json({ socialLinks: links });
  });

  app.post('/api/admin/portrait', requireAdmin, requireCsrf, (req, res) => {
    const validated = parseAndValidateImageDataUrl(req.body?.dataUrl);
    if (!validated) {
      logSecurityEvent(
        'REJECTED_FILE_UPLOAD',
        'warning',
        getClientIp(req),
        req.path,
        'Rejected portrait upload (invalid magic bytes, unsupported MIME, or > 2MB)'
      );
      res.status(400).json({
        error: 'Fichier refusé : seules les images JPEG, PNG ou WebP valides (max 2 Mo) sont acceptées.',
      });
      return;
    }

    const filename = `portrait.${validated.ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Chemin de fichier invalide.' });
      return;
    }

    // Remove previous portrait file if extension changed
    const prevFile = getSetting('portrait_file');
    if (prevFile && prevFile !== filename) {
      const prevPath = path.resolve(UPLOADS_DIR, path.basename(prevFile));
      if (prevPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(prevPath)) {
        fs.unlinkSync(prevPath);
      }
    }

    fs.writeFileSync(targetPath, validated.buffer, { mode: 0o600 });
    const version = String(Date.now());
    setSetting('portrait_file', filename);
    setSetting('portrait_mime', validated.mime);
    setSetting('portrait_version', version);

    res.json({ portraitUrl: `/api/portrait?v=${version}` });
  });

  app.delete('/api/admin/portrait', requireAdmin, requireCsrf, (_req, res) => {
    const prevFile = getSetting('portrait_file');
    if (prevFile) {
      const prevPath = path.resolve(UPLOADS_DIR, path.basename(prevFile));
      if (prevPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(prevPath)) {
        fs.unlinkSync(prevPath);
      }
    }
    deleteSetting('portrait_file');
    deleteSetting('portrait_mime');
    deleteSetting('portrait_version');
    res.json({ ok: true });
  });

  app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
    const rows = db
      .prepare(
        'SELECT id, mode, name, email, subject, message, booking_day, booking_slot, created_at FROM inquiries ORDER BY created_at DESC LIMIT 50'
      )
      .all();
    res.json({ inquiries: rows });
  });

  app.get('/api/admin/security-events', requireAdmin, (_req, res) => {
    const rows = db
      .prepare(
        'SELECT id, event_type, severity, ip, path, details, created_at FROM security_events ORDER BY id DESC LIMIT 60'
      )
      .all();
    res.json({ events: rows });
  });

  // Unknown API route JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Route API introuvable.' });
  });

  // 7. Frontend serving (Vite dev middleware in dev, hardened dist/ in production)
  if (!ENV.isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        dotfiles: 'deny',
        index: false,
      })
    );
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  // 8. Production-safe error handler (no stack traces or debug internals leaked)
  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    const status =
      typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 500;

    if (status === 413) {
      logSecurityEvent('PAYLOAD_TOO_LARGE', 'warning', getClientIp(req), req.path, 'Request exceeded body size limit');
      res.status(413).json({ error: 'Fichier ou requête trop volumineux (limite 2 Mo).' });
      return;
    }

    if (!ENV.isProduction) {
      console.error('[server error]', err);
    }
    logSecurityEvent('SERVER_ERROR', 'warning', getClientIp(req), req.path, `Handled HTTP ${status}`);
    res.status(status >= 400 && status < 600 ? status : 500).json({
      error: status === 400 ? 'Requête invalide.' : 'Une erreur interne est survenue.',
    });
  });

  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  createServer().then((app) => {
    app.listen(ENV.port, '0.0.0.0', () => {
      console.log(
        `Portfolio server running on http://0.0.0.0:${ENV.port} (${ENV.isProduction ? 'production' : 'development'})`
      );
    });
  });
}
