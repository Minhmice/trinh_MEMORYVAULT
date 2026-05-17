import { extractBearerToken, verifyAdminToken } from "./auth";

export async function requireExportAuth(
  request: Request,
): Promise<{ ok: true } | { ok: false; status: number; message: string }> {
  const token = extractBearerToken(request.headers.get("authorization"));
  const valid = await verifyAdminToken(token);

  if (!valid) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  return { ok: true };
}
