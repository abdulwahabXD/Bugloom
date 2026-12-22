import { NextResponse } from "next/server";
import { getDemoReplayBundle } from "@/lib/store";

export async function GET() {
  return NextResponse.json(getDemoReplayBundle());
}
