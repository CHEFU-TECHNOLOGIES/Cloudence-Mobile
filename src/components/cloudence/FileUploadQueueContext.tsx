import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import * as DocumentPicker from "expo-document-picker";
import type { UploadQueueItem } from "./UploadQueueList";
import { useCloudenceData } from "../../data/CloudenceDataProvider";
import { maxUploadBytes } from "../../lib/uploads/uploadLimits";

type FileUploadQueueContextValue = {
  maxUploadBytes: number;
  queue: UploadQueueItem[];
  setQueue: React.Dispatch<React.SetStateAction<UploadQueueItem[]>>;
  addAssetsToQueue: (assets: DocumentPicker.DocumentPickerAsset[]) => void;
  filesUploadRequested: boolean;
  requestFilesUpload: () => void;
  clearFilesUploadRequest: () => void;
};

const FileUploadQueueContext =
  createContext<FileUploadQueueContextValue | null>(null);

export function FileUploadQueueProvider({
  children,
}: React.PropsWithChildren) {
  const { usage } = useCloudenceData();
  const uploadLimit = maxUploadBytes(usage);
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);
  const visibleQueue = useMemo(() => queue.map(item =>
    item.status === "queued" || item.status === "invalid"
      ? { ...item, status: item.asset.size !== undefined && item.asset.size > uploadLimit ? "invalid" as const : "queued" as const }
      : item,
  ), [queue, uploadLimit]);
  const [filesUploadRequested, setFilesUploadRequested] = useState(false);

  const addAssetsToQueue = useCallback(
    (assets: DocumentPicker.DocumentPickerAsset[]) => {
      setQueue((current) => {
        const knownUris = new Set(current.map((item) => item.asset.uri));
        const newItems: UploadQueueItem[] = [];
        for (const asset of assets) {
          if (knownUris.has(asset.uri)) continue;
          knownUris.add(asset.uri);
          newItems.push({
            id: `${asset.uri}:${Date.now()}:${Math.random()}`,
            asset,
            uploadName: "",
            status: "queued",
          });
        }
        return [...current, ...newItems];
      });
    },
    [],
  );

  const requestFilesUpload = useCallback(
    () => setFilesUploadRequested(true),
    [],
  );
  const clearFilesUploadRequest = useCallback(
    () => setFilesUploadRequested(false),
    [],
  );

  return (
    <FileUploadQueueContext.Provider
      value={{
        queue: visibleQueue,
        maxUploadBytes: uploadLimit,
        setQueue,
        addAssetsToQueue,
        filesUploadRequested,
        requestFilesUpload,
        clearFilesUploadRequest,
      }}
    >
      {children}
    </FileUploadQueueContext.Provider>
  );
}

export function useFileUploadQueue() {
  const context = useContext(FileUploadQueueContext);
  if (!context) {
    throw new Error(
      "useFileUploadQueue must be used within FileUploadQueueProvider.",
    );
  }
  return context;
}
