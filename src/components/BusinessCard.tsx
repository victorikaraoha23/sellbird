"use client";

import { useState, useEffect } from "react";
import { Trash2, Edit3, ChevronRight } from "lucide-react";

interface Business {
  id: string;
  name: string;
  tradeType: string;
  address?: string;
  phone?: string;
  email?: string;
}

export function BusinessCard({ business }: { business: Business }) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm("Delete this business and all its certificates?")) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/businesses/${business.id}`, { method: "DELETE" });
      if (res.ok) {
        window.location.reload();
      } else {
        alert("Failed to delete business");
        setDeleting(false);
      }
    } catch {
      alert("Failed to delete business");
      setDeleting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer" onClick={() => {
      window.location.href = `/businesses/${business.id}`;
    }}>
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-900">{business.name}</h3>
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={handleDelete} className="text-red-500 hover:text-red-700 p-1" title="Delete">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-3">{business.tradeType}</p>
      {business.address && (
        <p className="text-xs text-gray-600 mb-1">{business.address}</p>
      )}
      {business.phone && (
        <p className="text-xs text-gray-600 mb-3">{business.phone}</p>
      )}
      <div className="flex justify-between items-center pt-4 border-t border-gray-100">
        <span className="text-sm text-gray-400">Manage certificates</span>
        <ChevronRight className="w-3 h-3 text-gray-400" />
      </div>
    </div>
  );
}