import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SITE_CONFIG } from "@/data/site";
import { SanityLive } from "@/sanity/lib/live";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  weight: ["400", "500", "600"],
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${SITE_CONFIG.fullName} — ${SITE_CONFIG.roleTitle}`,
    template: `%s | ${SITE_CONFIG.fullName}`,
  },
  description:
    "UI/UX design portfolio of Sneha Chakraborty featuring separate interface showcases and design process case studies.",
  openGraph: {
    type: "website",
    title: `${SITE_CONFIG.fullName} — ${SITE_CONFIG.roleTitle}`,
    description:
      "UI/UX design portfolio featuring separate interface showcases and design process case studies.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${geist.variable} ${geistMono.variable}`}
    >
      <head>
        <link rel="dns-prefetch" href="https://cdn.sanity.io" />
        <link rel="preconnect" href="https://cdn.sanity.io" />
      </head>
      <body className="flex min-h-[100dvh] flex-col">
        <SiteChrome
          header={<SiteHeader />}
          footer={<SiteFooter />}
          live={SanityLive ? <SanityLive /> : null}
        >
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
