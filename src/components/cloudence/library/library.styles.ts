import { StyleSheet } from 'react-native';
import { theme } from '../../../constants/theme';
export const libraryStyles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: 20, gap: 14, paddingBottom: 40 },
  header: { padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 20, fontWeight: '700', color: theme.colors.text },
  text: { fontSize: 14, lineHeight: 21, color: theme.colors.text },
  muted: { fontSize: 13, lineHeight: 20, color: theme.colors.secondaryText },
  error: { color: theme.colors.error, fontSize: 14, lineHeight: 21 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  emptyCard: { alignItems: 'center', padding: 24, borderRadius: 16, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.borderSubtle, gap: 8, marginTop: 6 },
  emptyIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.brandLight },
  emptyTitle: { color: theme.colors.text, fontSize: 15, lineHeight: 20, fontWeight: '700' },
  card: { padding: 16, backgroundColor: theme.colors.surface, borderRadius: 14, borderWidth: 1, borderColor: theme.colors.borderSubtle, gap: 8 },
  button: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: theme.colors.brandLight },
  buttonText: { fontWeight: '600', color: theme.colors.brandDark, fontSize: 14 },
  danger: { color: theme.colors.error },
  disabled: { opacity: 0.5 },
  input: { minHeight: 46, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: theme.colors.text, backgroundColor: theme.colors.surface },
});
