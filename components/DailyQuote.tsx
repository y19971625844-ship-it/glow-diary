"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { QUOTES, clientStore } from "@/lib/data/client-store";
import { RefreshCw, Heart } from "lucide-react";

/* 每日治愈语录
   首页展示，点击刷新随机一句
   可收藏/取消收藏 */

export default function DailyQuote() {
  const [quote, setQuote] = useState("");
  const [liked, setLiked] = useState(false);
  const [animating, setAnimating] = useState(false);

  // 初始化：当日固定语录（基于日期hash选择）
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const storedDate = localStorage.getItem("glow_quote_date");
    const storedQuote = localStorage.getItem("glow_quote_today");

    if (storedDate === today && storedQuote) {
      setQuote(storedQuote);
    } else {
      const idx = Math.floor(Math.random() * QUOTES.length);
      const q = QUOTES[idx];
      setQuote(q);
      localStorage.setItem("glow_quote_date", today);
      localStorage.setItem("glow_quote_today", q);
    }

    // 检查是否已收藏
    const favs = clientStore.getFavoriteQuotes();
    const currentQuote = storedQuote || localStorage.getItem("glow_quote_today") || "";
    if (currentQuote) {
      setLiked(favs.some((f) => f.text === currentQuote));
    }
  }, []);

  useEffect(() => {
    if (quote) {
      const favs = clientStore.getFavoriteQuotes();
      setLiked(favs.some((f) => f.text === quote));
    }
  }, [quote]);

  const handleRefresh = () => {
    setAnimating(true);
    setTimeout(() => {
      const idx = Math.floor(Math.random() * QUOTES.length);
      const newQ = QUOTES[idx];
      setQuote(newQ);
      localStorage.setItem("glow_quote_today", newQ);
      setAnimating(false);
    }, 400);
  };

  const handleToggleLike = () => {
    if (liked) {
      clientStore.removeFavoriteQuote(quote);
      setLiked(false);
    } else {
      clientStore.addFavoriteQuote(quote);
      setLiked(true);
    }
  };

  if (!quote) return null;

  return (
    <div className="relative">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={animating ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass-card px-4 py-3.5 text-center"
      >
        {/* 引号装饰 */}
        <div className="text-sakura/40 text-lg leading-none mb-1 font-serif">"</div>

        {/* 语录文字 */}
        <p className="text-sm text-white/80 font-light leading-relaxed px-2">
          {quote}
        </p>

        {/* 底部操作 */}
        <div className="flex items-center justify-center gap-3 mt-2.5">
          <button
            onClick={handleToggleLike}
            className={`p-1.5 rounded-full transition-all duration-300 ${
              liked
                ? "text-sakura bg-sakura/10"
                : "text-gray-500 hover:text-sakura/70 hover:bg-white/5"
            }`}
            aria-label={liked ? "取消收藏" : "收藏"}
          >
            <Heart size={15} fill={liked ? "currentColor" : "none"} />
          </button>

          <button
            onClick={handleRefresh}
            className="p-1.5 rounded-full text-gray-500 hover:text-white/70 hover:bg-white/5 transition-all duration-300"
            aria-label="换一句"
          >
            <RefreshCw size={15} className={animating ? "animate-spin" : ""} />
          </button>

          {/* 源提示 */}
          <span className="text-[10px] text-gray-600 font-light">
            每日一句 · 治愈
          </span>
        </div>
      </motion.div>
    </div>
  );
}
