import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/sonner";
import { SessionProviderWrapper } from "@/components/providers/session-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: {
    default: "MakuBay — Makerere University Marketplace",
    template: "%s | MakuBay",
  },
  description:
    "Buy and sell goods on MakuBay, the trusted marketplace for Makerere University students and the broader Uganda community.",
  keywords: ["marketplace", "Uganda", "Makerere", "buy", "sell", "e-commerce"],
  authors: [{ name: "MakuBay" }],
  openGraph: {
    title: "MakuBay — Makerere University Marketplace",
    description: "Buy and sell with confidence on Uganda's campus marketplace.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#d97706",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="bg-background">
      <body
        className={`${inter.variable} ${geistMono.variable} font-sans antialiased min-h-screen`}
      >
        <SessionProviderWrapper>
          {children}
          <Toaster richColors position="top-right" />
        </SessionProviderWrapper>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
