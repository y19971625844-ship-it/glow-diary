"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Home, BookOpen, Wind, Sparkles, User } from "lucide-react";

const navItems = [
  { name: "房间", path: "/", icon: Home },
  { name: "日记", path: "/diary", icon: BookOpen },
  { name: "放松", path: "/relax", icon: Wind },
  { name: "花园", path: "/garden", icon: Sparkles },
  { name: "我的", path: "/profile", icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-6 left-0 right-0 z-50 flex justify-center px-4">
      <nav className="flex items-center justify-around w-full max-w-md h-16 bg-white/4 backdrop-blur-2xl border border-white/10 rounded-full shadow-glow px-3 animate-moon-glow">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;

          return (
            <Link
              key={item.path}
              href={item.path}
              className={`relative flex flex-col items-center justify-center w-12 h-12 rounded-full transition-all duration-500 ${
                isActive
                  ? "bg-sakura/20 text-sakura scale-105 shadow-glow"
                  : "text-gray-500 hover:text-gray-300 hover:bg-white/5"
              }`}
            >
              <Icon size={20} strokeWidth={isActive ? 2 : 1.5} />
              {isActive && (
                <motion.span
                  className="absolute bottom-1 w-1 h-1 bg-sakura rounded-full"
                  animate={{ opacity: [0.5, 1, 0.5], scale: [0.8, 1.2, 0.8] }}
                  transition={{ repeat: Infinity, duration: 2.5 }}
                />
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
