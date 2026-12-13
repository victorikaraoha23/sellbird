import { NextRequest, NextResponse } from "next/server";
import { getStorage } from "@/lib/storage";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const sessionId = req.cookies.get("certwatch_session")?.value;
    if (!sessionId) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    const session = getSession(sessionId);
    if (!session) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    const storage = getStorage();
    const user = await storage.getUser(session.userId);
    if (!user) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name } });
  } catch {
    return NextResponse.json({ user: null }, { status: 500 });
  }
}