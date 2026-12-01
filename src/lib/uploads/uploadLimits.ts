export const FREE_MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
export const PRO_MAX_UPLOAD_BYTES = 100 * 1024 * 1024;

// The server remains authoritative for each file type and subscription status.
export function maxUploadBytes(usage: { plan?: string; expiresAt?: string | null } | null, now = Date.now()) {
  return usage?.plan === '50gb' && typeof usage.expiresAt === 'string' && Date.parse(usage.expiresAt) > now
    ? PRO_MAX_UPLOAD_BYTES : FREE_MAX_UPLOAD_BYTES;
}
