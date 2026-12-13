import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getStorage } from "@/lib/storage";

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireAuth();
    const storage = getStorage();

    // Get all businesses for this user, then get their expiring certificates
    const businesses = await storage.getBusinesses(user.id);
    const expiring: any[] = [];

    for (const business of businesses) {
      const certs = await storage.getCertificates(business.id);
      const now = new Date();
      const cutoff7 = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const cutoff30 = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      const cutoff60 = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);

      for (const cert of certs) {
        const expires = new Date(cert.expiresAt);
        let urgency = "none";
        if (expires <= cutoff7) urgency = "critical";
        else if (expires <= cutoff30) urgency = "high";
        else if (expires <= cutoff60) urgency = "medium";

        if (urgency !== "none") {
          expiring.push({
            ...cert,
            businessName: business.name,
            daysRemaining: Math.ceil((expires.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)),
            urgency,
          });
        }
      }
    }

    expiring.sort((a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime());

    return NextResponse.json({ expiring });
  } catch (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}