import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getStorage } from "@/lib/storage";
import { BusinessCard } from "@/components/BusinessCard";
import { ExpiringCertificateList } from "@/components/ExpiringCertificateList";
import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const storage = getStorage();
  const businesses = await storage.getBusinesses(user.id);

  // Get all expiring certificates across all businesses
  const now = new Date();
  const cutoff60 = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
  let expiringCount = 0;

  for (const business of businesses) {
    const certs = await storage.getCertificates(business.id);
    for (const cert of certs) {
      const expires = new Date(cert.expiresAt);
      if (expires >= now && expires <= cutoff60) expiringCount++;
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                C
              </div>
              <span className="font-bold text-xl text-gray-900">CertWatch</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">{user.name}</span>
              <button
                onClick={() => fetch("/api/auth/logout", { method: "POST" }).then(() => window.location.href = "/")}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Welcome back, {user.name}. Here&rsquo;s what needs your attention.
          </p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Active Businesses</h3>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-gray-900">{businesses.length}</span>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Expiring Soon</h3>
            <div className="mt-2 flex items-baseline gap-1">
              <span className={"text-3xl font-bold " + (expiringCount > 0 ? "text-red-600" : "text-green-600")}>
                {expiringCount}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Within the next 60 days</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 bg-blue-50 border-blue-100">
            <h3 className="text-sm font-semibold text-blue-800 uppercase tracking-wider">Get Started</h3>
            <p className="text-sm text-blue-700 mt-1">
              Add your first business to start tracking certificates.
            </p>
          </div>
        </div>

        {/* Expiring certificates */}
        {expiringCount > 0 && (
          <div className="mb-8">
            <div className="flex justify-between items-end mb-4">
              <h2 className="text-lg font-bold text-gray-900">Expiring Soon</h2>
            </div>
            <ExpiringCertificateList userId={user.id} />
          </div>
        )}

        {/* Businesses */}
        <div className="flex justify-between items-end mb-4">
          <h2 className="text-lg font-bold text-gray-900">Your Businesses</h2>
          {businesses.length > 0 ? null : (
            <button
              onClick={() => (window.location.href = "/businesses/new")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors py-2 px-4"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Business
            </button>
          )}
        </div>

        {businesses.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No businesses yet</h3>
            <p className="text-gray-600 mb-6">
              Add your first trade business to start tracking certificates and licenses.
            </p>
            <button
              onClick={() => (window.location.href = "/businesses/new")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Add Your First Business
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {businesses.map((b) => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}