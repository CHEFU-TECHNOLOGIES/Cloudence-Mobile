import { useEffect, useMemo, useState } from "react";
import { CloudFile } from "../types/file";
import { useFileSelectionVisibility } from "../components/cloudence/FileSelectionVisibilityContext";

export function useFileSelection(files: CloudFile[], screen: string) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const { setSelectionActive } = useFileSelectionVisibility();
  const selectionMode = selectedIds.length > 0;
  useEffect(() => {
    setSelectionActive(screen, selectionMode);
    return () => setSelectionActive(screen, false);
  }, [screen, selectionMode, setSelectionActive]);
  const selectedFiles = useMemo(
    () => files.filter((file) => selectedIds.includes(file.id)),
    [files, selectedIds],
  );

  const toggle = (file: CloudFile) => {
    setSelectedIds((current) =>
      current.includes(file.id)
        ? current.filter((id) => id !== file.id)
        : [...current, file.id],
    );
  };

  const selectOnLongPress = (file: CloudFile) => {
    setSelectedIds((current) =>
      current.includes(file.id) ? current : [...current, file.id],
    );
  };

  return {
    selectedIds,
    selectedFiles,
    selectionMode,
    toggle,
    selectOnLongPress,
    clear: () => setSelectedIds([]),
  };
}
