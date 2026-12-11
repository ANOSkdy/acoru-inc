import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import "./hero-b.css";
import "./header-motion.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SiteMotion } from "@/components/motion/SiteMotion";
import { heroBody, heroDisplay, heroMono } from "@/lib/hero-fonts";
import { ogImage } from "@/lib/messaging";

export const metadata: Metadata = {
  metadataBase: new URL("https://acoru.jp"),
  applicationName: "Acoru合同会社",
  title: {
    default: "「こんなことができたらいいな」を、発明する。| 北海道の業務システム開発・業務データ活用 | Acoru合同会社",
    template: "%s | Acoru合同会社",
  },
  description:
    "日々の仕事の困りごとから、新しいサービスの構想まで。札幌のAcoruが、建設・運送・ビルメンテナンスなど北海道の中小企業の「できたらいいな」を、業務システムとAIで形にします。",
  creator: "Acoru合同会社",
  publisher: "Acoru合同会社",
  openGraph: {
    siteName: "Acoru合同会社",
    locale: "ja_JP",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    images: [ogImage],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
  schema,
}: {
  children: React.ReactNode;
  schema: React.ReactNode;
}) {
  return (
    <html lang="ja" className={`${heroDisplay.variable} ${heroBody.variable} ${heroMono.variable}`}>
      <head>{schema}</head>
      <body className="bg-white text-slate-900 antialiased">
        <div className="relative min-h-screen">
          {/* ごく薄い背景アクセント */}
          <div className="pointer-events-none fixed inset-0 -z-10">
            <div className="absolute left-[-120px] top-[-160px] h-72 w-72 rounded-full bg-cyan-200/15 blur-3xl" />
            <div className="absolute right-[-140px] top-40 h-80 w-80 rounded-full bg-slate-200/30 blur-3xl" />
          </div>

          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </div>
        <Analytics />
        <SiteMotion />
      </body>
    </html>
  );
}
