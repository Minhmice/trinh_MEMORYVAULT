import {
  DRAFT_STORAGE_KEY,
  PERSON_ID_STORAGE_KEY,
} from "@/lib/write/constants";

export function getOrCreateDraftKey(): string {
  if (typeof window === "undefined") {
    return crypto.randomUUID();
  }

  const existing = localStorage.getItem(DRAFT_STORAGE_KEY);
  if (existing?.match(/^[0-9a-f-]{36}$/i)) {
    return existing;
  }

  const key = crypto.randomUUID();
  localStorage.setItem(DRAFT_STORAGE_KEY, key);
  return key;
}

export function getStoredPersonId(): string | null {
  if (typeof window === "undefined") return null;
  const id = localStorage.getItem(PERSON_ID_STORAGE_KEY);
  return id?.match(/^[0-9a-f-]{36}$/i) ? id : null;
}

export function savePersonId(personId: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(PERSON_ID_STORAGE_KEY, personId);
}

export function clearPersonSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(PERSON_ID_STORAGE_KEY);
  localStorage.removeItem(DRAFT_STORAGE_KEY);
}

export function rotateDraftKey(): string {
  const key = crypto.randomUUID();
  if (typeof window !== "undefined") {
    localStorage.setItem(DRAFT_STORAGE_KEY, key);
    localStorage.removeItem(PERSON_ID_STORAGE_KEY);
  }
  return key;
}
