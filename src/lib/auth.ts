import crypto from "crypto";

export const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET || "zen10-agency-master-2026";

/**
 * Constant-time string comparison using SHA-256 hashing + timingSafeEqual
 * Mitigates side-channel timing attacks regardless of length or prefix matches.
 */
export function timingSafeCompare(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifyAdminAuth(req: Request): boolean {
  const authHeader = req.headers.get("authorization");
  const adminKeyHeader = req.headers.get("x-admin-key");

  if (adminKeyHeader && timingSafeCompare(adminKeyHeader, ADMIN_SECRET_KEY)) {
    return true;
  }

  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7).trim();
    return timingSafeCompare(token, ADMIN_SECRET_KEY);
  }

  return false;
}
