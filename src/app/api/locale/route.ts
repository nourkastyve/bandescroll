import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const url = new URL(req.url);
  const locale = String(form?.get("locale") || url.searchParams.get("locale") || "fr");
  const safe = locale === "en" ? "en" : "fr";
  const redirectTo = String(form?.get("redirectTo") || req.headers.get("referer") || "/");
  const res = NextResponse.redirect(new URL(redirectTo, url.origin));
  res.cookies.set("NEXT_LOCALE", safe, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return res;
}
