import { getMemoryDetail } from "@/lib/admin/queries";
import { buildMemoryMarkdown, memoryMdFilename } from "@/lib/admin/markdown";
import { requireExportAuth } from "@/lib/admin/export-auth";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireExportAuth(request);
  if (!auth.ok) {
    return new Response(auth.message, { status: auth.status });
  }

  const { id } = await context.params;
  const memory = await getMemoryDetail(id);

  if (!memory) {
    return new Response("Not found", { status: 404 });
  }

  const markdown = buildMemoryMarkdown(memory);
  const filename = memoryMdFilename(memory);

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
