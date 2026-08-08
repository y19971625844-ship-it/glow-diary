"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { clientStore, MoodRecord } from "@/lib/data/client-store";
import { Calendar } from "lucide-react";

/* 心情日历热力图
   类似GitHub贡献图，展示近12周的心情方格
   happy=粉 calm=蓝 tired=灰 inspired=金 */

const MOOD_COLORS: Record<string, string> = {
  happy: "bg-sakura/80",
  calm: "bg-blue-400/60",
  tired: "bg-gray-500/50",
  inspired: "bg-champagne/70",
};

const MOOD_LABELS: Record<string, string> = {
  happy: "开心",
  calm: "平静",
  tired: "疲惫",
  inspired: "灵感",
};

export default function MoodCalendar() {
  const [weeks, setWeeks] = useState<(string | null)[][]>([]);
  const [moodMap, setMoodMap] = useState<Record<string, string>>({});
  const [allMoods, setAllMoods] = useState<MoodRecord[]>([]);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  useEffect(() => {
    const moods = clientStore.getMoods();
    setAllMoods(moods);

    // 构建日期→心情映射
    const map: Record<string, string> = {};
    moods.forEach((m) => {
      const day = m.createdTime.slice(0, 10);
      // 同一天取最新的心情
      if (!map[day] || m.createdTime > map[day]) {
        map[day] = m.moodType;
      }
    });
    setMoodMap(map);

    // 生成近12周的方格（7天×12周 = 84天）
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 83); // 84天前

    const grid: (string | null)[][] = [];
    const current = new Date(startDate);

    for (let week = 0; week < 12; week++) {
      const col: (string | null)[] = [];
      for (let day = 0; day < 7; day++) {
        if (current > today) {
          col.push(null); // 未来日期
        } else {
          col.push(current.toISOString().slice(0, 10));
        }
        current.setDate(current.getDate() + 1);
      }
      grid.push(col);
    }

    setWeeks(grid);
  }, []);

  // 选中某天展示日记内容
  const selectedMood = selectedDay ? allMoods.find((m) => m.createdTime.startsWith(selectedDay)) : null;

  return (
    <div className="space-y-3">
      {/* 标题 */}
      <div className="flex items-center gap-2">
        <Calendar size={16} className="text-white/60" />
        <span className="text-sm font-light text-white/80">心情日历</span>
      </div>

      {/* 日历网格 */}
      <div className="glass-card p-3 overflow-x-auto">
        <div className="flex gap-0.5 min-w-max">
          {weeks.map((col, wi) => (
            <div key={wi} className="flex flex-col gap-0.5">
              {col.map((date, di) => {
                if (!date) {
                  return <div key={di} className="w-3.5 h-3.5 rounded-sm" />;
                }

                const mood = moodMap[date];
                const isSelected = date === selectedDay;

                return (
                  <motion.button
                    key={di}
                    whileTap={{ scale: 0.85 }}
                    onClick={() => setSelectedDay(isSelected ? null : date)}
                    className={`w-3.5 h-3.5 rounded-sm transition-all duration-200 ${
                      mood
                        ? MOOD_COLORS[mood] + " cursor-pointer hover:ring-1 hover:ring-white/30"
                        : "bg-white/5 cursor-pointer hover:bg-white/10"
                    } ${isSelected ? "ring-1 ring-white/60 scale-110" : ""}`}
                    title={date + (mood ? ` ${MOOD_LABELS[mood]}` : "")}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* 图例 */}
        <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-500 font-light">
          <span>少</span>
          <div className="flex gap-0.5">
            <div className="w-3 h-3 rounded-sm bg-white/5" />
            <div className="w-3 h-3 rounded-sm bg-sakura/30" />
            <div className="w-3 h-3 rounded-sm bg-sakura/60" />
            <div className="w-3 h-3 rounded-sm bg-sakura/90" />
          </div>
          <span>多</span>
        </div>

        {/* 选中日期详情 */}
        {selectedMood && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mt-2 pt-2 border-t border-white/5"
          >
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 font-light">
                {selectedDay}
              </span>
              <span className="text-xs px-1.5 py-0.5 rounded-full bg-sakura/10 text-sakura/80 font-light">
                {MOOD_LABELS[selectedMood.moodType]}
              </span>
            </div>
            {selectedMood.content && (
              <p className="text-xs text-white/60 font-light mt-1 line-clamp-2">
                {selectedMood.content}
              </p>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
