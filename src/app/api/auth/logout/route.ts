import { NextResponse } from "next/server";
import { sessionCookieOptions } from "@/lib/auth";

export async function POST(req: Request) {
  const opts = sessionCookieOptions();
  const url = new URL(req.url);
  const res = NextResponse.redirect(new URL("/", url.origin));
  res.cookies.set(opts.name, "", { ...opts, maxAge: 0 });
  return res;
}
