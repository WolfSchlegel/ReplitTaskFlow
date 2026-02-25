import { getIronSession, IronSession } from "iron-session";
import { cookies } from "next/headers";

export interface SessionData {
  userId?: number;
}

const sessionOptions = {
  password: process.env.SESSION_SECRET || "taskflow-secret-key-2024-minimum-32-chars-long",
  cookieName: "taskflow-session",
  cookieOptions: {
    secure: false,
    httpOnly: true,
    sameSite: "lax" as const,
    maxAge: 30 * 24 * 60 * 60,
  },
};

export async function getSession(): Promise<IronSession<SessionData>> {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

export async function requireAuth(): Promise<number> {
  const session = await getSession();
  if (!session.userId) {
    throw new Error("Authentication required");
  }
  return session.userId;
}
