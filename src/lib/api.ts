import type {
  AppSettingsResponse,
  AuthStatusResponse,
  LetterDesign,
  LetterRecord,
  LetterReply,
  LovePhoto,
  NotificationRecord,
  PublicEnvelopePreview,
  PublicOpenedLetter,
} from '../types.ts';

let memoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  authenticated = true
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers as Record<string, string> | undefined),
  };

  if (authenticated && memoryToken) {
    headers.Authorization = `Bearer ${memoryToken}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data?.error === 'string'
        ? data.error
        : `Anfrage fehlgeschlagen (${res.status}).`;
    const err = new Error(message) as Error & { status?: number; data?: unknown };
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data as T;
}

export const api = {
  getAuthStatus: () => requestJson<AuthStatusResponse>('/api/auth/status'),
  setupMailbox: (payload: {
    password: string;
    defaultSenderName?: string;
    defaultSenderEmail?: string;
  }) =>
    requestJson<{ token: string }>(
      '/api/auth/setup',
      { method: 'POST', body: JSON.stringify(payload) },
      false
    ),
  login: (password: string) =>
    requestJson<{ token: string }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify({ password }) },
      false
    ),
  logout: () => requestJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  listLetters: () => requestJson<{ letters: LetterRecord[] }>('/api/letters'),
  createLetter: (payload: {
    title: string;
    recipientName: string;
    recipientEmail: string;
    senderName: string;
    senderEmail: string;
    body: string;
    poem: string;
    design: LetterDesign;
    status?: 'draft' | 'scheduled';
    scheduledAt?: string | null;
    unlockAt?: string | null;
    pin?: string;
  }) =>
    requestJson<{ letter: LetterRecord }>('/api/letters', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateLetter: (
    id: string,
    payload: {
      title?: string;
      recipientName?: string;
      recipientEmail?: string;
      senderName?: string;
      senderEmail?: string;
      body?: string;
      poem?: string;
      design?: LetterDesign;
      status?: 'draft' | 'scheduled' | 'sent';
      scheduledAt?: string | null;
      unlockAt?: string | null;
      pin?: string;
      clearPin?: boolean;
    }
  ) =>
    requestJson<{ letter: LetterRecord }>(`/api/letters/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteLetter: (id: string) =>
    requestJson<{ ok: boolean }>(`/api/letters/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  sendLetter: (id: string, scheduledAt?: string | null) =>
    requestJson<{ letter: LetterRecord; mode: 'sent' | 'scheduled' }>(
      `/api/letters/${encodeURIComponent(id)}/send`,
      {
        method: 'POST',
        body: JSON.stringify({ scheduledAt: scheduledAt || null }),
      }
    ),
  getEmailPreview: (id: string) =>
    requestJson<{ html: string; shareUrl: string }>(
      `/api/letters/${encodeURIComponent(id)}/email-preview`
    ),

  listPhotos: () => requestJson<{ photos: LovePhoto[] }>('/api/photos'),
  uploadPhoto: (payload: {
    imageDataUrl: string;
    caption: string;
    frameId: string;
    filterId: string;
  }) =>
    requestJson<{ photo: LovePhoto }>('/api/photos', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deletePhoto: (id: string) =>
    requestJson<{ ok: boolean }>(`/api/photos/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  listNotifications: () =>
    requestJson<{ notifications: NotificationRecord[]; unreadCount: number }>(
      '/api/notifications'
    ),
  markAllNotificationsRead: () =>
    requestJson<{ ok: boolean }>('/api/notifications/read-all', { method: 'POST' }),
  markNotificationRead: (id: string) =>
    requestJson<{ ok: boolean }>(
      `/api/notifications/${encodeURIComponent(id)}/read`,
      { method: 'POST' }
    ),

  getSettings: () => requestJson<AppSettingsResponse>('/api/settings'),
  updateSettings: (payload: {
    defaultSenderName?: string;
    defaultSenderEmail?: string;
    defaultPostmarkCity?: string;
    preferredTheme?: 'atelier' | 'nacht' | 'editorial';
    smtp?: {
      host?: string;
      port?: number;
      secure?: boolean;
      user?: string;
      pass?: string;
      from?: string;
    };
    newPassword?: string;
  }) =>
    requestJson<AppSettingsResponse>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  sendTestEmail: (to: string) =>
    requestJson<{ ok: boolean; message: string }>('/api/settings/test-email', {
      method: 'POST',
      body: JSON.stringify({ to }),
    }),

  generatePoem: (payload: {
    partnerName: string;
    mood: string;
    style: string;
    length: 'kurz' | 'mittel' | 'lang';
    memories: string;
    occasion: string;
  }) =>
    requestJson<{ title: string; poem: string }>('/api/ai/poem', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getPublicEnvelope: (token: string) =>
    requestJson<{ envelope: PublicEnvelopePreview }>(
      `/api/public/letters/${encodeURIComponent(token)}`,
      {},
      false
    ),
  openPublicLetter: (token: string, pin?: string) =>
    requestJson<{ letter: PublicOpenedLetter }>(
      `/api/public/letters/${encodeURIComponent(token)}/open`,
      { method: 'POST', body: JSON.stringify({ pin: pin || '' }) },
      false
    ),
  replyPublicLetter: (
    token: string,
    payload: { authorName: string; reaction: string; message: string; pin?: string }
  ) =>
    requestJson<{ reply: LetterReply }>(
      `/api/public/letters/${encodeURIComponent(token)}/reply`,
      { method: 'POST', body: JSON.stringify(payload) },
      false
    ),
};
