"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ACHIEVEMENTS, clientStore } from "@/lib/data/client-store";
import { Award } from "lucide-react";

/* 成就徽章系统
   在Profile页展示已解锁的徽章，灰色展示未解锁的
   点击可查看详情 */

export default function AchievementBadges() {
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 触发成就检测
    clientStore.checkInTodayDone(); // 触发签到相关成就检测
    setUnlocked(clientStore.getAchievements());
    setLoading(false);
  }, []);

  const allKeys = Object.keys(ACHIEVEMENTS);
  const totalUnlocked = unlocked.length;
  const totalAll = allKeys.length;

  if (loading) return null;

  return (
    <div className="space-y-3">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Award size={16} className="text-champagne/80" />
          <span className="text-sm font-light text-white/80">成就徽章</span>
        </div>
        <span className="text-xs text-gray-500 font-light">
          {totalUnlocked}/{totalAll}
        </span>
      </div>

      {/* 徽章网格 */}
      <div className="grid grid-cols-4 gap-2.5">
        {allKeys.map((key) => {
          const ach = ACHIEVEMENTS[key];
          const isUnlocked = unlocked.includes(key);

          return (
            <motion.div
              key={key}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`relative flex flex-col items-center gap-1 p-2.5 rounded-2xl border transition-all duration-300 cursor-default ${
                isUnlocked
                  ? "bg-champagne/5 border-champagne/25"
                  : "bg-white/3 border-white/5 opacity-50 grayscale"
              }`}
            >
              {/* 徽章图标 */}
              <div className={`text-2xl ${isUnlocked ? "" : "opacity-40"}`}>
                {ach.icon}
              </div>

              {/* 徽章名 */}
              <span className={`text-[10px] font-light leading-tight text-center ${
                isUnlocked ? "text-white/80" : "text-gray-600"
              }`}>
                {ach.title}
              </span>

              {/* 解锁状态 */}
              {isUnlocked ? (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-sakura/90 rounded-full border border-white/20 flex items-center justify-center"
                >
                  <span className="text-[7px]">✓</span>
                </motion.div>
              ) : (
                <motion.div className="absolute top-0 right-0 w-3.5 h-3.5 bg-gray-700/50 rounded-full flex items-center justify-center">
                  <span className="text-[8px] text-gray-500">?</span>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
