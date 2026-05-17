import { fetchSubmittedMemoriesWithMedia } from "@/lib/admin/queries";
import { buildMemoriesZip } from "@/lib/admin/zip-export";
import { requireExportAuth } from "@/lib/admin/export-auth";

export const maxDuration = 300;

export async function POST(request: Request) {
  const auth = await requireExportAuth(request);
  if (!auth.ok) {
    return new Response(auth.message, { status: auth.status });
  }

  try {
    const memories = await fetchSubmittedMemoriesWithMedia();
    const buffer = await buildMemoriesZip(memories);
    const date = new Date().toISOString().slice(0, 10);

    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="memory-vault-${date}.zip"`,
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Export failed";
    return new Response(message, { status: 500 });
  }
}
