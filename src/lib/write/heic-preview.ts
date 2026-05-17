"use client";

import { isHeicLike } from "@/lib/write/validation";

export { isHeicLike };

export async function createHeicPreviewUrl(file: File): Promise<string | null> {
  try {
    const { default: heic2any } = await import("heic2any");
    const result = await heic2any({
      blob: file,
      toType: "image/jpeg",
      quality: 0.85,
    });
    const blob = Array.isArray(result) ? result[0] : result;
    if (!(blob instanceof Blob)) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export async function createPreviewUrl(
  file: File,
  mimeType: string,
): Promise<{ previewUrl?: string; heicPreviewFailed: boolean }> {
  if (isHeicLike(file.name, mimeType)) {
    const previewUrl = await createHeicPreviewUrl(file);
    return {
      previewUrl: previewUrl ?? undefined,
      heicPreviewFailed: !previewUrl,
    };
  }

  return {
    previewUrl: URL.createObjectURL(file),
    heicPreviewFailed: false,
  };
}
