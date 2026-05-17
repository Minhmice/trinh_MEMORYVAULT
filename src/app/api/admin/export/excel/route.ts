import { fetchSubmittedMemoriesWithMedia } from "@/lib/admin/queries";
import { buildMemoriesWorkbook } from "@/lib/admin/excel-export";
import { requireExportAuth } from "@/lib/admin/export-auth";

export async function POST(request: Request) {
  const auth = await requireExportAuth(request);
  if (!auth.ok) {
    return new Response(auth.message, { status: auth.status });
  }

  try {
    const memories = await fetchSubmittedMemoriesWithMedia();
    const buffer = await buildMemoriesWorkbook(memories);
    const date = new Date().toISOString().slice(0, 10);

    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="memory-vault-${date}.xlsx"`,
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Export failed";
    return new Response(message, { status: 500 });
  }
}
