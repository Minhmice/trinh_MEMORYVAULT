"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type ReactNode,
  type RefObject,
} from "react";
import { useRouter } from "next/navigation";
import type { PanelId } from "@/lib/constants";
import { writeCopy } from "@/lib/mock";
import {
  MEMORY_VAULT_STEPS,
  UPLOAD_STEP_INDEX,
  WRITE_STEP_INDEX,
} from "@/lib/memory/steps";
import type { TunnelScrollController } from "@/lib/memory/scroll-controller";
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
  uploadInlineError: string | null;
  isSelectingFiles: boolean;
  canSubmit: boolean;
  canAttemptSubmit: boolean;
  isSubmitting: boolean;
  isSealing: boolean;
  submitError: string | null;
  messageError: string | null;
  hasTypedMessage: boolean;
  submit: () => void;
  sealAndSubmit: () => void;
  clearMessageError: () => void;
  markMessageTyped: () => void;
  activeStepIndex: number;
  activeStepId: PanelId;
  setActiveStepIndex: (index: number) => void;
  scrollToStep: (index: number, options?: { immediate?: boolean }) => void;
  beginWriting: () => void;
  continueFromWrite: () => void;
  registerScrollController: (controller: TunnelScrollController | null) => void;
  registerWriteFieldRef: (ref: RefObject<HTMLTextAreaElement | null>) => void;
  showDraftSaved: boolean;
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

const FOCUS_DELAY_MS = 450;

export function MemoryFunnelProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const {
    clientDraftKey,
    memoryId,
    fields,
    updateField,
    saveStatus,
    saveError,
    initialMedia,
    isReady,
  } = useDraftAutosave();

  const {
    items,
    enqueueFiles,
    removeItem,
    retryItem,
    hasUploading,
    inlineError: uploadInlineError,
    isSelecting: isSelectingFiles,
  } = useMediaUpload(memoryId, clientDraftKey, initialMedia);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [messageError, setMessageError] = useState<string | null>(null);
  const [hasTypedMessage, setHasTypedMessage] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isSealing, setIsSealing] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const scrollControllerRef = useRef<TunnelScrollController | null>(null);
  const writeFieldRef = useRef<RefObject<HTMLTextAreaElement | null> | null>(
    null,
  );
  const focusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeStepId = MEMORY_VAULT_STEPS[activeStepIndex]?.id ?? "letter";

  const canAttemptSubmit =
    isReady && Boolean(memoryId) && !hasUploading && !isPending && !isSealing;

  const canSubmit =
    canAttemptSubmit && fields.message.trim().length > 0;

  const showDraftSaved =
    fields.message.trim().length > 0 &&
    (saveStatus === "saved" || saveStatus === "saving");

  const markMessageTyped = useCallback(() => {
    setHasTypedMessage(true);
  }, []);

  const clearMessageError = useCallback(() => {
    setMessageError(null);
  }, []);

  const registerScrollController = useCallback(
    (controller: TunnelScrollController | null) => {
      scrollControllerRef.current = controller;
    },
    [],
  );

  const registerWriteFieldRef = useCallback(
    (ref: RefObject<HTMLTextAreaElement | null>) => {
      writeFieldRef.current = ref;
    },
    [],
  );

  const scrollToStep = useCallback(
    (index: number, options?: { immediate?: boolean }) => {
      const clamped = Math.max(
        0,
        Math.min(index, MEMORY_VAULT_STEPS.length - 1),
      );
      setActiveStepIndex(clamped);
      scrollControllerRef.current?.scrollToStep(clamped, options);
    },
    [],
  );

  const focusWriteField = useCallback(() => {
    const el =
      writeFieldRef.current?.current ??
      document.getElementById("funnel-message");
    if (el instanceof HTMLTextAreaElement) {
      el.focus({ preventScroll: true });
    }
  }, []);

  const beginWriting = useCallback(() => {
    if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    scrollToStep(WRITE_STEP_INDEX, { immediate: reduced });
    const delay = reduced ? 0 : FOCUS_DELAY_MS;
    if (delay === 0) {
      requestAnimationFrame(focusWriteField);
    } else {
      focusTimerRef.current = setTimeout(focusWriteField, delay);
    }
  }, [scrollToStep, focusWriteField]);

  const validateMessage = useCallback((): boolean => {
    if (fields.message.trim().length > 0) {
      setMessageError(null);
      return true;
    }
    setMessageError(writeCopy.messageRequired);
    beginWriting();
    return false;
  }, [fields.message, beginWriting]);

  const continueFromWrite = useCallback(() => {
    if (!validateMessage()) return;
    scrollToStep(UPLOAD_STEP_INDEX);
  }, [validateMessage, scrollToStep]);

  const attemptSubmit = useCallback(() => {
    if (!canAttemptSubmit || !memoryId) return;
    if (!validateMessage()) return;
    setSubmitError(null);
    setIsSealing(true);
  }, [canAttemptSubmit, memoryId, validateMessage]);

  useEffect(
    () => () => {
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    },
    [],
  );

  const submit = useCallback(() => {
    if (!memoryId || fields.message.trim().length === 0) return;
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
        setIsSealing(false);
        return;
      }

      window.setTimeout(() => {
        rotateDraftKey();
        const nickname = fields.nickname.trim();
        const successPath =
          nickname.length > 0
            ? `/success?nickname=${encodeURIComponent(nickname)}`
            : "/success";
        router.push(successPath);
      }, 1600);
    });
  }, [memoryId, fields.message, clientDraftKey, fields, router]);

  const sealAndSubmit = useCallback(() => {
    attemptSubmit();
  }, [attemptSubmit]);

  useEffect(() => {
    if (!isSealing || !memoryId || fields.message.trim().length === 0) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = window.setTimeout(
      () => {
        submit();
      },
      reduced ? 150 : 900,
    );
    return () => window.clearTimeout(timer);
  }, [isSealing, memoryId, fields.message, submit]);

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
      uploadInlineError,
      isSelectingFiles,
      canSubmit,
      canAttemptSubmit,
      isSubmitting: isPending,
      isSealing,
      submitError,
      messageError,
      hasTypedMessage,
      submit,
      sealAndSubmit,
      clearMessageError,
      markMessageTyped,
      activeStepIndex,
      activeStepId,
      setActiveStepIndex,
      scrollToStep,
      beginWriting,
      continueFromWrite,
      registerScrollController,
      registerWriteFieldRef,
      showDraftSaved,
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
      uploadInlineError,
      isSelectingFiles,
      canSubmit,
      canAttemptSubmit,
      isPending,
      isSealing,
      submitError,
      messageError,
      hasTypedMessage,
      submit,
      sealAndSubmit,
      clearMessageError,
      markMessageTyped,
      activeStepIndex,
      activeStepId,
      scrollToStep,
      beginWriting,
      continueFromWrite,
      registerScrollController,
      registerWriteFieldRef,
      showDraftSaved,
    ],
  );

  return (
    <MemoryFunnelContext.Provider value={value}>
      {children}
    </MemoryFunnelContext.Provider>
  );
}
