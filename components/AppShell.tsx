"use client";

import { ReactNode } from "react";
import { UserProvider, useUser } from "@/lib/context/UserContext";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import BottomNav from "@/components/BottomNav";
import LumiAssistant from "@/components/ai/LumiAssistant";
import Starfield from "@/components/Starfield";
import ClickSparkle from "@/components/ClickSparkle";
import ShootingStarRain from "@/components/ShootingStarRain";
import FloatingOrbs from "@/components/FloatingOrbs";

function AuthGuard({ children }: { children: ReactNode }) {
  const { isLoggedIn, loading } = useUser();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isLoggedIn && pathname !== "/auth") {
      router.push("/auth");
    }
  }, [loading, isLoggedIn, pathname, router]);

  // 加载中或登录页不做拦截
  if (loading) return null;
  if (!isLoggedIn && pathname !== "/auth") return null;

  return (
    <div className="w-full max-w-md min-h-screen relative shadow-2xl bg-cream overflow-hidden">
      {/* 全局梦幻星空层 */}
      <Starfield />
      {/* 漂浮柔光球 */}
      <FloatingOrbs />
      {/* 随机流星雨 */}
      <ShootingStarRain />
      {/* 点击星光特效 */}
      <ClickSparkle />
      {/* 页面内容层 */}
      <div className="relative z-10">
        {children}
      </div>
      <BottomNav />
      <LumiAssistant />
    </div>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <UserProvider>
      <AuthGuard>{children}</AuthGuard>
    </UserProvider>
  );
}
