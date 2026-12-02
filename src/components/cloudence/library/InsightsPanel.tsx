import { useCallback, useEffect, useState } from "react";
import { RefreshControl, Text, View } from "react-native";
import { getInsights, type StorageInsights } from "../../../lib/api/library";
import { convertFileSize } from "../../../utils/fileUtils";
import { theme } from "../../../constants/theme";
import LibrarySheet from "./LibrarySheet";
import { libraryStyles as s } from "./library.styles";
import { useLibraryRequest } from "./useLibraryRequest";
export default function InsightsPanel({ onClose }: { onClose: () => void }) {
    const { run, busy, error } = useLibraryRequest(),
        [report, setReport] = useState<StorageInsights | null>(null);
    const load = useCallback(async () => {
        const result = await run(getInsights);
        if (result) setReport(result);
    }, [run]);
    useEffect(() => {
        let live = true;
        void Promise.resolve().then(() => {
            if (live) return load();
        });
        return () => {
            live = false;
        };
    }, [load]);
    return (
        <LibrarySheet
            title="Storage insights"
            onClose={onClose}
            refreshControl={
                <RefreshControl
                    refreshing={busy}
                    onRefresh={() => void load()}
                    tintColor={theme.colors.brand}
                    colors={[theme.colors.brand]}
                />
            }
        >
            <Text style={s.muted}>
                Pro Plus · Storage breakdown and suggestions based on files you
                own.
            </Text>
           
            {!!error && (
                <Text accessibilityRole="alert" style={s.error}>
                    {error}
                </Text>
            )}
            {report && (
                <>
                    {report.stale && (
                        <Text style={s.muted}>
                            Showing your previous report while the latest report
                            is being prepared. Try refreshing shortly.
                        </Text>
                    )}
                    {report.truncated && (
                        <Text style={s.muted}>
                            This report covers the first 5,000 file records.
                            Totals below are partial; your account quota remains
                            authoritative.
                        </Text>
                    )}
                    <View style={s.card}>
                        {[
                            ["Current files", report.activeBytes],
                            ["Deleted files", report.trashBytes],
                            ["Version history", report.versionBytes],
                            [
                                "New files in the last 30 days",
                                report.recentUploadBytes,
                            ],
                        ].map(([label, bytes]) => (
                            <Text key={label} style={s.text}>
                                {label}: {convertFileSize(Number(bytes))}
                            </Text>
                        ))}
                    </View>
                    <Text style={s.title}>By file type</Text>
                    {report.categories.map((item) => (
                        <View style={s.card} key={item.type}>
                            <Text style={s.text}>
                                {item.type}: {convertFileSize(item.bytes)}
                            </Text>
                            <Text style={s.muted}>{item.count} files</Text>
                        </View>
                    ))}
                    <Text style={s.title}>Cleanup suggestions</Text>
                    <Text style={s.muted}>
                        Review deleted files and version history to free
                        retained storage. Removing a file is always your choice.
                    </Text>
                    {!report.trashBytes && !report.versionBytes && (
                        <Text style={s.text}>
                            No retained storage to clean up.
                        </Text>
                    )}
                    <Text style={s.title}>Largest files</Text>
                    {report.largestFiles.map((file) => (
                        <View key={file.id} style={s.card}>
                            <Text style={s.text}>{file.name}</Text>
                            <Text style={s.muted}>
                                {convertFileSize(file.size)}
                            </Text>
                        </View>
                    ))}
                    <Text style={s.muted}>
                        Updated {new Date(report.scannedAt).toLocaleString()}
                    </Text>
                </>
            )}
        </LibrarySheet>
    );
}
