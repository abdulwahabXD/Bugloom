import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "bugloom-web",
    storageMode: process.env.BUGLOOM_STORAGE_MODE || "local",
    timestamp: new Date().toISOString(),
  });
}
