import type { Metadata, Viewport } from "next";
import "./globals.css";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "微光日记 · 女生治愈成长空间",
  description: "一个有呼吸感、随时间流转的私人数字空间。每天照顾自己一点点，生活就会慢慢变成喜欢的样子。",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "微光日记", statusBarStyle: "black-translucent" as const },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
  other: { "mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  themeColor: "#FF8FB1",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="bg-cream-dark flex justify-center min-h-screen">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
