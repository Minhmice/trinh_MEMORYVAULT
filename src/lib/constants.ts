/** Panel ids for the landing emotional funnel horizontal track */
export const PANEL_IDS = {
  LETTER: "letter",
  WRITE: "write",
  UPLOAD: "upload",
  PREVIEW: "preview",
  SEAL: "seal",
} as const;

export type PanelId = (typeof PANEL_IDS)[keyof typeof PANEL_IDS];

/** Tailwind `md` breakpoint — keep in sync with horizontal-scroll matchMedia */
export const MD_BREAKPOINT = 768;

/** Picsum deterministic seeds */
export const PICSUM = {
  portraitTrinh: "qt-portrait-trinh",
  gallery: (index: number) => `qt-gallery-${index}`,
  upload: (index: number) => `qt-upload-${index}`,
} as const;

export function picsumUrl(
  seed: string,
  width: number,
  height: number,
): string {
  return `https://picsum.photos/seed/${seed}/${width}/${height}`;
}
