import crypto from 'node:crypto';
import type { Request } from 'express';

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB strict cap
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
export const RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes

// Server-only signing secret with cryptographically random in-memory fallback
const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

export interface EnvConfig {
  port: number;
  isProduction: boolean;
  appUrl: string;
  adminPasscode: string;
  allowedOrigins: string[];
  signingSecret: string;
}

export function loadAndValidateEnv(): EnvConfig {
  const rawPort = Number(process.env.PORT || 3000);
  const port = Number.isInteger(rawPort) && rawPort > 0 && rawPort < 65536 ? rawPort : 3000;
  const isProduction = process.env.NODE_ENV === 'production';
  const appUrl = (process.env.APP_URL || '').trim();
  const adminPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter((o) => /^https?:\/\/[^/\s]+$/i.test(o));

  if (appUrl && /^https?:\/\/[^/\s]+/i.test(appUrl)) {
    try {
      const origin = new URL(appUrl).origin;
      if (!allowedOrigins.includes(origin)) allowedOrigins.push(origin);
    } catch {
      // Ignore malformed APP_URL
    }
  }

  const signingSecret = (process.env.SESSION_SECRET || '').trim() || EPHEMERAL_FALLBACK_SECRET;

  return {
    port,
    isProduction,
    appUrl,
    adminPasscode,
    allowedOrigins,
    signingSecret,
  };
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

export function generateSecureToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(storedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function verifyConstantTimeSecret(candidate: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(candidate, 'utf8').digest();
  const b = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

export function validatePasswordStrength(password: string): string | null {
  if (typeof password !== 'string' || password.length < 10) {
    return 'Le mot de passe doit contenir au moins 10 caractères.';
  }
  if (password.length > 128) {
    return 'Le mot de passe ne peut pas dépasser 128 caractères.';
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
    return 'Le mot de passe doit inclure une majuscule, une minuscule et un chiffre.';
  }
  return null;
}

export function cleanPlainText(input: unknown, maxLength: number): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function validateEmail(email: unknown): string | null {
  if (typeof email !== 'string') return null;
  const trimmed = email.trim().toLowerCase();
  if (trimmed.length > 160) return null;
  const emailRegex = /^[^\s@<>()[\]\\.,;:\s@"]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
  return emailRegex.test(trimmed) ? trimmed : null;
}

export function validateHttpUrl(input: unknown): { ok: boolean; value: string | null } {
  if (input === undefined || input === null || input === '') {
    return { ok: true, value: null };
  }
  if (typeof input !== 'string') return { ok: false, value: null };
  const trimmed = input.trim();
  if (!trimmed) return { ok: true, value: null };
  if (trimmed.length > 500) return { ok: false, value: null };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { ok: false, value: null };
    }
    return { ok: true, value: parsed.toString() };
  } catch {
    return { ok: false, value: null };
  }
}

export interface ValidatedImage {
  mime: 'image/jpeg' | 'image/png' | 'image/webp';
  ext: 'jpg' | 'png' | 'webp';
  buffer: Buffer;
}

/**
 * Validates uploaded image payload strictly via magic bytes and size cap (2 MB).
 * Rejects SVG, HTML, scripts, and disguised binaries.
 */
export function parseAndValidateImageDataUrl(dataUrl: unknown): ValidatedImage | null {
  if (typeof dataUrl !== 'string') return null;
  const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl.trim());
  if (!match) return null;

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) return null;

  // Magic-byte verification
  const isJpeg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;
  const isWebp =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  if (isJpeg) return { mime: 'image/jpeg', ext: 'jpg', buffer };
  if (isPng) return { mime: 'image/png', ext: 'png', buffer };
  if (isWebp) return { mime: 'image/webp', ext: 'webp', buffer };
  return null;
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

export function sanitizeRedirectHost(rawHost: string, appUrl: string): string | null {
  if (appUrl) {
    try {
      const parsed = new URL(appUrl);
      if (parsed.host) return parsed.host.toLowerCase();
    } catch {
      // Fall through to strict host validation
    }
  }
  const candidate = rawHost.trim().toLowerCase();
  if (!candidate || candidate.length > 253) return null;
  if (!/^[a-z0-9.-]+(:\d{1,5})?$/.test(candidate) || candidate.includes('..')) {
    return null;
  }
  return candidate;
}

export function normalizeRedirectPath(rawUrl: string): string {
  if (typeof rawUrl !== 'string' || !rawUrl) return '/';
  const cleaned = rawUrl.replace(/[\r\n]/g, '');
  return `/${cleaned.replace(/^\/+/, '')}`;
}

export function parseCookies(cookieHeader?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

// Sliding-window in-memory rate limiter
interface RateEntry {
  timestamps: number[];
}

export class SlidingRateLimiter {
  private readonly buckets = new Map<string, RateEntry>();
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly maxBuckets = 2000;

  constructor(maxRequests: number, windowMs: number) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  private pruneExpired(cutoff: number): void {
    for (const [k, v] of this.buckets.entries()) {
      const active = v.timestamps.filter((t) => t > cutoff);
      if (active.length === 0) {
        this.buckets.delete(k);
      } else {
        v.timestamps = active;
      }
    }
    if (this.buckets.size > this.maxBuckets) {
      const overflow = this.buckets.size - this.maxBuckets;
      let removed = 0;
      for (const k of this.buckets.keys()) {
        this.buckets.delete(k);
        removed += 1;
        if (removed >= overflow) break;
      }
    }
  }

  check(key: string): { allowed: boolean; retryAfterSec: number; remaining: number } {
    const now = Date.now();
    const cutoff = now - this.windowMs;

    if (this.buckets.size > 500) {
      this.pruneExpired(cutoff);
    }

    const entry = this.buckets.get(key) ?? { timestamps: [] };
    entry.timestamps = entry.timestamps.filter((t) => t > cutoff);

    if (entry.timestamps.length >= this.maxRequests) {
      const oldest = entry.timestamps[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000));
      this.buckets.set(key, entry);
      return { allowed: false, retryAfterSec, remaining: 0 };
    }

    entry.timestamps.push(now);
    this.buckets.set(key, entry);
    return {
      allowed: true,
      retryAfterSec: 0,
      remaining: Math.max(0, this.maxRequests - entry.timestamps.length),
    };
  }
}

const SUSPICIOUS_PATTERNS: { name: string; regex: RegExp }[] = [
  { name: 'PATH_TRAVERSAL_PROBE', regex: /(\.\.\/|\.\.\\|%2e%2e|%252e)/i },
  { name: 'SQLI_PROBE', regex: /(\bunion\b[\s+]+select\b|'\s*or\s*'1'\s*=\s*'1|\bdrop\s+table\b|--\s*$)/i },
  { name: 'XSS_PROBE', regex: /(<script\b|javascript:|onerror\s*=|onload\s*=)/i },
];

export function detectSuspiciousPayload(input: string): string | null {
  for (const p of SUSPICIOUS_PATTERNS) {
    if (p.regex.test(input)) return p.name;
  }
  return null;
}

// Authoritative server-side catalog & price verification for the SME Quote Estimator
const SERVER_PROJECT_PRICES: Record<
  string,
  { label: string; baseMin: number; baseMax: number; weeks: [number, number] }
> = {
  vitrine: { label: 'Site vitrine PME & identité web', baseMin: 1200, baseMax: 2400, weeks: [2, 4] },
  metier: { label: 'Application métier / portail interne', baseMin: 2800, baseMax: 5500, weeks: [4, 8] },
  refonte: { label: 'Refonte UX/UI & audit technique', baseMin: 950, baseMax: 1900, weeks: [1, 3] },
};

const SERVER_ADDON_PRICES: Record<string, { label: string; addMin: number; addMax: number }> = {
  ux: { label: 'Maquettes UX/UI & WCAG AA', addMin: 400, addMax: 700 },
  seo: { label: 'SEO local + JSON-LD', addMin: 250, addMax: 450 },
  backend: { label: 'API .NET / base SQL', addMin: 750, addMax: 1400 },
  security: { label: 'Revue sécurité & sauvegardes', addMin: 300, addMax: 550 },
};

const SERVER_PACE_MULT: Record<string, number> = {
  standard: 1,
  fast: 1.15,
  phased: 1,
};

export interface VerifiedEstimateResult {
  projectType: string;
  addons: string[];
  pace: string;
  currency: 'EUR';
  vatRate: number;
  minHtva: number;
  maxHtva: number;
  minTtc: number;
  maxTtc: number;
  minWeeks: number;
  maxWeeks: number;
  quoteSignature: string;
}

export function computeVerifiedEstimate(
  rawProjectType: unknown,
  rawAddons: unknown,
  rawPace: unknown,
  signingSecret: string
): VerifiedEstimateResult | null {
  if (typeof rawProjectType !== 'string' || !(rawProjectType in SERVER_PROJECT_PRICES)) {
    return null;
  }
  const pace = typeof rawPace === 'string' && rawPace in SERVER_PACE_MULT ? rawPace : 'standard';
  const addons: string[] = Array.isArray(rawAddons)
    ? Array.from(
        new Set(
          rawAddons.filter((id): id is string => typeof id === 'string' && id in SERVER_ADDON_PRICES)
        )
      )
    : [];

  const base = SERVER_PROJECT_PRICES[rawProjectType];
  const mult = SERVER_PACE_MULT[pace];
  const addonMin = addons.reduce((acc, id) => acc + SERVER_ADDON_PRICES[id].addMin, 0);
  const addonMax = addons.reduce((acc, id) => acc + SERVER_ADDON_PRICES[id].addMax, 0);

  const minHtva = Math.round(((base.baseMin + addonMin) * mult) / 50) * 50;
  const maxHtva = Math.round(((base.baseMax + addonMax) * mult) / 50) * 50;
  const vatRate = 0.21; // Belgian standard VAT
  const minTtc = Math.round(minHtva * (1 + vatRate));
  const maxTtc = Math.round(maxHtva * (1 + vatRate));

  const extraWeeks = addons.includes('backend') ? 2 : addons.length >= 3 ? 1 : 0;
  const minWeeks = Math.max(1, base.weeks[0] + (pace === 'fast' ? 0 : extraWeeks > 0 ? 1 : 0));
  const maxWeeks = base.weeks[1] + extraWeeks;

  const signaturePayload = `${rawProjectType}|${addons.sort().join(',')}|${pace}|${minHtva}-${maxHtva}`;
  const quoteSignature = crypto
    .createHmac('sha256', signingSecret)
    .update(signaturePayload)
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();

  return {
    projectType: rawProjectType,
    addons,
    pace,
    currency: 'EUR',
    vatRate,
    minHtva,
    maxHtva,
    minTtc,
    maxTtc,
    minWeeks,
    maxWeeks,
    quoteSignature: `FL-${quoteSignature}`,
  };
}
