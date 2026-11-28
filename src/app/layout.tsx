import { brandGraph, serializeSchema, siteConfig } from "@/lib/ecosystem";
import type { Metadata, Viewport } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Motion } from "@/components/motion";
import { siteUrl, isSearchIndexable } from "@/lib/seo";
import "./globals.css";
import "./motion.css";
import "./theme.css";
const brandSite = siteConfig("club");
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: brandSite.title,
    template: "%s｜FDE Club",
  },
  description: brandSite.description,
  keywords: brandSite.keywords,
  robots: { index: isSearchIndexable(), follow: isSearchIndexable() },
  openGraph: {
    title: brandSite.title,
    description: brandSite.description,
    type: "website",
    locale: "zh_CN",
    siteName: "FDE Club",
    images: ["/og.png"],
  },
  icons: { icon: "/icon.svg" },
};
export const viewport: Viewport = {
  themeColor: "#0a1120",
  width: "device-width",
  initialScale: 1,
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" data-scroll-behavior="smooth">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeSchema(brandGraph()) }}
        />
        <a className="skip-link" href="#main-content">
          跳到主要内容
        </a>
        <Motion />
        <Header />
        <main id="main-content">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
