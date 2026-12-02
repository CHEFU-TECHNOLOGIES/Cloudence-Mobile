import { useCallback, useEffect, useState } from "react";
import { Archive } from "lucide-react-native";
import {
    FlatList,
    Pressable,
    RefreshControl,
    Text,
    View,
} from "react-native";
import {
    listTrash,
    purgeTrash,
    restoreTrash,
    type RetainedFile,
} from "../../../lib/api/library";
import { convertFileSize } from "../../../utils/fileUtils";
import { theme } from "../../../constants/theme";
import ConfirmDialog from "../ConfirmDialog";
import LibrarySheet from "./LibrarySheet";
import { libraryStyles as s } from "./library.styles";
import { useLibraryRequest } from "./useLibraryRequest";

export default function TrashPanel({ onClose }: { onClose: () => void }) {
    const { run, busy, error } = useLibraryRequest();
    const [files, setFiles] = useState<RetainedFile[]>([]),
        [loaded, setLoaded] = useState(false);
    const [selected, setSelected] = useState<RetainedFile | null>(null);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const load = useCallback(
        async (cursor?: string) => {
            const data = await run((token) => listTrash(token, cursor));
            if (data) {
                setFiles((items) =>
                    cursor
                        ? [
                              ...new Map(
                                  [...items, ...data.files].map((file) => [
                                      file.id,
                                      file,
                                  ]),
                              ).values(),
                          ]
                        : data.files,
                );
                setNextCursor(data.nextCursor);
                setLoaded(true);
            }
        },
        [run],
    );
    useEffect(() => {
        let live = true;
        void Promise.resolve().then(() => {
            if (live) return load();
        });
        return () => {
            live = false;
        };
    }, [load]);
    const change = useCallback(
        async (file: RetainedFile, permanent: boolean) => {
            setSelected(null);
            const result = await run(
                (token) =>
                    permanent
                        ? purgeTrash(token, file.id)
                        : restoreTrash(token, file.id),
                true,
            );
            if (result)
                setFiles((items) =>
                    items.filter((item) => item.id !== file.id),
                );
        },
        [run],
    );
    const renderItem = useCallback(
        ({ item: file }: { item: RetainedFile }) => (
            <View style={s.card}>
                <Text style={s.text}>{file.name}</Text>
                <Text style={s.muted}>
                    {convertFileSize(file.size)} · Kept until{" "}
                    {new Date(file.purgeAfter || "").toLocaleDateString()}
                </Text>
                <View style={s.row}>
                    {file.canRestore && (
                        <Pressable
                            accessibilityRole="button"
                            style={[s.button, busy && s.disabled]}
                            disabled={busy}
                            onPress={() => void change(file, false)}
                        >
                            <Text style={s.buttonText}>Restore</Text>
                        </Pressable>
                    )}
                    <Pressable
                        accessibilityRole="button"
                        style={s.button}
                        disabled={busy}
                        onPress={() => setSelected(file)}
                    >
                        <Text style={[s.buttonText, s.danger]}>
                            Delete permanently
                        </Text>
                    </Pressable>
                </View>
            </View>
        ),
        [busy, change],
    );
    return (
        <LibrarySheet title="Deleted files" onClose={onClose} scroll={false}>
            <FlatList
                data={files}
                keyExtractor={(file) => file.id}
                renderItem={renderItem}
                initialNumToRender={8}
                maxToRenderPerBatch={8}
                windowSize={5}
                contentContainerStyle={[s.content, { flexGrow: 1 }]}
                refreshControl={
                    <RefreshControl
                        refreshing={busy}
                        onRefresh={() => void load()}
                        tintColor={theme.colors.brand}
                        colors={[theme.colors.brand]}
                    />
                }
                ListHeaderComponent={
                    <View style={{ gap: 12 }}>
                        <Text style={s.muted}>
                            Pro keeps deleted files for 7 days; Pro Plus for 30
                            days. Retained files and versions use storage.
                            Restoring a file does not restore its sharing
                            permissions.
                        </Text>
                        {!!error && (
                            <Text accessibilityRole="alert" style={s.error}>
                                {error}
                            </Text>
                        )}
                    </View>
                }
                ListEmptyComponent={
                    loaded && !busy ? (
                        <View style={s.emptyCard}>
                            <View style={s.emptyIcon}>
                                <Archive size={22} color={theme.colors.brandDark} />
                            </View>
                            <Text accessibilityRole="header" style={s.emptyTitle}>
                                No deleted files
                            </Text>
                            <Text style={s.muted}>
                                Files you delete and can recover will appear here.
                            </Text>
                        </View>
                    ) : undefined
                }
                ListFooterComponent={
                    nextCursor ? (
                        <Pressable
                            accessibilityRole="button"
                            disabled={busy}
                            style={s.button}
                            onPress={() => void load(nextCursor)}
                        >
                            <Text style={s.buttonText}>Load more</Text>
                        </Pressable>
                    ) : undefined
                }
            />
            <ConfirmDialog
                visible={!!selected}
                title="Delete permanently?"
                message={`This permanently deletes ${selected?.name || "this file"} and its versions. This cannot be undone.`}
                confirmLabel="Delete permanently"
                destructive
                onCancel={() => setSelected(null)}
                onConfirm={() => {
                    if (selected && !busy) void change(selected, true);
                }}
            />
        </LibrarySheet>
    );
}
