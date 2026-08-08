"use client";

import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, X, Sparkles } from "lucide-react";
import { toPng } from "html-to-image";

interface ShareCardProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  fileName?: string;
}

export default function ShareCard({ open, onClose, children, fileName = "微光日记分享" }: ShareCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const handleExport = async () => {
    if (!cardRef.current || exporting) return;
    setExporting(true);
    setError("");

    try {
      await new Promise((r) => setTimeout(r, 200));
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#FFF8F2",
      });
      const link = document.createElement("a");
      link.download = `${fileName}.png`;
      link.href = dataUrl;
      link.click();
    } catch (e) {
      setError("保存失败，请重试");
    } finally {
      setExporting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4"
          onClick={onClose}
        >
          {/* 卡片预览 */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.5, opacity: 0, y: 40 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative"
            style={{ width: 320, maxHeight: "85vh" }}
          >
            {/* 实际导出卡片 */}
            <div
              ref={cardRef}
              className="w-full rounded-3xl overflow-hidden shadow-2xl border border-cream-dark/30"
              style={{ aspectRatio: "9/16", maxHeight: "70vh", background: "#FFF8F2" }}
            >
              {children}
            </div>
          </motion.div>

          {/* 操作按钮 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.15 }}
            className="flex gap-3 mt-4 z-10"
          >
            <button
              onClick={onClose}
              className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center hover:bg-white/30 transition-colors border border-white/20"
            >
              <X size={20} />
            </button>
            <button
              onClick={handleExport}
              disabled={exporting}
              className="px-6 h-12 rounded-full bg-white text-gray-800 flex items-center gap-2 text-sm font-medium shadow-lg hover:shadow-xl transition-all disabled:opacity-60"
            >
              <Download size={18} className="text-sakura-dark" />
              {exporting ? "保存中..." : "保存到相册"}
            </button>
          </motion.div>

          {error && (
            <p className="text-xs text-red-300 mt-2">{error}</p>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ====== 日记分享卡片内容 ======
export function DiaryShareContent({
  mood,
  content,
  date,
}: {
  mood: string;
  content: string;
  date: string;
}) {
  const moodEmoji =
    mood === "happy" ? "🌻" : mood === "calm" ? "☁️" : mood === "tired" ? "🌧️" : "✨";
  const moodLabel =
    mood === "happy" ? "开心" : mood === "calm" ? "平静" : mood === "tired" ? "疲惫" : "闪光";

  return (
    <div className="h-full flex flex-col p-8" style={{ background: "#FFF8F2" }}>
      {/* 顶部品牌 */}
      <div className="flex items-center gap-2 mb-8">
        <div className="w-8 h-8 rounded-full bg-sakura/30 flex items-center justify-center text-sm">
          🌸
        </div>
        <span className="text-xs font-medium text-gray-500 tracking-wider">微光日记</span>
      </div>

      {/* 心情图标 */}
      <div className="text-center mb-6">
        <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-sakura/20 to-champagne/20 flex items-center justify-center text-4xl border border-sakura/20 shadow-inner">
          {moodEmoji}
        </div>
        <p className="text-xs text-gray-400 mt-2 font-medium tracking-wider uppercase">
          {moodLabel}时刻
        </p>
      </div>

      {/* 日记内容 */}
      <div className="flex-1 flex items-center">
        <p className="text-sm text-gray-700 leading-relaxed text-center px-4 font-serif">
          {content}
        </p>
      </div>

      {/* 底部 */}
      <div className="text-center space-y-3 pt-6 border-t border-cream-dark/20">
        <p className="text-[10px] text-gray-400 tracking-wider">每天照顾自己一点点</p>
        <p className="text-[11px] text-gray-500">{date}</p>
        <div className="flex items-center justify-center gap-1">
          <Sparkles size={10} className="text-sakura-dark" />
          <span className="text-[10px] text-sakura-dark font-medium">微光日记 · 女生治愈成长空间</span>
        </div>
      </div>
    </div>
  );
}

// ====== 月度报告分享卡片内容 ======
export function ReportShareContent({
  month,
  recordDays,
  moodSummary,
  gardenGrowth,
}: {
  month: string;
  recordDays: number;
  moodSummary: string;
  gardenGrowth: string;
}) {
  return (
    <div className="h-full flex flex-col p-8" style={{ background: "#FFF8F2" }}>
      {/* 顶部品牌 */}
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 rounded-full bg-sakura/30 flex items-center justify-center text-sm">
          🌸
        </div>
        <span className="text-xs font-medium text-gray-500 tracking-wider">微光日记</span>
      </div>

      {/* 标题 */}
      <div className="text-center mb-8">
        <h2 className="text-xl font-serif font-semibold text-gray-800">《这个月的我》</h2>
        <p className="text-xs text-gray-400 mt-1 tracking-widest">{month}</p>
      </div>

      {/* 数据 */}
      <div className="flex-1 space-y-5">
        <div className="text-center p-4 bg-sakura/5 rounded-2xl border border-sakura/10">
          <p className="text-3xl font-semibold text-sakura-dark">{recordDays}</p>
          <p className="text-[11px] text-gray-500 mt-1">这个月记录的日子</p>
        </div>
        <div className="text-center p-4 bg-fogpurple/5 rounded-2xl border border-fogpurple/10">
          <p className="text-sm text-gray-700">{moodSummary}</p>
        </div>
        <div className="text-center p-4 bg-sage/5 rounded-2xl border border-sage/10">
          <p className="text-sm text-gray-700">{gardenGrowth}</p>
        </div>
      </div>

      {/* 底部 */}
      <div className="text-center space-y-3 pt-6 border-t border-cream-dark/20">
        <p className="text-[10px] text-gray-400 tracking-wider">记录自己，是给未来最好的礼物</p>
        <div className="flex items-center justify-center gap-1">
          <Sparkles size={10} className="text-sakura-dark" />
          <span className="text-[10px] text-sakura-dark font-medium">微光日记 · 女生治愈成长空间</span>
        </div>
      </div>
    </div>
  );
}
