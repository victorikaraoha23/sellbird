import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CertWatch — Certificate & License Expiry Tracker",
  description: "Track certificate and license expirations for your trade business. Never miss a renewal deadline again.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 font-sans antialiased">{children}</body>
    </html>
  );
}
