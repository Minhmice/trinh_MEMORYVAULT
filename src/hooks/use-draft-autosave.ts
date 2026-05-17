"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ensureDraftMemory,
  updateDraftMessage,
  type EnsureDraftResult,
} from "@/lib/write/actions";
import { AUTOSAVE_DEBOUNCE_MS } from "@/lib/write/constants";
import { getOrCreateDraftKey, savePersonId } from "@/lib/write/draft-key";

export type SaveStatus = "idle" | "loading" | "saving" | "saved" | "error";

export type DraftFields = {
  message: string;
  nickname: string;
  realName: string;
  classYear: string;
  tagsRaw: string;
};

const emptyFields: DraftFields = {
  message: "",
  nickname: "",
  realName: "",
  classYear: "",
  tagsRaw: "",
};

export function useDraftAutosave(personIdFromUrl?: string) {
  const [clientDraftKey] = useState(() => getOrCreateDraftKey());
  const [personId, setPersonId] = useState<string | null>(personIdFromUrl ?? null);
  const [memoryId, setMemoryId] = useState<string | null>(null);
  const [fields, setFields] = useState<DraftFields>(emptyFields);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("loading");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [initialMedia, setInitialMedia] = useState<
    EnsureDraftResult["media"]
  >([]);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fieldsRef = useRef(fields);

  useEffect(() => {
    fieldsRef.current = fields;
  }, [fields]);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      await Promise.resolve();
      if (cancelled) return;

      setSaveStatus("loading");
      const result = await ensureDraftMemory(
        clientDraftKey,
        personIdFromUrl,
      );
      if (cancelled) return;

      if (!result.ok) {
        setSaveStatus("error");
        setSaveError(result.error);
        return;
      }

      const id = result.data.personId;
      setPersonId(id);
      setMemoryId(result.data.memoryId);
      savePersonId(id);
      setInitialMedia(result.data.media);
      setFields({
        message: result.data.message ?? "",
        nickname: result.data.nickname ?? "",
        realName: result.data.realName ?? "",
        classYear: result.data.classYear ?? "",
        tagsRaw: (result.data.tags ?? []).join(", "),
      });
      setSaveStatus("saved");
      setSaveError(null);
    }

    void init();
    return () => {
      cancelled = true;
    };
  }, [clientDraftKey, personIdFromUrl]);

  const persist = useCallback(async () => {
    if (!memoryId) return;

    setSaveStatus("saving");
    setSaveError(null);

    const f = fieldsRef.current;
    const result = await updateDraftMessage({
      memoryId,
      clientDraftKey,
      message: f.message,
      nickname: f.nickname,
      realName: f.realName,
      classYear: f.classYear,
      tagsRaw: f.tagsRaw,
    });

    if (!result.ok) {
      setSaveStatus("error");
      setSaveError(result.error);
      return;
    }

    setSaveStatus("saved");
  }, [memoryId, clientDraftKey]);

  const scheduleSave = useCallback(() => {
    if (!memoryId) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      void persist();
    }, AUTOSAVE_DEBOUNCE_MS);
  }, [memoryId, persist]);

  const updateField = useCallback(
    <K extends keyof DraftFields>(key: K, value: DraftFields[K]) => {
      setFields((prev) => {
        const next = { ...prev, [key]: value };
        fieldsRef.current = next;
        return next;
      });
      scheduleSave();
    },
    [scheduleSave],
  );

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  return {
    clientDraftKey,
    personId,
    memoryId,
    fields,
    updateField,
    saveStatus,
    saveError,
    initialMedia,
    isReady: saveStatus !== "loading" && memoryId !== null && personId !== null,
  };
}
