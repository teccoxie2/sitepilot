import { normalizeMetadata } from '@/lib/seo'
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SiteBreadcrumbs from "@/components/SiteBreadcrumbs";
import TopicNavigation from "@/components/TopicNavigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AnalyticsConsent from "@/components/AnalyticsConsent";

const configuredId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
// Only repair the exact legacy SitePilot value; leave all other validation unchanged.
const gaMeasurementId = /^N\r?\nG-ZEHW3WYWXL$/.test(configuredId?.trim() ?? '')
  ? 'G-ZEHW3WYWXL'
  : configuredId;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const metadataConfig: Metadata = {
  title: "SitePilot | Global Digital Infrastructure Authority",
  description: "Independent technical audits, infrastructure benchmarks, and AI-driven procurement frameworks for modern enterprises.",
  metadataBase: new URL("https://sitepilot.co"),
  openGraph: {
    type: "website",
    siteName: "SitePilot",
    title: "SitePilot | Global Digital Infrastructure Authority",
    description: "Independent technical audits, infrastructure benchmarks, and AI-driven procurement frameworks for modern enterprises.",
    url: "https://sitepilot.co",
  },
  twitter: {
    card: "summary",
    title: "SitePilot | Global Digital Infrastructure Authority",
    description: "Independent technical audits, infrastructure benchmarks, and AI-driven procurement frameworks for modern enterprises.",
  },
};

export const metadata: Metadata = normalizeMetadata(metadataConfig);


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased text-slate-900`}>
        <div className="site-shell">
          <Header />
          <main id="main-content" className="page-wrap min-h-screen"><SiteBreadcrumbs />{children}<TopicNavigation /></main>
          <Footer />
          <AnalyticsConsent measurementId={gaMeasurementId} />
        </div>
      </body>
    </html>
  );
}
