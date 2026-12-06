import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "ss_admin";
const MAX_AGE = 60 * 60 * 12;

function signature(value: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters.");
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function createAdminSession() {
  const payload = `${Date.now() + MAX_AGE * 1000}`;
  return `${payload}.${signature(payload)}`;
}

export function verifyAdminSession(value?: string) {
  if (!value) return false;
  const [payload, supplied] = value.split(".");
  if (!payload || !supplied || Number(payload) < Date.now()) return false;
  const expected = signature(payload);
  try {
    return timingSafeEqual(Buffer.from(supplied, "hex"), Buffer.from(expected, "hex"));
  } catch {
    return false;
  }
}

export async function isAdmin() {
  const jar = await cookies();
  return verifyAdminSession(jar.get(COOKIE)?.value);
}

export const ADMIN_COOKIE = COOKIE;
