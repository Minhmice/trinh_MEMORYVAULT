import { PANEL_IDS, type PanelId } from "@/lib/constants";

export type MemoryVaultStep = {
  id: PanelId;
  index: number;
  /** Short label for screen readers and mobile */
  progressLabel: string;
  panelTitle?: string;
};

export const MEMORY_VAULT_STEPS: MemoryVaultStep[] = [
  {
    id: PANEL_IDS.LETTER,
    index: 0,
    progressLabel: "Lời nhờ",
  },
  {
    id: PANEL_IDS.WRITE,
    index: 1,
    progressLabel: "Viết lưu bút",
  },
  {
    id: PANEL_IDS.UPLOAD,
    index: 2,
    progressLabel: "Gửi kèm khoảnh khắc",
    panelTitle:
      "Cậu có tấm ảnh nào của chúng mình, hay cái gì đó hơi dị, thì gửi cho tớ nhé.",
  },
  {
    id: PANEL_IDS.PREVIEW,
    index: 3,
    progressLabel: "Xem lại & Gửi",
  },
];

export function getStepById(id: PanelId): MemoryVaultStep {
  const step = MEMORY_VAULT_STEPS.find((s) => s.id === id);
  if (!step) throw new Error(`Unknown panel id: ${id}`);
  return step;
}

export const LETTER_STEP_INDEX = 0;
export const WRITE_STEP_INDEX = 1;
export const UPLOAD_STEP_INDEX = 2;
export const PREVIEW_STEP_INDEX = 3;
