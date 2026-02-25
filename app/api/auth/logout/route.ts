import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { initDB } from "@/lib/init-db";

export async function POST(req: NextRequest) {
  try {
    await initDB();
    const session = await getSession();
    session.userId = undefined;
    await session.save();

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Logout error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
