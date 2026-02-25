import { NextRequest, NextResponse } from "next/server";
import { initDB } from "@/lib/init-db";
import { processRecurringTasks } from "@/lib/recurring";

let lastRun = 0;
const ONE_HOUR = 60 * 60 * 1000;

export async function GET(req: NextRequest) {
  try {
    await initDB();

    const now = Date.now();
    if (now - lastRun < ONE_HOUR) {
      return NextResponse.json({ message: "Skipped, ran recently", lastRun: new Date(lastRun).toISOString() });
    }

    lastRun = now;
    const count = await processRecurringTasks();
    return NextResponse.json({ message: "Recurring tasks processed", count });
  } catch (err: any) {
    console.error("Cron error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
