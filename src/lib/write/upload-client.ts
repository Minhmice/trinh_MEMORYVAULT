export function uploadWithProgress(
  signedUrl: string,
  file: File,
  onProgress: (percent: number) => void,
  contentType?: string,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", signedUrl);
    xhr.setRequestHeader(
      "Content-Type",
      contentType || file.type || "application/octet-stream",
    );

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      const percent = Math.round((event.loaded / event.total) * 100);
      onProgress(percent);
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
      } else {
        reject(new Error(`Gửi file thất bại (${xhr.status}). Thử lại nhé.`));
      }
    };

    xhr.onerror = () => reject(new Error("Mạng lỗi khi gửi file. Kiểm tra kết nối rồi thử lại."));
    xhr.send(file);
  });
}
