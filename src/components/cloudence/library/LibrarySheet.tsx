import type { ReactElement, ReactNode } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { libraryStyles as s } from './library.styles';
import { theme } from '../../../constants/theme';
export default function LibrarySheet({ title, children, onClose, scroll = true, refreshControl }: { title: string; children: ReactNode; onClose: () => void; scroll?: boolean; refreshControl?: ReactElement }) {
  return <Modal animationType="slide" onRequestClose={onClose}>
    <SafeAreaView style={s.root}>
      <View style={s.header}><Text accessibilityRole="header" style={s.title}>{title}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`Close ${title}`} onPress={onClose} hitSlop={10}><X size={24} color={theme.colors.text} /></Pressable>
      </View>
      {scroll ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content, { flexGrow: 1 }]} refreshControl={refreshControl}>{children}</ScrollView> : <View style={{ flex: 1 }}>{children}</View>}
    </SafeAreaView>
  </Modal>;
}
