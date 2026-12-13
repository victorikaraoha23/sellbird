import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getStorage } from "@/lib/storage";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { user } = await requireAuth();
    const body = (await req.json()) as Partial<Certificate>;
    const storage = getStorage();

    const existing = await storage.getCertificate(params.id);
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Verify business ownership
    const business = await storage.getBusiness(existing.businessId, user.id);
    if (!business) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const certificate = await storage.updateCertificate(params.id, body);
    return NextResponse.json({ certificate });
  } catch (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { user } = await requireAuth();
    const storage = getStorage();

    const existing = await storage.getCertificate(params.id);
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const business = await storage.getBusiness(existing.businessId, user.id);
    if (!business) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const deleted = await storage.deleteCertificate(params.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}