"use client";

import { useEffect, useState } from "react";
import { Mail, Clock, AlertCircle, CheckCircle } from "lucide-react";

interface Certificate {
  id: string;
  name: string;
  certificateType: string;
  expiresAt: string;
  businessName: string;
  daysRemaining: number;
  urgency: "critical" | "high" | "medium";
}

interface Props {
  userId: string;
}

export function ExpiringCertificateList({ userId }: Props) {
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/reminders")
      .then((r) => r.json())
      .then((data) => {
        setCerts(data.expiring || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [userId]);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
        <div className="animate-spin h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-gray-600 text-sm">Loading...</p>
      </div>
    );
  }

  if (certs.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center bg-green-50 border-green-100">
        <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-3" />
        <h3 className="text-sm font-medium text-green-800">All clear!</h3>
        <p className="text-xs text-green-700 mt-1">
          No certificates expiring in the next 60 days.
        </p>
      </div>
    );
  }

  const urgencyIcon = (urgency: string) => {
    switch (urgency) {
      case "critical": return <AlertCircle className="w-4 h-4 text-red-600" />;
      case "high": return <Clock className="w-4 h-4 text-orange-600" />;
      default: return <Mail className="w-4 h-4 text-blue-600" />;
    }
  };

  const urgencyBadge = (urgency: string) => {
    switch (urgency) {
      case "critical": return <span className="badge-critical">Critical</span>;
      case "high": return <span className="badge-high">High</span>;
      default: return <span className="badge-medium">Medium</span>;
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="pb-3 text-xs font-semibold text-gray-500 uppercase">Certificate</th>
            <th className="pb-3 text-xs font-semibold text-gray-500 uppercase">Business</th>
            <th className="pb-3 text-xs font-semibold text-gray-500 uppercase">Expires</th>
            <th className="pb-3 text-xs font-semibold text-gray-500 uppercase">Urgency</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {certs.map((c) => (
            <tr key={c.id} className="hover:bg-gray-50 transition-colors">
              <td className="py-3 text-sm text-gray-900">{c.name}</td>
              <td className="py-3 text-sm text-gray-600">{c.businessName}</td>
              <td className="py-3 text-sm text-gray-600">
                {new Date(c.expiresAt).toLocaleDateString()}
              </td>
              <td className="py-3">
                {urgencyIcon(c.urgency)} {urgencyBadge(c.urgency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}