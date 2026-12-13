"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (!mounted) return;
        setUser(data.user || null);
        setLoading(false);
        if (data.user) {
          router.push("/dashboard");
        }
      } catch {
        if (!mounted) return;
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full px-6 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">CertWatch</h1>
            <p className="text-gray-600">
              Certificate &amp; License Expiry Tracker for Trade Businesses
            </p>
          </div>

          <div className="grid gap-4">
            <a
              href="/signup"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors w-full py-3"
            >
              Create Account
            </a>
            <a
              href="/login"
              className="border border-gray-300 hover:bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors w-full py-3"
            >
              Sign In
            </a>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">How it works</h3>
            <div className="space-y-3 text-sm text-gray-600">
              <p className="flex items-center gap-2">
                <span className="text-blue-600">1</span>
                Add your trade business and team members
              </p>
              <p className="flex items-center gap-2">
                <span className="text-blue-600">2</span>
                Record licenses, certifications, and insurance policies
              </p>
              <p className="flex items-center gap-2">
                <span className="text-blue-600">3</span>
                Get automatic reminders before expirations
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}