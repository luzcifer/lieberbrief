import type {
  AppSettingsResponse,
  AudioAttachment,
  AuditLogEntry,
  AuthStatusResponse,
  BackupScheduleMode,
  BackupSnapshotInfo,
  DatabaseStatusInfo,
  LetterDesign,
  LetterRecord,
  LetterReply,
  LocalLlmStatusInfo,
  LovePhoto,
  NotificationRecord,
  OccasionRecord,
  PublicEnvelopePreview,
  PublicOpenedLetter,
  RecoveryCodesBundle,
  SpellcheckResult,
  TwoFactorSetupPayload,
  UserProfile,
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
    credentials: 'same-origin',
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
  register: (payload: {
    username: string;
    displayName: string;
    email?: string;
    password: string;
  }) =>
    requestJson<{ requires2faSetup: true; setup: TwoFactorSetupPayload }>(
      '/api/auth/register',
      { method: 'POST', body: JSON.stringify(payload) },
      false
    ),
  confirm2faSetup: (payload: { setupToken: string; code: string }) =>
    requestJson<{
      token: string;
      user: UserProfile;
      recoveryCodes: RecoveryCodesBundle;
    }>(
      '/api/auth/2fa/setup-confirm',
      { method: 'POST', body: JSON.stringify(payload) },
      false
    ),
  login: (payload: { username: string; password: string }) =>
    requestJson<{
      requires2fa?: true;
      challengeToken?: string;
      username?: string;
      displayName?: string;
      requires2faSetup?: true;
      setup?: TwoFactorSetupPayload;
    }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify(payload) },
      false
    ),
  verify2fa: (payload: { challengeToken: string; code: string }) =>
    requestJson<{
      token: string;
      user: UserProfile;
      usedRecoveryCode?: boolean;
      remainingRecoveryCodes?: number;
    }>(
      '/api/auth/2fa/verify',
      { method: 'POST', body: JSON.stringify(payload) },
      false
    ),
  regenerateRecoveryCodes: (code: string) =>
    requestJson<{
      recoveryCodes: RecoveryCodesBundle;
      remainingRecoveryCodes: number;
    }>('/api/auth/2fa/recovery-codes/regenerate', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),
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
  adminResetUserPassword: (userId: string, newPassword?: string) =>
    requestJson<{
      ok: boolean;
      tempPassword: string;
      emailed: boolean;
      emailTarget: string;
      emailError?: string | null;
      settings: AppSettingsResponse;
    }>(`/api/admin/users/${encodeURIComponent(userId)}/reset-password`, {
      method: 'POST',
      body: JSON.stringify(newPassword ? { newPassword } : {}),
    }),
  adminUpdateUserRole: (userId: string, role: 'admin' | 'member') =>
    requestJson<{ ok: boolean; settings: AppSettingsResponse }>(
      `/api/admin/users/${encodeURIComponent(userId)}/role`,
      {
        method: 'PUT',
        body: JSON.stringify({ role }),
      }
    ),
  adminDeleteUser: (userId: string) =>
    requestJson<{ ok: boolean; settings: AppSettingsResponse }>(
      `/api/admin/users/${encodeURIComponent(userId)}`,
      { method: 'DELETE' }
    ),
  adminGetAuditLogs: () =>
    requestJson<{ logs: AuditLogEntry[] }>('/api/admin/audit-logs'),
  updateSettings: (payload: {
    defaultSenderName?: string;
    defaultSenderEmail?: string;
    defaultPostmarkCity?: string;
    preferredTheme?: 'atelier' | 'nacht' | 'editorial';
    registrationOpen?: boolean;
    smtp?: {
      host?: string;
      port?: number;
      secure?: boolean;
      user?: string;
      pass?: string;
      from?: string;
    };
    backupSchedule?: {
      enabled?: boolean;
      mode?: BackupScheduleMode;
      time?: string;
      keepSnapshots?: number;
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
  syncBackup: () =>
    requestJson<{
      ok: boolean;
      synced: boolean;
      counts: { users: number; letters: number; photos: number; replies: number };
      snapshot: BackupSnapshotInfo;
      database: DatabaseStatusInfo;
    }>('/api/settings/backup-sync', { method: 'POST' }),
  downloadBackupFile: async (filename?: string): Promise<{ blob: Blob; filename: string }> => {
    const query = filename ? `?file=${encodeURIComponent(filename)}` : '';
    const headers: Record<string, string> = {};
    if (memoryToken) headers.Authorization = `Bearer ${memoryToken}`;
    const res = await fetch(`/api/settings/backup-download${query}`, {
      credentials: 'same-origin',
      headers,
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(
        typeof data?.error === 'string'
          ? data.error
          : `Backup-Download fehlgeschlagen (${res.status}).`
      );
    }
    const blob = await res.blob();
    const resolvedFilename =
      filename || `liebespost-sqlite-${new Date().toISOString().slice(0, 10)}.db`;
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = resolvedFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(objectUrl);
    return {
      blob,
      filename: resolvedFilename,
    };
  },

  uploadAudio: (payload: {
    audioDataUrl: string;
    title?: string;
    kind?: 'voice' | 'music';
    durationSec?: number;
  }) =>
    requestJson<{ audio: AudioAttachment }>('/api/audio', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listOccasions: () => requestJson<{ occasions: OccasionRecord[] }>('/api/occasions'),
  createOccasion: (payload: {
    title: string;
    personName: string;
    dateMmDd: string;
    leadDays: number;
    notes: string;
  }) =>
    requestJson<{ occasion: OccasionRecord }>('/api/occasions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteOccasion: (id: string) =>
    requestJson<{ ok: boolean }>(`/api/occasions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  sleepLocalLlm: () =>
    requestJson<{ ok: boolean; localLlm: LocalLlmStatusInfo }>('/api/admin/llm/sleep', {
      method: 'POST',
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
  checkSpelling: (payload: { title: string; body: string; poem: string }) =>
    requestJson<SpellcheckResult>('/api/ai/spellcheck', {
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
