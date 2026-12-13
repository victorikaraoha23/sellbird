import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getStorage } from "@/lib/storage";

export async function GET(
  req: NextRequest,
  { params }: { params: { businessId: string } }
) {
  try {
    const { user } = await requireAuth();
    const storage = getStorage();

    // Verify business ownership
    const business = await storage.getBusiness(params.businessId, user.id);
    if (!business) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const certificates = await storage.getCertificates(params.businessId);
    return NextResponse.json({ certificates });
  } catch (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { businessId: string } }
) {
  try {
    const { user } = await requireAuth();
    const body = (await req.json()) as { name: string; certificateType: string; certificateNumber?: string; issuedAt: string; expiresAt: string; issuingAuthority?: string; renewalCost?: number; notes?: string };
    const { name, certificateType, certificateNumber, issuedAt, expiresAt, issuingAuthority, renewalCost, notes } = body;

    if (!name || !certificateType || !issuedAt || !expiresAt) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const storage = getStorage();
    // Verify business ownership
    const business = await storage.getBusiness(params.businessId, user.id);
    if (!business) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const certificate = await storage.createCertificate({
      businessId: params.businessId,
      name,
      certificateType,
      certificateNumber,
      issuedAt,
      expiresAt,
      issuingAuthority,
      renewalCost: renewalCost ? parseFloat(renewalCost) : undefined,
      notes,
    });

    return NextResponse.json({ certificate }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}