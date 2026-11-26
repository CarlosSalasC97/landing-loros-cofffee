import type { Metadata } from "next";
import { Alfa_Slab_One, Montserrat } from "next/font/google";
import { siteConfig } from "@/data/site";
import "./globals.css";

const displayFont = Alfa_Slab_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const bodyFont = Montserrat({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const pageTitle = `${siteConfig.name} | ${siteConfig.tagline}`;
const shareImage = {
  url: "/images/og-image.jpg",
  width: 1200,
  height: 630,
  alt: `Logo de ${siteConfig.name}`,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: pageTitle,
  description: siteConfig.description,
  icons: { icon: "/images/logo.png" },
  openGraph: {
    type: "website",
    locale: "es_CR",
    siteName: siteConfig.name,
    title: pageTitle,
    description: siteConfig.description,
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: siteConfig.description,
    images: [shareImage.url],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
