// src/lib/adminAuth.ts
import jwt from "jsonwebtoken";
import { timingSafeEqual } from "crypto";
import { NextRequest } from "next/server";
import { fail } from "./utils";

export const ADMIN_COOKIE = "admin_token";
export const ADMIN_SESSION_DAYS = 7;

const SECRET = process.env.JWT_SECRET!;

// Admin password -- .env mein ADMIN_PASSWORD ho to wo, warna yeh default
const DEFAULT_ADMIN_PASSWORD = "Hello@1234";

export function checkAdminPassword(password: string) {
  const expected = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;
  if (!password) return false;

  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function signAdminToken() {
  return jwt.sign({ role: "admin" }, SECRET, {
    expiresIn: `${ADMIN_SESSION_DAYS}d`,
  });
}

// Customer tokens ({ userId }) bhi isi secret se bante hain, isliye role check zaroori hai
export function isAdminToken(token: string | undefined) {
  if (!token) return false;
  try {
    const payload = jwt.verify(token, SECRET) as { role?: string };
    return payload.role === "admin";
  } catch {
    return false;
  }
}

// Sensitive admin routes ke andar extra check (proxy ke alawa)
export function requireAdmin(req: NextRequest) {
  return isAdminToken(req.cookies.get(ADMIN_COOKIE)?.value)
    ? null
    : fail("Admin login required", 401);
}
