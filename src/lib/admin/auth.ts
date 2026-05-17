import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

const JWT_ISSUER = "memory-vault-admin";
const JWT_AUDIENCE = "memory-vault-admin-ui";
const TOKEN_TTL = "4h";

const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 60_000;

/** Signing key derived from admin credential — no separate JWT env var. */
function getJwtSecret(): Uint8Array {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  const plain = process.env.ADMIN_PASSWORD;
  const material = hash ?? plain;

  if (!material) {
    throw new Error(
      "Set ADMIN_PASSWORD (dev) or ADMIN_PASSWORD_HASH (production)",
    );
  }

  return createHash("sha256")
    .update(`memory-vault-admin-jwt:v1:${material}`)
    .digest();
}

function getClientKey(ip: string | null): string {
  return ip ?? "unknown";
}

export function checkLoginRateLimit(ip: string | null): string | null {
  const key = getClientKey(ip);
  const now = Date.now();
  const entry = loginAttempts.get(key);

  if (!entry || now > entry.resetAt) {
    loginAttempts.set(key, { count: 0, resetAt: now + WINDOW_MS });
    return null;
  }

  if (entry.count >= MAX_ATTEMPTS) {
    return "Quá nhiều lần thử. Vui lòng đợi một phút.";
  }

  return null;
}

export function recordLoginFailure(ip: string | null): void {
  const key = getClientKey(ip);
  const now = Date.now();
  const entry = loginAttempts.get(key);

  if (!entry || now > entry.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }

  entry.count += 1;
}

export function clearLoginAttempts(ip: string | null): void {
  loginAttempts.delete(getClientKey(ip));
}

export async function verifyPassword(password: string): Promise<boolean> {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  const plain = process.env.ADMIN_PASSWORD;

  if (hash) {
    return bcrypt.compare(password, hash);
  }

  if (plain) {
    return password === plain;
  }

  throw new Error(
    "Set ADMIN_PASSWORD (dev) or ADMIN_PASSWORD_HASH (production)",
  );
}

export async function signAdminToken(): Promise<{
  token: string;
  expiresAt: string;
}> {
  const secret = getJwtSecret();
  const expiresAt = new Date(Date.now() + 4 * 60 * 60 * 1000);

  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setExpirationTime(TOKEN_TTL)
    .sign(secret);

  return { token, expiresAt: expiresAt.toISOString() };
}

export async function verifyAdminToken(
  token: string | null | undefined,
): Promise<boolean> {
  if (!token?.trim()) return false;

  try {
    const secret = getJwtSecret();
    await jwtVerify(token, secret, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    return true;
  } catch {
    return false;
  }
}

export function extractBearerToken(
  authHeader: string | null,
): string | null {
  if (!authHeader?.startsWith("Bearer ")) return null;
  return authHeader.slice(7).trim() || null;
}
