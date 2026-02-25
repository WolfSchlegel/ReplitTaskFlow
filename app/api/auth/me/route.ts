import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { getSession } from "@/lib/session";
import { initDB } from "@/lib/init-db";

export async function GET(req: NextRequest) {
  try {
    await initDB();
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const result = await pool.query(
      "SELECT id, name, email, onboarding_completed FROM users WHERE id = $1",
      [session.userId]
    );
    if (result.rows.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 401 });
    }

    return NextResponse.json({ user: result.rows[0] });
  } catch (err) {
    console.error("Me error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
