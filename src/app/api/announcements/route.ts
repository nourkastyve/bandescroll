import { NextResponse } from "next/server";
import { listPublished } from "@/server/content";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const data = await listPublished("ANNOUNCEMENT", {
    cursor: searchParams.get("cursor"),
    limit: Number(searchParams.get("limit") || "12"),
    q: searchParams.get("q"),
    category: searchParams.get("category"),
  });
  return NextResponse.json(data);
}
