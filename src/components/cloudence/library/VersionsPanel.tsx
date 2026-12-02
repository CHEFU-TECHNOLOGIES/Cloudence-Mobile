import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useSession } from '../../../auth/SessionContext';
import { listVersions, restoreVersion, removeVersion, type RetainedFile } from '../../../lib/api/library';
import { uploadFile, downloadFile } from '../../../lib/api/files';
import type { CloudFile } from '../../../types/file';
import { convertFileSize } from '../../../utils/fileUtils';
import ConfirmDialog from '../ConfirmDialog';
import { useLibraryRequest } from './useLibraryRequest';
import { libraryStyles as s } from './library.styles';
export default function VersionsPanel({ file, onBack }: { file: CloudFile; onBack: () => void }) {
  const { run, busy, error } = useLibraryRequest(), { user } = useSession();
  const [versions, setVersions] = useState<RetainedFile[]>([]), [entitled, setEntitled] = useState(false), [loaded, setLoaded] = useState(false);
  const [selection, setSelection] = useState<{ file: RetainedFile; restore: boolean } | null>(null);
  const load = useCallback(async () => {
    const result = await run(token => listVersions(token, file.id));
    if (result) { setVersions(result.versions); setEntitled(result.canRestore); setLoaded(true); }
  }, [run, file.id]);
  useEffect(() => { let live = true; void Promise.resolve().then(() => { if (live) return load(); }); return () => { live = false; }; }, [load]);
  const replace = async () => {
    const result = await run(async token => {
      const picked = await DocumentPicker.getDocumentAsync({ multiple: false, copyToCacheDirectory: true });
      if (picked.canceled) return false;
      await uploadFile(token, picked.assets[0], undefined, undefined, undefined, undefined, file.id);
      return true;
    }, true);
    if (result) await load();
  };
  const change = async () => {
    const action = selection; setSelection(null); if (!action) return;
    const result = await run(token => action.restore ? restoreVersion(token, file.id, action.file.id) : removeVersion(token, file.id, action.file.id), true);
    if (result) await load();
  };
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 12 }}>
    <Pressable style={s.button} onPress={onBack}><Text style={s.buttonText}>Back</Text></Pressable>
    <Text style={s.title}>Version history</Text>
    <Text style={s.muted}>Pro Plus keeps the last 5 versions. Choose the same file format to replace the current file. Older versions count toward your storage.</Text>
    {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}{busy && <ActivityIndicator />}
    {loaded && !entitled && <Text style={s.muted}>Upgrade to Pro Plus to upload, download, or restore versions. You can still remove retained versions.</Text>}
    {entitled && <Pressable disabled={busy} style={[s.button, busy && s.disabled]} onPress={() => void replace()}><Text style={s.buttonText}>Upload new version</Text></Pressable>}
    <Pressable disabled={busy} style={s.button} onPress={() => void load()}><Text style={s.buttonText}>Reload history</Text></Pressable>
    {loaded && !versions.length && <Text style={s.muted}>No previous versions yet.</Text>}
    {versions.map(version => <View key={version.id} style={s.card}>
      <Text style={s.text}>{new Date(version.createdAt || '').toLocaleString()}</Text><Text style={s.muted}>{convertFileSize(version.size)}</Text>
      <View style={s.row}>
        {entitled && <>
          <Pressable disabled={busy} style={s.button} onPress={() => setSelection({ file: version, restore: true })}><Text style={s.buttonText}>Restore</Text></Pressable>
          <Pressable disabled={busy} style={s.button} onPress={() => void run(async token => { await downloadFile(token, file, undefined, undefined, user?.id, version.id); return true; })}><Text style={s.buttonText}>Download</Text></Pressable>
        </>}
        <Pressable disabled={busy} style={s.button} onPress={() => setSelection({ file: version, restore: false })}><Text style={[s.buttonText, s.danger]}>Delete version</Text></Pressable>
      </View>
    </View>)}
    <ConfirmDialog embedded visible={!!selection} title={selection?.restore ? 'Restore this version?' : 'Delete this version?'}
      message={selection?.restore ? 'This version becomes current. The current contents will be retained in its place. Existing collaborators will see the restored contents.' : 'This permanently removes the selected version and frees its storage. This cannot be undone.'}
      confirmLabel={selection?.restore ? 'Restore version' : 'Delete version'} destructive={!selection?.restore} onCancel={() => setSelection(null)} onConfirm={() => { if (!busy) void change(); }} />
  </ScrollView>;
}
