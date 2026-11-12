import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NatureBounty | Multimodal AI Grocery Storefront",
  description: "Fresh, organic, and budget-friendly groceries guided by your AI shopping assistant.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-emerald-100 selection:text-emerald-900">
        {children}
      </body>
    </html>
  );
}

