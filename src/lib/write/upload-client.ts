export type MediaUploadFormFields = {
  file: File;
  memoryId: string;
  clientDraftKey: string;
  mediaId: string;
  bucket: string;
  storagePath: string;
  mimeType: string;
};

function parseUploadErrorResponse(xhr: XMLHttpRequest): string {
  try {
    const body = JSON.parse(xhr.responseText) as { error?: string };
    if (body.error) return body.error;
  } catch {
    // ignore
  }
  return `Gửi file thất bại (${xhr.status}). Thử lại nhé.`;
}

/** Upload through same-origin API to avoid Supabase Storage CORS on direct PUT. */
export function uploadMediaViaApi(
  fields: MediaUploadFormFields,
  onProgress: (percent: number) => void,
): Promise<void> {
  const formData = new FormData();
  formData.append("file", fields.file);
  formData.append("memoryId", fields.memoryId);
  formData.append("clientDraftKey", fields.clientDraftKey);
  formData.append("mediaId", fields.mediaId);
  formData.append("bucket", fields.bucket);
  formData.append("storagePath", fields.storagePath);
  formData.append("mimeType", fields.mimeType);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/media/upload");

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      const percent = Math.round((event.loaded / event.total) * 100);
      onProgress(percent);
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
        return;
      }
      reject(new Error(parseUploadErrorResponse(xhr)));
    };

    xhr.onerror = () =>
      reject(
        new Error(
          "Mạng lỗi khi gửi file. Kiểm tra kết nối hoặc thử tắt VPN rồi gửi lại.",
        ),
      );

    xhr.send(formData);
  });
}
