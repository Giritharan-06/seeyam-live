import React from "react";
import type { Metadata } from "next";
import "./workspace.css";

export const metadata: Metadata = {
  title: "Website & Lead Admin | SEEYAM",
  description: "Website, lead management and SEO workspace.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
