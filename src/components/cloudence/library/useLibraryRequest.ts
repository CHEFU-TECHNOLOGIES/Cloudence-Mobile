import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '../../../auth/SessionContext';
import { useCloudenceData } from '../../../data/CloudenceDataProvider';
import { invalidateUserMetadataCache } from '../../../lib/cache/metadataCache';
import { invalidateAccountCaches } from '../../../lib/cache/cachePolicy';

export function useLibraryRequest() {
  const { user, getAccessToken } = useSession();
  const userId = user?.id;
  const { refresh } = useCloudenceData();
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const mounted = useRef(true), active = useRef(false);
  const currentUser = useRef(userId);
  useEffect(() => { currentUser.current = userId; }, [userId]);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const run = useCallback(async <T,>(operation: (token: string) => Promise<T>, changesFiles = false): Promise<T | undefined> => {
    if (active.current || !userId || !mounted.current) return;
    const uid = userId;
    active.current = true;
    try {
      const token = await getAccessToken();
      if (!mounted.current || currentUser.current !== uid) return;
      setBusy(true); setError('');
      const result = await operation(token);
      if (changesFiles && currentUser.current === uid) {
        invalidateAccountCaches(uid);
        await invalidateUserMetadataCache(uid).catch(() => undefined);
        const refreshed = await refresh().catch(() => false);
        if (!refreshed && mounted.current) setError('Your change was saved. Reload to refresh the storage display.');
      }
      if (mounted.current && currentUser.current === uid) return result;
    } catch (cause) {
      if (mounted.current && currentUser.current === uid) setError(cause instanceof Error ? cause.message : 'The request failed. Try again.');
    } finally {
      active.current = false;
      if (mounted.current) setBusy(false);
    }
  }, [getAccessToken, refresh, userId]);
  return { run, busy, error };
}
