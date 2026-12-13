import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getStorage } from "@/lib/storage";
import { AlertCircle, Clock, CheckCircle, Edit2, Trash2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BusinessDetailPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const storage = getStorage();
  const business = await storage.getBusiness(params.id, user.id);

  if (!business) {
    redirect("/businesses");
  }

  const certificates = await storage.getCertificates(business.id);

  const now = new Date();
  let expiringSoon = 0;
  let expired = 0;
  for (const cert of certificates) {
    const expires = new Date(cert.expiresAt);
    if (expires < now) expired++;
    else if (expires <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)) expiringSoon++;
  }

  const badgeClass = (isExpired: boolean, es: boolean) => isExpired ? "badge badge-critical" : es ? "badge badge-high" : "badge badge-none";
  const badgeText = (isExpired: boolean, es: boolean) => isExpired ? "Expired" : es ? "Expiring Soon" : "Valid";
  const statusColor = (isExpired: boolean, es: boolean) => isExpired ? "text-red-600" : es ? "text-orange-600" : "text-gray-700";
  const cardClass = (es: boolean, ie: boolean) => ["card", es ? "border-red-100" : "", ie ? "border-red-200" : ""].filter(Boolean).join(" ");

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-4">
              <button onClick={() => (window.location.href = "/businesses")} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
                <span className="text-gray-400 hover:text-gray-600">←</span>
                <span>All businesses</span>
              </button>
              <div className="h-5 w-0.5 bg-gray-200 mx-2" />
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">C</div>
                <span className="font-bold text-xl text-gray-900">CertWatch</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">{user.name}</span>
              <button onClick={() => fetch("/api/auth/logout", { method: "POST" }).then(() => window.location.href = "/")} className="text-sm text-gray-600 hover:text-gray-900">Sign out</button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{business.name}</h1>
              <p className="text-sm text-gray-500">{business.tradeType}</p>
              {business.address && <p className="text-sm text-gray-500">{business.address}</p>}
              {business.phone && <p className="text-sm text-gray-500">{business.phone}</p>}
            </div>
            <div className="flex gap-3">
              <button onClick={() => (window.location.href = "/businesses/" + business.id + "/certificates/new")} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 px-4 py-2">
                <span>+</span> Add Certificate
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Total Certificates</h3>
            <div className="mt-2 flex items-baseline gap-1"><span className="text-3xl font-bold text-gray-900">{certificates.length}</span></div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Expiring Soon</h3>
            <div className="mt-2 flex items-baseline gap-1"><span className={"text-3xl font-bold " + (expiringSoon > 0 ? "text-orange-600" : "text-green-600")}>{expiringSoon}</span></div>
            <p className="text-xs text-gray-500 mt-1">Within 30 days</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Expired</h3>
            <div className="mt-2 flex items-baseline gap-1"><span className={"text-3xl font-bold " + (expired > 0 ? "text-red-600" : "text-green-600")}>{expired}</span></div>
            <p className="text-xs text-gray-500 mt-1">Past expiration date</p>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Certificates &amp; Licenses</h2>
          {certificates.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4"><span className="text-2xl">+</span></div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No certificates yet</h3>
              <p className="text-gray-600 mb-6">Add your first certificate or license to start tracking expirations.</p>
              <button onClick={() => (window.location.href = "/businesses/" + business.id + "/certificates/new")} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors">Add Your First Certificate</button>
            </div>
          ) : (
            <div className="grid gap-4">
              {certificates.map((cert) => {
                const expires = new Date(cert.expiresAt);
                const daysRemaining = Math.ceil((expires.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
                const isExpired = expires < now;
                const es = !isExpired && daysRemaining <= 30;

                return (
                  <div key={cert.id} className={cardClass(es, isExpired)}>
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        {isExpired ? <AlertCircle className="w-4 h-4 text-red-600" /> : es ? <Clock className="w-4 h-4 text-orange-600" /> : <CheckCircle className="w-4 h-4 text-green-600" />}
                        <span className="font-semibold text-gray-900">{cert.name}</span>
                      </div>
                      <div className="flex gap-2">
                        <button className="text-gray-400 hover:text-gray-600 p-1" title="Edit"><Edit2 className="w-4 h-4" /></button>
                        <button className="text-gray-400 hover:text-red-600 p-1" title="Delete" onClick={() => { if (window.confirm("Delete this certificate?")) { fetch("/api/certificates/" + cert.id, { method: "DELETE" }).then(() => window.location.reload()); } }}><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                      <div className="flex flex-col gap-1"><span className="text-xs font-semibold text-gray-500 uppercase">Type</span><span className="text-sm text-gray-700">{cert.certificateType}</span></div>
                      <div className="flex flex-col gap-1"><span className="text-xs font-semibold text-gray-500 uppercase">Expires</span><span className={"text-sm font-medium " + statusColor(isExpired, es)}>{new Date(cert.expiresAt).toLocaleDateString()}</span></div>
                      <div className="flex flex-col gap-1"><span className="text-xs font-semibold text-gray-500 uppercase">Status</span><span className={badgeClass(isExpired, es)}>{badgeText(isExpired, es)}</span></div>
                    </div>
                    {cert.certificateNumber && (<div className="flex flex-col gap-1 mb-3"><span className="text-xs font-semibold text-gray-500 uppercase">Certificate #</span><span className="text-sm text-gray-700">{cert.certificateNumber}</span></div>)}
                    {cert.issuingAuthority && (<div className="flex flex-col gap-1 mb-3"><span className="text-xs font-semibold text-gray-500 uppercase">Issuing Authority</span><span className="text-sm text-gray-700">{cert.issuingAuthority}</span></div>)}
                    {cert.renewalCost && (<div className="flex flex-col gap-1 mb-3"><span className="text-xs font-semibold text-gray-500 uppercase">Renewal Cost</span><span className="text-sm text-gray-700">{cert.renewalCost}</span></div>)}
                    {cert.notes && (<div className="flex flex-col gap-1 mb-3"><span className="text-xs font-semibold text-gray-500 uppercase">Notes</span><span className="text-sm text-gray-700">{cert.notes}</span></div>)}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}