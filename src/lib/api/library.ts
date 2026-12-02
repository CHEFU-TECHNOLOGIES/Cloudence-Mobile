import { apiRequest } from './client';
export type RetainedFile = { id: string; name: string; size: number; createdAt?: string; deletedAt?: string; purgeAfter?: string; canRestore?: boolean };
export type ProtectedLink = { id: string; createdAt: string; expiresAt: string; downloads: number; maxDownloads: number; revoked: boolean };
export type StorageInsights = { scannedAt: string; truncated: boolean; stale?: boolean; activeBytes: number; trashBytes: number; versionBytes: number;
  recentUploadBytes: number; categories: { type: string; bytes: number; count: number }[];
  largestFiles: { id: string; name: string; size: number }[]; suggestions: string[] };
const filePath = (id: string) => `/cloudence/library/files/${encodeURIComponent(id)}/versions`;
const linkPath = (id: string) => `/cloudence/files/${encodeURIComponent(id)}/links`;
export const listTrash = (token: string, cursor?: string) => apiRequest<{ files: RetainedFile[]; hasMore: boolean; nextCursor: string | null }>(`/cloudence/library/trash${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`, token);
export const restoreTrash = (token: string, id: string) => apiRequest(`/cloudence/library/trash/${encodeURIComponent(id)}/restore`, token, { method: 'POST' });
export const purgeTrash = (token: string, id: string) => apiRequest(`/cloudence/library/trash/${encodeURIComponent(id)}`, token, { method: 'DELETE' });
export const listVersions = (token: string, id: string) => apiRequest<{ versions: RetainedFile[]; canRestore: boolean }>(filePath(id), token);
export const restoreVersion = (token: string, id: string, version: string) => apiRequest(`${filePath(id)}/${encodeURIComponent(version)}/restore`, token, { method: 'POST' });
export const removeVersion = (token: string, id: string, version: string) => apiRequest(`${filePath(id)}/${encodeURIComponent(version)}`, token, { method: 'DELETE' });
export const listLinks = (token: string, id: string) => apiRequest<{ links: ProtectedLink[] }>(linkPath(id), token);
export const createLink = (token: string, id: string, body: { password: string; days: number; maxDownloads: number }) =>
  apiRequest<{ url: string }>(linkPath(id), token, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
export const revokeLink = (token: string, id: string, link: string) => apiRequest(`${linkPath(id)}/${encodeURIComponent(link)}`, token, { method: 'DELETE' });
export const getInsights = (token: string) => apiRequest<StorageInsights>('/cloudence/storage-insights', token);
