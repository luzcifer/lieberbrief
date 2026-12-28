export type ThemeId = 'atelier' | 'nacht' | 'editorial';

export type LetterStatus = 'draft' | 'scheduled' | 'sent';

export type EmailDeliveryStatus = 'none' | 'sent' | 'skipped_no_smtp' | 'failed';

export type FontStyleId =
  | 'serif'
  | 'italic'
  | 'sans'
  | 'lovecraft'
  | 'disney'
  | 'comic'
  | 'harley'
  | 'hdr'
  | 'anime';

export type UserRole = 'admin' | 'member';

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  email: string;
  role: UserRole;
  totpEnabled: boolean;
  defaultPostmarkCity: string;
  preferredTheme: ThemeId;
  createdAt: string;
  lastLoginAt?: string | null;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  actorUsername: string;
  targetUsername: string;
  details: string;
  ip: string;
  createdAt: string;
}

export type BackupScheduleMode = 'daily' | '6h' | '12h' | 'weekly';

export interface BackupScheduleConfig {
  enabled: boolean;
  mode: BackupScheduleMode;
  time: string; // HH:mm for daily/weekly
  keepSnapshots: number;
  lastRunAt: string | null;
  lastStatus: 'never' | 'ok' | 'error';
  lastError: string | null;
}

export interface BackupSnapshotInfo {
  filename: string;
  sizeBytes: number;
  createdAt: string;
}

export interface LocalLlmStatusInfo {
  state: 'sleeping' | 'starting' | 'running' | 'unavailable';
  providerMode: 'auto' | 'local' | 'gemini';
  geminiConfigured: boolean;
  threads: number;
  idleTimeoutSec: number;
  lastUsedAt: string | null;
  lastError: string | null;
}

export interface DatabaseStatusInfo {
  active: 'mariadb' | 'sqlite';
  mariadbConfigured: boolean;
  mariadbHost: string;
  mariadbDatabase: string;
  sqliteBackupActive: boolean;
  lastError: string | null;
  lastFailoverAt?: string | null;
  failoverCount?: number;
  failoverPendingSync?: boolean;
  lastResyncAt?: string | null;
  lastResyncCount?: number;
  backupSchedule?: BackupScheduleConfig;
  snapshots?: BackupSnapshotInfo[];
}

export interface PlacedSticker {
  id: string;
  stickerId: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  scale: number;
  rotation: number;
}

export interface AudioAttachment {
  id: string;
  url: string;
  title: string;
  kind: 'voice' | 'music';
  mimeType: string;
  durationSec?: number;
}

export interface ScratchSecret {
  enabled: boolean;
  label: string;
  secretText: string;
  theme?: 'gold' | 'rose' | 'midnight';
}

export interface LetterDesign {
  themeId: ThemeId;
  paperId: string;
  backgroundId: string;
  frameId: string;
  stampId: string;
  postmarkCity: string;
  sealColorId: string;
  sealMotifId: string;
  sealInitials: string;
  fontStyle: FontStyleId;
  closingText?: string;
  audioAttachment?: AudioAttachment | null;
  scratchSecret?: ScratchSecret | null;
  stickers: PlacedSticker[];
  envelopeStickers: PlacedSticker[];
  photoIds: string[];
}

export interface LovePhoto {
  id: string;
  filename: string;
  url: string;
  caption: string;
  frameId: string;
  filterId: string;
  createdAt: string;
}

export interface LetterReply {
  id: string;
  letterId: string;
  authorName: string;
  reaction: string;
  message: string;
  createdAt: string;
}

export interface LetterRecord {
  id: string;
  shareToken: string;
  title: string;
  recipientName: string;
  recipientEmail: string;
  senderName: string;
  senderEmail: string;
  body: string;
  poem: string;
  design: LetterDesign;
  status: LetterStatus;
  scheduledAt: string | null;
  unlockAt: string | null;
  hasPin: boolean;
  sentAt: string | null;
  lastEmailStatus: EmailDeliveryStatus;
  lastEmailError: string | null;
  openCount: number;
  firstOpenedAt: string | null;
  lastOpenedAt: string | null;
  createdAt: string;
  updatedAt: string;
  replies?: LetterReply[];
  photos?: LovePhoto[];
}

export interface PublicEnvelopePreview {
  shareToken: string;
  title: string;
  recipientName: string;
  senderName: string;
  design: Pick<
    LetterDesign,
    | 'themeId'
    | 'paperId'
    | 'backgroundId'
    | 'stampId'
    | 'postmarkCity'
    | 'sealColorId'
    | 'sealMotifId'
    | 'sealInitials'
    | 'envelopeStickers'
  >;
  requiresPin: boolean;
  isLockedByDate: boolean;
  unlockAt: string | null;
  sentAt: string | null;
  openCount: number;
}

export interface PublicOpenedLetter {
  shareToken: string;
  title: string;
  recipientName: string;
  senderName: string;
  body: string;
  poem: string;
  design: LetterDesign;
  sentAt: string | null;
  openCount: number;
  photos: LovePhoto[];
  replies: LetterReply[];
}

export interface NotificationRecord {
  id: string;
  letterId: string | null;
  type: 'letter_opened' | 'letter_sent' | 'partner_reply' | 'delivery_error' | 'occasion_reminder';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface OccasionRecord {
  id: string;
  title: string;
  personName: string;
  dateMmDd: string; // MM-DD (recurring yearly)
  leadDays: number; // remind N days ahead (0..30)
  notes: string;
  lastRemindedYear: number | null;
  createdAt: string;
}

export interface AppSettingsResponse {
  user: UserProfile;
  defaultSenderName: string;
  defaultSenderEmail: string;
  defaultPostmarkCity: string;
  preferredTheme: ThemeId;
  registrationOpen: boolean;
  gmailNotice: string;
  remainingRecoveryCodes: number;
  database: DatabaseStatusInfo;
  localLlm?: LocalLlmStatusInfo;
  smtp: {
    source: 'env' | 'db' | 'none';
    configured: boolean;
    host: string;
    port: number;
    secure: boolean;
    user: string;
    from: string;
    hasPassword: boolean;
  };
  familyMembers?: Array<{
    id: string;
    username: string;
    displayName: string;
    email: string;
    role: UserRole;
    totpEnabled: boolean;
    createdAt: string;
    lastLoginAt?: string | null;
  }>;
  auditLogs?: AuditLogEntry[];
}

export interface AuthStatusResponse {
  hasUsers: boolean;
  authenticated: boolean;
  user: UserProfile | null;
  registrationOpen: boolean;
  gmailNotice: string;
  database: DatabaseStatusInfo;
}

export interface TwoFactorSetupPayload {
  setupToken: string;
  qrCodeDataUrl: string;
  manualKey: string;
  username: string;
  displayName: string;
}

export interface RecoveryCodesBundle {
  codes: string[];
  emailed: boolean;
  emailTarget: string;
  emailError?: string | null;
}

export interface SpellcheckIssue {
  field: 'title' | 'body' | 'poem';
  original: string;
  suggestion: string;
  reason: string;
}

export interface SpellcheckResult {
  correctedTitle: string;
  correctedBody: string;
  correctedPoem: string;
  issues: SpellcheckIssue[];
  summary: string;
}
