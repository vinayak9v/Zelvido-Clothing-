// app/api/admin/logout/route.ts

import { ok } from "../../../../../lib/utils";
import { ADMIN_COOKIE } from "../../../../../lib/adminAuth";

// POST /api/admin/logout
export async function POST() {
  const res = ok({ message: "Logged out" });
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}
