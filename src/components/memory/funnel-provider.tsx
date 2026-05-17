"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { submitMemory } from "@/lib/write/actions";
import { rotateDraftKey } from "@/lib/write/draft-key";
import {
  useDraftAutosave,
  type DraftFields,
  type SaveStatus,
} from "@/hooks/use-draft-autosave";
import {
  useMediaUpload,
  type UploadItem,
} from "@/hooks/use-media-upload";

type MemoryFunnelContextValue = {
  isReady: boolean;
  saveStatus: SaveStatus;
  saveError: string | null;
  fields: DraftFields;
  updateField: <K extends keyof DraftFields>(
    key: K,
    value: DraftFields[K],
  ) => void;
  items: UploadItem[];
  enqueueFiles: (files: FileList | File[]) => void;
  removeItem: (localId: string) => Promise<void>;
  retryItem: (localId: string) => void;
  hasUploading: boolean;
  canSubmit: boolean;
  isSubmitting: boolean;
  submitError: string | null;
  submit: () => void;
};

const MemoryFunnelContext = createContext<MemoryFunnelContextValue | null>(
  null,
);

export function useMemoryFunnel() {
  const ctx = useContext(MemoryFunnelContext);
  if (!ctx) {
    throw new Error("useMemoryFunnel must be used within MemoryFunnelProvider");
  }
  return ctx;
}

export function MemoryFunnelProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const {
    clientDraftKey,
    personId,
    memoryId,
    fields,
    updateField,
    saveStatus,
    saveError,
    initialMedia,
    isReady,
  } = useDraftAutosave();

  const { items, enqueueFiles, removeItem, retryItem, hasUploading } =
    useMediaUpload(memoryId, clientDraftKey, initialMedia);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const canSubmit =
    isReady &&
    Boolean(memoryId) &&
    fields.message.trim().length > 0 &&
    !hasUploading &&
    !isPending;

  const submit = useCallback(() => {
    if (!memoryId || !canSubmit) return;
    setSubmitError(null);

    startTransition(async () => {
      const result = await submitMemory({
        memoryId,
        clientDraftKey,
        message: fields.message,
        nickname: fields.nickname,
        realName: fields.realName,
        classYear: fields.classYear,
        tagsRaw: fields.tagsRaw,
      });

      if (!result.ok) {
        setSubmitError(result.error);
        return;
      }

      rotateDraftKey();
      router.push(`/success?person=${personId ?? memoryId}`);
    });
  }, [
    memoryId,
    canSubmit,
    clientDraftKey,
    fields,
    personId,
    router,
  ]);

  const value = useMemo<MemoryFunnelContextValue>(
    () => ({
      isReady,
      saveStatus,
      saveError,
      fields,
      updateField,
      items,
      enqueueFiles,
      removeItem,
      retryItem,
      hasUploading,
      canSubmit,
      isSubmitting: isPending,
      submitError,
      submit,
    }),
    [
      isReady,
      saveStatus,
      saveError,
      fields,
      updateField,
      items,
      enqueueFiles,
      removeItem,
      retryItem,
      hasUploading,
      canSubmit,
      isPending,
      submitError,
      submit,
    ],
  );

  return (
    <MemoryFunnelContext.Provider value={value}>
      {children}
    </MemoryFunnelContext.Provider>
  );
}
