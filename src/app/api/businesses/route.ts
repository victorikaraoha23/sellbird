import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getStorage } from "@/lib/storage";

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireAuth();
    const storage = getStorage();
    const businesses = await storage.getBusinesses(user.id);
    return NextResponse.json({ businesses });
  } catch (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { user } = await requireAuth();
    const body = (await req.json()) as { name: string; tradeType: string; address?: string; phone?: string; email?: string };
    const { name, tradeType, address, phone, email } = body;

    if (!name || !tradeType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const storage = getStorage();
    const business = await storage.createBusiness({
      userId: user.id,
      name,
      tradeType,
      address,
      phone,
      email,
    });

    return NextResponse.json({ business }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}