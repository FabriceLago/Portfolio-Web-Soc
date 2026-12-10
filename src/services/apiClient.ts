import type {
  ProjectItem,
  RecommendationItem,
  SocialLinksConfig,
} from '../data/portfolioData';

export interface AuthStatus {
  configured: boolean;
  envOverride: boolean;
  authenticated: boolean;
  email: string | null;
  csrfToken: string | null;
}

export interface PortfolioPayload {
  customProjects: ProjectItem[];
  projectLinks: Record<string, { liveUrl?: string; repoUrl?: string }>;
  recommendations: RecommendationItem[];
  socialLinks: SocialLinksConfig;
  portraitUrl: string;
}

export interface VerifiedEstimateResponse {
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

export interface AdminInquiry {
  id: string;
  mode: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  booking_day: string | null;
  booking_slot: string | null;
  created_at: string;
}

export interface SecurityEventRow {
  id: number;
  event_type: string;
  severity: 'info' | 'warning' | 'high';
  ip: string;
  path: string;
  details: string;
  created_at: string;
}

// Kept strictly in JS memory (never localStorage or sessionStorage)
let inMemorySessionToken: string | null = null;
let inMemoryCsrfToken: string | null = null;

export function setAuthMemoryTokens(sessionToken: string | null, csrfToken: string | null): void {
  if (sessionToken !== undefined) inMemorySessionToken = sessionToken;
  inMemoryCsrfToken = csrfToken;
}

export function clearAuthMemoryTokens(): void {
  inMemorySessionToken = null;
  inMemoryCsrfToken = null;
}

async function apiFetch<T>(
  url: string,
  options: RequestInit = {},
  includeCsrf = false
): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (inMemorySessionToken) {
    headers.set('Authorization', `Bearer ${inMemorySessionToken}`);
  }
  if (includeCsrf && inMemoryCsrfToken) {
    headers.set('X-CSRF-Token', inMemoryCsrfToken);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      typeof data?.error === 'string' ? data.error : `Erreur serveur (${res.status})`
    );
  }
  return data as T;
}

export async function fetchPortfolioData(): Promise<PortfolioPayload> {
  return apiFetch<PortfolioPayload>('/api/portfolio');
}

export async function fetchAuthStatus(): Promise<AuthStatus> {
  const status = await apiFetch<AuthStatus>('/api/auth/status');
  if (status.authenticated && status.csrfToken) {
    inMemoryCsrfToken = status.csrfToken;
  } else if (!status.authenticated) {
    clearAuthMemoryTokens();
  }
  return status;
}

export async function setupAdminAccount(email: string, password: string): Promise<AuthStatus> {
  const res = await apiFetch<{
    ok: boolean;
    email: string;
    csrfToken: string;
    sessionToken: string;
  }>('/api/auth/setup', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setAuthMemoryTokens(res.sessionToken, res.csrfToken);
  return {
    configured: true,
    envOverride: false,
    authenticated: true,
    email: res.email,
    csrfToken: res.csrfToken,
  };
}

export async function loginAdmin(password: string): Promise<AuthStatus> {
  const res = await apiFetch<{
    ok: boolean;
    email: string;
    csrfToken: string;
    sessionToken: string;
  }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
  setAuthMemoryTokens(res.sessionToken, res.csrfToken);
  return {
    configured: true,
    envOverride: false,
    authenticated: true,
    email: res.email,
    csrfToken: res.csrfToken,
  };
}

export async function logoutAdmin(): Promise<void> {
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' }, true);
  } finally {
    clearAuthMemoryTokens();
  }
}

export async function requestPasswordReset(): Promise<{
  resetToken: string;
  expiresAt: number;
  ttlMinutes: number;
}> {
  return apiFetch('/api/auth/reset-request', { method: 'POST' }, true);
}

export async function confirmPasswordReset(token: string, newPassword: string): Promise<void> {
  await apiFetch('/api/auth/reset-confirm', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  });
  clearAuthMemoryTokens();
}

export async function submitContactInquiry(payload: {
  mode: 'message' | 'booking';
  name: string;
  email: string;
  subject: string;
  message: string;
  bookingDay?: string;
  bookingSlot?: string;
}): Promise<{ ok: boolean; id: string }> {
  return apiFetch('/api/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function verifyEstimateServer(payload: {
  projectType: string;
  addons: string[];
  pace: string;
}): Promise<VerifiedEstimateResponse> {
  return apiFetch('/api/estimate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function createAdminProject(project: {
  title: string;
  category: string;
  year: string;
  role: string;
  summary: string;
  stack: string[];
  liveUrl?: string;
  repoUrl?: string;
}): Promise<ProjectItem> {
  const res = await apiFetch<{ project: ProjectItem }>(
    '/api/admin/projects',
    { method: 'POST', body: JSON.stringify(project) },
    true
  );
  return res.project;
}

export async function deleteAdminProject(id: string): Promise<void> {
  await apiFetch(`/api/admin/projects/${encodeURIComponent(id)}`, { method: 'DELETE' }, true);
}

export async function saveAdminProjectLinks(
  projectId: string,
  links: { liveUrl?: string; repoUrl?: string }
): Promise<{ liveUrl?: string; repoUrl?: string }> {
  return apiFetch(
    `/api/admin/project-links/${encodeURIComponent(projectId)}`,
    { method: 'PUT', body: JSON.stringify(links) },
    true
  );
}

export async function createAdminRecommendation(payload: {
  author: string;
  role: string;
  context: string;
  quote: string;
}): Promise<RecommendationItem> {
  const res = await apiFetch<{ recommendation: RecommendationItem }>(
    '/api/admin/recommendations',
    { method: 'POST', body: JSON.stringify(payload) },
    true
  );
  return res.recommendation;
}

export async function deleteAdminRecommendation(id: string): Promise<void> {
  await apiFetch(
    `/api/admin/recommendations/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    true
  );
}

export async function saveAdminSocialLinks(
  links: SocialLinksConfig
): Promise<SocialLinksConfig> {
  const res = await apiFetch<{ socialLinks: SocialLinksConfig }>(
    '/api/admin/social-links',
    { method: 'PUT', body: JSON.stringify(links) },
    true
  );
  return res.socialLinks;
}

export async function uploadAdminPortrait(dataUrl: string): Promise<string> {
  const res = await apiFetch<{ portraitUrl: string }>(
    '/api/admin/portrait',
    { method: 'POST', body: JSON.stringify({ dataUrl }) },
    true
  );
  return res.portraitUrl;
}

export async function deleteAdminPortrait(): Promise<void> {
  await apiFetch('/api/admin/portrait', { method: 'DELETE' }, true);
}

export async function fetchAdminInquiries(): Promise<AdminInquiry[]> {
  const res = await apiFetch<{ inquiries: AdminInquiry[] }>('/api/admin/inquiries');
  return res.inquiries;
}

export async function fetchAdminSecurityEvents(): Promise<SecurityEventRow[]> {
  const res = await apiFetch<{ events: SecurityEventRow[] }>('/api/admin/security-events');
  return res.events;
}
