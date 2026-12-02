import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { useSession } from '../../auth/SessionContext';
import { apiRequest } from '../../lib/api/client';
import { getBackgroundRemovalUnsupportedReason, removeImageBackground, type ProcessedBackgroundImage } from '../../utils/removeBackground';
import type { BackgroundRemovalSaveResult } from '../BackgroundRemover';
import { libraryStyles as s } from '../cloudence/library/library.styles';

type Item = { id: string; asset: DocumentPicker.DocumentPickerAsset; result?: ProcessedBackgroundImage;
  status: 'queued' | 'processing' | 'ready' | 'saving' | 'saved' | 'failed'; error?: string };
function discard(result?: ProcessedBackgroundImage) {
  if (!result?.uri.startsWith(`${Paths.cache.uri}background-removal/`)) return;
  try { const file = new File(result.uri); if (file.exists) file.delete(); } catch { /* Cache cleanup can be retried by the OS. */ }
}
export default function BatchBackgroundRemover({ onSave }: { onSave: (image: ProcessedBackgroundImage) => Promise<BackgroundRemovalSaveResult> }) {
  const { getAccessToken } = useSession();
  const [items, setItems] = useState<Item[]>([]), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const current = useRef<Item[]>([]), alive = useRef(true), cancelled = useRef(false), active = useRef(false);
  const savingUri = useRef<string | null>(null);
  const unsupported = getBackgroundRemovalUnsupportedReason();
  useEffect(() => { alive.current = true; return () => { alive.current = false; cancelled.current = true; current.current.forEach(item => { if (item.result?.uri !== savingUri.current) discard(item.result); }); }; }, []);
  const commit = (next: Item[]) => { current.current = next; if (alive.current) setItems(next); };
  const update = (id: string, patch: Partial<Item>) => commit(current.current.map(item => item.id === id ? { ...item, ...patch } : item));
  const authorize = async () => {
    const token = await getAccessToken();
    await apiRequest('/cloudence/library/batch-background-removal/authorize', token, { method: 'POST' });
  };
  const choose = async () => {
    if (active.current) return; active.current = true; setBusy(true); setError('');
    try {
      await authorize(); if (!alive.current) return;
      const picked = await DocumentPicker.getDocumentAsync({ type: 'image/*', multiple: true, copyToCacheDirectory: true });
      if (picked.canceled || !alive.current) return;
      if (picked.assets.length > 20) throw new Error('Choose up to 20 images at a time.');
      if (picked.assets.some(asset => (asset.size || new File(asset.uri).size) > 20 * 1024 ** 2)) throw new Error('For batch processing, choose images no larger than 20 MB each.');
      current.current.forEach(item => discard(item.result));
      commit(picked.assets.map((asset, index) => ({ id: String(index), asset, status: 'queued' })));
    } catch (cause) { if (alive.current) setError(cause instanceof Error ? cause.message : 'Unable to select images.'); }
    finally { active.current = false; if (alive.current) setBusy(false); }
  };
  const work = async (save: boolean) => {
    if (active.current || unsupported) return;
    active.current = true; cancelled.current = false; setBusy(true); setError('');
    try {
      await authorize();
      for (const item of [...current.current]) {
        if (cancelled.current || !alive.current) break;
        if (item.status === 'saved' || (save ? !item.result : !!item.result)) continue;
        update(item.id, { status: save ? 'saving' : 'processing', error: undefined });
        try {
          if (save && item.result) {
            savingUri.current = item.result.uri;
            try { await onSave(item.result); }
            finally { savingUri.current = null; if (!alive.current) discard(item.result); }
            discard(item.result);
            if (alive.current) update(item.id, { status: 'saved', result: undefined });
          } else {
            const result = await removeImageBackground(item.asset.uri);
            if (!alive.current) { discard(result); break; }
            update(item.id, { status: 'ready', result });
          }
        } catch (cause) {
          if (alive.current) update(item.id, { status: 'failed', error: cause instanceof Error ? cause.message : 'This image could not be processed.' });
        }
      }
    } catch (cause) { if (alive.current) setError(cause instanceof Error ? cause.message : 'Pro Plus could not be verified.'); }
    finally { active.current = false; if (alive.current) setBusy(false); }
  };
  const ready = items.filter(item => item.result).length, saved = items.filter(item => item.status === 'saved').length;
  return <ScrollView contentContainerStyle={s.content}>
    <Text style={s.title}>Batch background removal</Text>
    <Text style={s.muted}>Pro Plus · Choose up to 20 images, up to 20 MB each. Images are processed one at a time on your device. Save the results to Cloudence when ready.</Text>
    {!!unsupported && <Text style={s.error}>{unsupported}</Text>}{!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
    <View style={s.row}>
      <Pressable disabled={busy || !!unsupported} style={s.button} onPress={() => void choose()}><Text style={s.buttonText}>Choose images</Text></Pressable>
      {!!items.length && !busy && <>
        <Pressable style={s.button} disabled={!items.some(item => !item.result && item.status !== 'saved')} onPress={() => void work(false)}><Text style={s.buttonText}>Process / retry</Text></Pressable>
        {!!ready && <Pressable style={s.button} onPress={() => void work(true)}><Text style={s.buttonText}>Save {ready} results</Text></Pressable>}
      </>}
      {busy && <Pressable style={s.button} onPress={() => { cancelled.current = true; }}><Text style={s.buttonText}>Stop after current image</Text></Pressable>}
    </View>
    {busy && <ActivityIndicator accessibilityLabel="Processing batch" />}
    {!!items.length && <Text accessibilityLiveRegion="polite" style={s.text}>{saved} saved · {ready} ready · {items.length} selected</Text>}
    {items.map(item => <View key={item.id} style={s.card}><Text style={s.text}>{item.asset.name}</Text><Text style={s.muted}>{item.status}</Text>{!!item.error && <Text style={s.error}>{item.error}</Text>}</View>)}
  </ScrollView>;
}
