"use server";

import { headers } from "next/headers";
import {
  checkLoginRateLimit,
  clearLoginAttempts,
  recordLoginFailure,
  signAdminToken,
  verifyAdminToken,
  verifyPassword,
} from "@/lib/admin/auth";
import {
  fetchSubmittedMemoriesWithMedia,
  getAdminStats,
  getMemoryDetail,
  listMemories,
} from "@/lib/admin/queries";
import type {
  AdminActionResult,
  AdminStats,
  MemoryFilters,
  MemoryListItem,
  MemoryWithMedia,
} from "@/lib/admin/types";

async function getClientIp(): Promise<string | null> {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    null
  );
}

async function requireAdmin(
  adminToken: string,
): Promise<AdminActionResult<true>> {
  const valid = await verifyAdminToken(adminToken);
  if (!valid) {
    return { ok: false, error: "Phiên admin không hợp lệ. Vui lòng đăng nhập lại." };
  }
  return { ok: true, data: true };
}

export async function adminLogin(
  password: string,
): Promise<
  AdminActionResult<{ token: string; expiresAt: string }>
> {
  const ip = await getClientIp();
  const rateError = checkLoginRateLimit(ip);
  if (rateError) {
    return { ok: false, error: rateError };
  }

  try {
    const valid = await verifyPassword(password);
    if (!valid) {
      recordLoginFailure(ip);
      return { ok: false, error: "Mật khẩu không đúng." };
    }

    clearLoginAttempts(ip);
    const { token, expiresAt } = await signAdminToken();
    return { ok: true, data: { token, expiresAt } };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Đăng nhập thất bại.";
    return { ok: false, error: message };
  }
}

export async function fetchAdminStats(
  adminToken: string,
): Promise<AdminActionResult<AdminStats>> {
  const auth = await requireAdmin(adminToken);
  if (!auth.ok) return auth;

  try {
    const data = await getAdminStats();
    return { ok: true, data };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Không tải được thống kê.";
    return { ok: false, error: message };
  }
}

export async function fetchMemoriesFeed(
  adminToken: string,
): Promise<AdminActionResult<MemoryWithMedia[]>> {
  const auth = await requireAdmin(adminToken);
  if (!auth.ok) return auth;

  try {
    const data = await fetchSubmittedMemoriesWithMedia();
    return { ok: true, data };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Không tải được lưu bút.";
    return { ok: false, error: message };
  }
}

export async function fetchMemories(
  adminToken: string,
  filters: MemoryFilters = {},
): Promise<AdminActionResult<{ items: MemoryListItem[]; total: number }>> {
  const auth = await requireAdmin(adminToken);
  if (!auth.ok) return auth;

  try {
    const data = await listMemories(filters);
    return { ok: true, data };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Không tải được danh sách.";
    return { ok: false, error: message };
  }
}

export async function fetchMemoryDetail(
  adminToken: string,
  id: string,
): Promise<AdminActionResult<MemoryWithMedia>> {
  const auth = await requireAdmin(adminToken);
  if (!auth.ok) return auth;

  try {
    const data = await getMemoryDetail(id);
    if (!data) {
      return { ok: false, error: "Không tìm thấy ký ức." };
    }
    return { ok: true, data };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Không tải được chi tiết.";
    return { ok: false, error: message };
  }
}
