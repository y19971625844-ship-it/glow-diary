"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { clientStore } from "@/lib/data/client-store";
import { Calendar, Sparkles } from "lucide-react";

/* 每日签到组件
   在首页展示，点击签到获得星光特效 + 花园能量奖励
   显示连续签到天数 */

export default function DailyCheckIn() {
  const [checkedIn, setCheckedIn] = useState(false);
  const [streak, setStreak] = useState(0);
  const [showReward, setShowReward] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const s = clientStore.getStreak();
    setStreak(s);
    setCheckedIn(clientStore.checkInTodayDone());
    setLoading(false);
  }, []);

  const handleCheckIn = () => {
    if (checkedIn) return;
    const result = clientStore.checkIn();
    setCheckedIn(true);
    setStreak(result.streak);
    setShowReward(true);
    setTimeout(() => setShowReward(false), 2500);
  };

  if (loading) return null;

  return (
    <div className="relative">
      <motion.button
        onClick={handleCheckIn}
        whileTap={checkedIn ? {} : { scale: 0.92 }}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-card border transition-all duration-500 ${
          checkedIn
            ? "bg-white/5 border-sakura/15 cursor-default"
            : "glass-border-pink cursor-pointer hover:bg-sakura/10 active:bg-sakura/15"
        }`}
      >
        {/* 签到图标 */}
        <div className={`relative w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
          checkedIn ? "bg-sakura/15" : "bg-sakura/10 animate-moon-glow"
        }`}>
          {checkedIn ? (
            <Sparkles size={18} className="text-sakura-light" />
          ) : (
            <Calendar size={18} className="text-sakura/70" />
          )}
        </div>

        {/* 签到信息 */}
        <div className="flex-1 text-left min-w-0">
          <div className="text-sm font-light text-white/90">
            {checkedIn ? "今日已签到 ✨" : "今日签到"}
          </div>
          <div className="text-xs text-gray-400 mt-0.5">
            {checkedIn
              ? `已连续签到 ${streak} 天`
              : `连续签到 ${streak} 天`}
          </div>
        </div>

        {/* 连续天数徽章 */}
        <div className={`flex-shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-light ${
          streak >= 7
            ? "bg-champagne/15 text-champagne/90 border border-champagne/25"
            : streak >= 3
            ? "bg-fogpurple/15 text-fogpurple/90 border border-fogpurple/25"
            : "bg-white/5 text-gray-400 border border-white/8"
        }`}>
          🔥 {streak}天
        </div>
      </motion.button>

      {/* 签到奖励弹窗 */}
      <AnimatePresence>
        {showReward && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: -20 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="absolute -top-16 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="bg-cream-light/95 backdrop-blur-xl border border-sakura/30 rounded-2xl px-5 py-3 shadow-glow whitespace-nowrap">
              <div className="text-sm font-light text-white flex items-center gap-2">
                <span>🌱</span>
                <span>花园能量 +5</span>
                {streak >= 7 && <span className="text-champagne">🌟 七日星光</span>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
