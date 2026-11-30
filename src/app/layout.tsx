import type { Metadata, Viewport } from "next";
import { Inter, Marcellus, Parisienne } from "next/font/google";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { site, siteUrl } from "@/data/site";
import "./globals.css";

const display = Marcellus({ variable: "--font-marcellus", weight: "400", subsets: ["latin"], display: "swap" });
const script = Parisienne({ variable: "--font-parisienne", weight: "400", subsets: ["latin"], display: "swap" });
const sans = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${site.name} | ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "My Yuvan",
    "Maheshwari community",
    "Maheshwari network Indore",
    "community membership",
    "business networking Indore",
    "Maheshwari matrimony",
    "community events Indore",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: site.name,
    title: `${site.name} | ${site.tagline}`,
    description: site.description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: site.name, description: site.description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#15332F",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${display.variable} ${script.variable} ${sans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
