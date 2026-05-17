"use client";

export async function downloadWithAuth(
  url: string,
  token: string,
  filename: string,
): Promise<void> {
  const res = await fetch(url, {
    method: url.includes("/zip") || url.includes("/excel") ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Download failed (${res.status})`);
  }

  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = objectUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(objectUrl);
}
