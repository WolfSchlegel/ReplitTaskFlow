import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import pool from "@/lib/db";
import { getSession } from "@/lib/session";
import { initDB } from "@/lib/init-db";

export async function POST(req: NextRequest) {
  try {
    await initDB();
    const guestNum = Date.now().toString(36);
    const hash = await bcrypt.hash("guest-" + guestNum, 10);
    const result = await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, onboarding_completed",
      ["Guest User", `guest_${guestNum}@taskflow.app`, hash]
    );
    const user = result.rows[0];

    const session = await getSession();
    session.userId = user.id;
    await session.save();

    return NextResponse.json({ user });
  } catch (err) {
    console.error("Guest error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
