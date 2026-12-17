import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SITE_CONFIG } from "@/data/site";
import { getSiteUrl } from "@/lib/env";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_CONFIG.brandName} | Low-MOQ Cut & Sew Apparel Export`,
    template: `%s | ${SITE_CONFIG.brandName}`,
  },
  description:
    "Low-MOQ cut-and-sew apparel manufacturing & ready-to-customize heavyweight silhouettes exporting to the UK, Canada, and South Africa. 24-hour RFQ quotes & AI Virtual Fit Studio.",
  openGraph: {
    type: "website",
    siteName: SITE_CONFIG.brandName,
    title: `${SITE_CONFIG.brandName} | Small-Batch Cut & Sew Export Manufacturing`,
    description:
      "50+ unit MOQs, 7–12 day physical samples, AQL 2.5 inspection, and interactive AI Virtual Fit previews.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-atelier-bg font-sans text-atelier-ink">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
