// app/api/admin/login/route.ts

import { NextRequest } from "next/server";
import { ok, fail } from "../../../../../lib/utils";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_DAYS,
  checkAdminPassword,
  signAdminToken,
} from "../../../../../lib/adminAuth";

// POST /api/admin/login  Body: { password }
export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json();

    if (!checkAdminPassword(String(password ?? ""))) {
      return fail("Wrong password", 401);
    }

    const res = ok({ message: "Logged in" });
    res.cookies.set(ADMIN_COOKIE, signAdminToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ADMIN_SESSION_DAYS * 24 * 60 * 60,
    });
    return res;
  } catch (error: any) {
    return fail(error.message);
  }
}
