// src/proxy.ts -- admin panel aur /api/admin/* ko login ke peeche rakhta hai
import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, isAdminToken } from "./lib/adminAuth";

const PUBLIC_PATHS = ["/admin/login", "/api/admin/login"];

// Storefront ka product page product details yahin se padhta hai
const isPublicProductRead = (req: NextRequest) =>
  req.method === "GET" && /^\/api\/admin\/products\/\d+$/.test(req.nextUrl.pathname);

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (PUBLIC_PATHS.includes(pathname) || isPublicProductRead(req)) {
    return NextResponse.next();
  }

  if (isAdminToken(req.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { success: false, message: "Admin login required" },
      { status: 401 }
    );
  }

  const loginUrl = new URL("/admin/login", req.url);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
