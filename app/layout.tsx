import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SITE_ORIGIN } from "@/lib/site-url";
import { seeyamLogo } from "@/lib/brand-assets";
import "./globals.css";


const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0056D2",
};

const siteUrl = SITE_ORIGIN;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon", sizes: "16x16 32x32 48x48" },
      { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { url: "/favicon-192x192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: seeyamLogo,
  },
  title: {
    default: "SEEYAM | Premier Data Analytics, Digital Marketing & Placement Institute",
    template: "%s | SEEYAM",
  },
  description:
    "Explore practical training in Data Analytics and Digital Marketing at SEEYAM in Thoraipakkam, Chennai, or learn online.",
  keywords: [
    "Data Analytics Training Institute",
    "Digital Marketing Course Chennai",
    "Power BI Tableau Certification",
    "Python for Data Science",
    "Business Intelligence Certification",
    "SEEYAM",
    "100% Placement Guarantee Institute",
    "OMR Analytics Training Center",
    "Velachery Digital Marketing",
  ],
  authors: [{ name: "SEEYAM", url: siteUrl }],
  creator: "SEEYAM",
  publisher: "SEEYAM",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: "SEEYAM | Premier Data Analytics & Digital Marketing Institute",
    description:
      "Master high-demand tech skills: Data Analytics, Power BI, Digital Marketing, SEO & Performance Ads with dedicated placement drives.",
    url: siteUrl,
    siteName: "SEEYAM",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SEEYAM | Data Analytics & Digital Marketing Institute",
    description:
      "Learn Data Analytics, Power BI, Digital Marketing, SEO and paid ads with career support in Chennai and online.",
    creator: "@seeyamtech",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} scroll-smooth`}>
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased font-sans">

        {children}
      </body>
    </html>
  );
}
