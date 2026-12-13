import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getStorage } from "@/lib/storage";
import { BusinessCard } from "@/components/BusinessCard";
import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BusinessesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const storage = getStorage();
  const businesses = await storage.getBusinesses(user.id);

  return (
    <div className="min-h-screen bg-gray-50">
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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Your Businesses</h1>
            <p className="text-gray-600 mt-1">
              Manage your trade businesses and track their certificates.
            </p>
          </div>
          <button
            onClick={() => (window.location.href = "/businesses/new")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Business
          </button>
        </div>

        {businesses.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Plus className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No businesses yet</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Add your first trade business to start tracking certificates, licenses, and insurance policies.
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