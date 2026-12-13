import { cookies } from "next/headers";
import { getStorage } from "@/lib/storage";
import { type User, type Session } from "@/types";

const SESSION_COOKIE = "certwatch_session";
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// In-memory session store (Vercel compatible)
const sessions: Map<string, Session> = new Map();

export function createSession(userId: string, email: string): string {
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS).toISOString();
  sessions.set(sessionId, { userId, email, expiresAt });
  return sessionId;
}

export function getSession(sessionId: string): Session | null {
  const session = sessions.get(sessionId);
  if (!session) return null;
  if (new Date(session.expiresAt) < new Date()) {
    sessions.delete(sessionId);
    return null;
  }
  return session;
}

export function deleteSession(sessionId: string): void {
  sessions.delete(sessionId);
}

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;
  if (!sessionId) return null;

  const session = getSession(sessionId);
  if (!session) return null;

  const storage = getStorage();
  return storage.getUser(session.userId);
}

export async function requireAuth(): Promise<{ user: User; sessionId: string }> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;
  if (!sessionId) {
    throw new Error("Unauthorized");
  }

  const session = getSession(sessionId);
  if (!session) {
    throw new Error("Unauthorized");
  }

  const storage = getStorage();
  const user = await storage.getUser(session.userId);
  if (!user) {
    throw new Error("Unauthorized");
  }

  return { user, sessionId };
}

export function hashPassword(password: string): string {
  // Simple hash for demo purposes. In production, use bcrypt or argon2.
  const encoder = new TextEncoder();
  const data = encoder.encode(password + "certwatch-salt");
  return crypto.subtle.digest("SHA-256", data).then((hash) => {
    const hex = Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    return hex;
  }) as unknown as string;
}

// Note: crypto.subtle.digest is async. For sync hash in API routes, use a simple approach.
export function hashPasswordSync(password: string): string {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + "certwatch-salt");
  // Simple hash - not cryptographically secure but fine for demo
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data[i];
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16);
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPasswordSync(password) === hash;
}