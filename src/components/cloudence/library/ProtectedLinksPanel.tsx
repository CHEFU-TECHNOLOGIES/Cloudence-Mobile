import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Share, Text, TextInput, View } from 'react-native';
import ConfirmDialog from '../ConfirmDialog';
import { createLink, listLinks, revokeLink, type ProtectedLink } from '../../../lib/api/library';
import { useLibraryRequest } from './useLibraryRequest';
import { libraryStyles as s } from './library.styles';
export default function ProtectedLinksPanel({ fileId }: { fileId: string }) {
  const { run, busy, error } = useLibraryRequest();
  const [password, setPassword] = useState(''), [days, setDays] = useState('7'), [maximum, setMaximum] = useState('10');
  const [links, setLinks] = useState<ProtectedLink[]>([]), [createdUrl, setCreatedUrl] = useState('');
  const [pendingRevoke, setPendingRevoke] = useState<ProtectedLink | null>(null);
  const load = useCallback(async () => { const result = await run(token => listLinks(token, fileId)); if (result) setLinks(result.links); }, [run, fileId]);
  useEffect(() => { let live = true; void Promise.resolve().then(() => { if (live) return load(); }); return () => { live = false; }; }, [load]);
  const create = async () => {
    const result = await run(token => createLink(token, fileId, { password, days: Number(days), maxDownloads: Number(maximum) }));
    if (result) { setPassword(''); setCreatedUrl(result.url); await load(); }
  };
  const revoke = async (link: ProtectedLink) => {
    const result = await run(token => revokeLink(token, fileId, link.id));
    if (result) { setCreatedUrl(''); await load(); }
  };
  return <View style={s.card}>
    <Text style={s.title}>Protected link · Pro Plus</Text>
    <Text style={s.muted}>Anyone with the link and password can download. Send the password separately. Links stop working when revoked, expired, or when Pro Plus ends.</Text>
    <Text style={s.text}>Password (8–128 characters)</Text>
    <TextInput accessibilityLabel="Link password" secureTextEntry value={password} onChangeText={setPassword} maxLength={128} autoCapitalize="none" autoCorrect={false} style={s.input} editable={!busy} />
    <Text style={s.text}>Expires in days (1–30)</Text>
    <TextInput accessibilityLabel="Link expiry in days" value={days} onChangeText={setDays} keyboardType="number-pad" maxLength={2} style={s.input} editable={!busy} />
    <Text style={s.text}>Maximum download sessions (1–10,000)</Text>
    <TextInput accessibilityLabel="Maximum download sessions" value={maximum} onChangeText={setMaximum} keyboardType="number-pad" maxLength={5} style={s.input} editable={!busy} />
    <Text style={s.muted}>Each password unlock starts one session lasting up to 10 minutes. Resuming a download in that session does not use another session.</Text>
    {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}{busy && <ActivityIndicator />}
    <Pressable disabled={busy || password.length < 8} style={[s.button, (busy || password.length < 8) && s.disabled]} onPress={() => void create()}><Text style={s.buttonText}>Create protected link</Text></Pressable>
    {!!createdUrl && <>
      <Text selectable style={s.text}>{createdUrl}</Text>
      <Pressable style={s.button} onPress={() => void run(async () => { await Share.share({ message: createdUrl }); return true; })}><Text style={s.buttonText}>Share link</Text></Pressable>
      <Text style={s.muted}>Save this link now. For your privacy, it is only shown when created.</Text>
    </>}
    {links.map(link => <View key={link.id} style={s.card}>
      <Text style={s.muted}>Created {new Date(link.createdAt).toLocaleString()}</Text>
      <Text style={s.text}>{link.downloads}/{link.maxDownloads} sessions · {link.revoked ? 'Revoked' : `Expires ${new Date(link.expiresAt).toLocaleDateString()}`}</Text>
      {!link.revoked && <Pressable disabled={busy} style={s.button} onPress={() => setPendingRevoke(link)}><Text style={[s.buttonText, s.danger]}>Revoke link</Text></Pressable>}
    </View>)}
    <ConfirmDialog
      visible={pendingRevoke !== null}
      title="Revoke protected link?"
      message="Anyone using this link will immediately lose access. This cannot be undone."
      confirmLabel="Revoke link"
      destructive
      onCancel={() => setPendingRevoke(null)}
      onConfirm={() => {
        const link = pendingRevoke;
        setPendingRevoke(null);
        if (link) void revoke(link);
      }}
    />
  </View>;
}
