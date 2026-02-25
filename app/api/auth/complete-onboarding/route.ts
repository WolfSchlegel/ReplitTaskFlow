import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { initDB } from "@/lib/init-db";

export async function POST(req: NextRequest) {
  try {
    await initDB();
    const userId = await requireAuth();

    await pool.query("UPDATE users SET onboarding_completed = true WHERE id = $1", [userId]);

    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    console.error("Complete onboarding error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
