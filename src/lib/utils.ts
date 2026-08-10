// src/lib/utils.ts
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

// ─── Response helpers ─────────────────────────────
export const ok = (data: unknown, status = 200) =>
  NextResponse.json({ success: true, data }, { status });

export const fail = (message: string, status = 400) =>
  NextResponse.json({ success: false, message }, { status });

// ─── Pagination helper ────────────────────────────
export function parsePagination(url: string) {
  const { searchParams } = new URL(url);
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") ?? 10)));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function paginated<T>(data: T[], total: number, page: number, limit: number) {
  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// ─── JWT helpers ──────────────────────────────────
const SECRET = process.env.JWT_SECRET!;

export function signToken(payload: object) {
  return jwt.sign(payload, SECRET, { expiresIn: "30d" });
}

export function verifyToken(token: string): { userId: number } | null {
  try {
    return jwt.verify(token, SECRET) as { userId: number };
  } catch {
    return null;
  }
}

// ─── Auth middleware for user routes ─────────────



import { NextRequest } from "next/server";

export async function requireUser(
  req: NextRequest
): Promise<number | NextResponse> {
  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return fail("Token required", 401);
  }

  const payload = verifyToken(token);

  if (!payload) {
    return fail("Invalid or expired token", 401);
  }

  return payload.userId;
}

// Guest checkout allow karne wale routes ke liye - token ho to userId, na ho to null (fail nahi karta)
export async function getOptionalUser(
  req: NextRequest
): Promise<number | null> {
  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return null;
  }

  const payload = verifyToken(token);

  return payload ? payload.userId : null;
}