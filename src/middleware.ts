import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function verifyTokenEdge(token: string | undefined): { role?: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    if (!payload?.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return { role: payload.role };
  } catch {
    return null;
  }
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("cb_session")?.value;
  const session = verifyTokenEdge(token);

  if (pathname.startsWith("/admin")) {
    if (!session) {
      const url = new URL("/connexion", req.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    const allowed = ["SUPER_ADMIN", "SCHOOL_ADMIN", "SERVICE", "ASSOCIATION", "COMPANY"];
    if (!session.role || !allowed.includes(session.role)) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
