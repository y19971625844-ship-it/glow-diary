"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cloud, Sparkles, Star, Heart, Smile, PiggyBank, BookOpen, Moon } from "lucide-react";
import Link from "next/link";

type TimeState = "morning" | "afternoon" | "night";

function AnimatedDays({ days }: { days: number }) {
  const [c, setC] = useState(0);
  useEffect(() => {
    let s: number | null = null;
    const a = (t: number) => {
      if (!s) s = t;
      setC(Math.floor(Math.min((t - s) / 1200, 1) * days));
      if ((t - s) / 1200 < 1) requestAnimationFrame(a);
    };
    requestAnimationFrame(a);
  }, [days]);
  return <span>{c}</span>;
}

export default function HomeRoom() {
  const [timeState, setTimeState] = useState<TimeState>("morning");
  const [greetingText, setGreetingText] = useState("");
  const [weatherTemp] = useState(() => Math.floor(Math.random() * 8 + 18));

  useEffect(() => {
    const h = new Date().getHours();
    if (h >= 6 && h < 12) { setTimeState("morning"); setGreetingText("早安呀，今天也要被阳光偏爱 🌷"); }
    else if (h >= 12 && h < 18) { setTimeState("afternoon"); setGreetingText("下午好，记得给自己泡一杯茶 ☕"); }
    else { setTimeState("night"); setGreetingText("夜深了，今天辛苦啦 🌙"); }
  }, []);

  // 深空梦幻渐变——按时间态调色
  const bgMap: Record<TimeState, string> = {
    morning: "from-[#2A1A4A] via-[#1B1238]",
    afternoon: "from-[#241845] via-[#1B1238]",
    night: "from-[#1A1033] via-[#0F0820]",
  };
  // 月光强调色——柔化
  const accentMap: Record<TimeState, string> = {
    morning: "from-sakura/15 to-champagne/15",
    afternoon: "from-sage/15 to-sakura/10",
    night: "from-softblue/20 to-fogpurple/15",
  };

  const shortcuts = [
    { href: "/diary", icon: Cloud, label: "记录心情", desc: "今天的天空是什么颜色", bg: "bg-fogpurple/15", text: "text-fogpurple" },
    { href: "/garden", icon: Sparkles, label: "照顾植物", desc: "给小芽浇一滴雨露", bg: "bg-sage/15", text: "text-sage" },
    { href: "/wishes", icon: Star, label: "写下愿望", desc: "让星星为你亮起", bg: "bg-champagne/15", text: "text-champagne" },
    { href: "/diary", icon: Heart, label: "闪光瞬间", desc: "收集生活的小确幸", bg: "bg-sakura/15", text: "text-sakura" },
  ];
  const phase2 = [
    { href: "/wallet", icon: PiggyBank, label: "梦想钱包", desc: "把积蓄放进星光里", bg: "bg-champagne/10", text: "text-champagne", isNew: true },
    { href: "/report", icon: BookOpen, label: "月度报告", desc: "翻开《这个月的我》", bg: "bg-sakura/10", text: "text-sakura", isNew: true },
  ];

  return (
    <main className={`min-h-screen pb-32 pt-8 px-5 bg-gradient-to-b ${bgMap[timeState]} transition-all duration-1500 relative`}>
      <div className="relative z-10">
        {/* 顶部问候 */}
        <header className="flex justify-between items-center mb-6">
          <motion.div initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
            <span className="text-xs text-sakura font-light tracking-wider uppercase">陪伴你的第 <AnimatedDays days={36} /> 天</span>
            <h1 className="text-xl font-light text-white mt-1 text-moonlight">{greetingText}</h1>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }}
            className="w-11 h-11 rounded-full bg-sakura/15 border border-sakura/25 flex items-center justify-center shadow-glow cursor-pointer animate-moon-glow"
          >
            {timeState === "night" ? <Moon className="text-moonlight" size={20} /> : <Smile className="text-sakura" size={22} />}
          </motion.div>
        </header>

        {/* 月光花园场景卡 */}
        <motion.section
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} whileHover={{ scale: 1.01 }} transition={{ duration: 0.9 }}
          className={`relative w-full h-[340px] bg-gradient-to-br ${accentMap[timeState]} backdrop-blur-2xl rounded-card border border-white/10 shadow-soft p-6 flex flex-col justify-between overflow-hidden animate-moon-glow`}
        >
          {/* 装饰月光晕 */}
          <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-moonlight/10 blur-3xl animate-breathe" />

          {/* 天气小标签 */}
          <div className="absolute top-4 right-5 flex items-center gap-1.5 px-3 py-1 bg-white/5 backdrop-blur-xl rounded-full text-xs text-gray-400 border border-white/10 z-10">
            <span className="w-2 h-2 rounded-full bg-sage animate-pulse" /> 微风微凉 {weatherTemp}°C
          </div>

          {/* 中心花园场景 */}
          <div className="my-auto flex flex-col items-center justify-center text-center">
            <motion.div
              animate={{ scale: [1, 1.04, 1], rotate: [-1, 1, -1] }}
              transition={{ repeat: Infinity, duration: 6 }}
              className="w-32 h-32 bg-sage/8 rounded-full flex items-center justify-center mb-4 border border-sage/15 shadow-glow-blue relative"
            >
              {/* 月晕光环 */}
              <div className="absolute inset-0 rounded-full border border-moonlight/20 animate-breathe" />
              <motion.span
                animate={{ rotate: [-3, 3, -3] }}
                transition={{ repeat: Infinity, duration: 5 }}
                className="text-5xl"
              >🌱</motion.span>
            </motion.div>
            <h2 className="text-sm font-light text-gray-200">小花园正在安静生长</h2>
            <p className="text-xs text-gray-500 mt-1.5">今天还没有收到底部的雨露哦</p>
          </div>

          {/* 底部状态条 */}
          <div className="flex justify-between items-center pt-3 border-t border-white/8 text-xs text-gray-400">
            <span className="flex items-center gap-1"><Sparkles size={13} className="text-champagne" /> 花园能量：35%</span>
            <span className="text-sakura font-light">我的小世界 🏡</span>
          </div>
        </motion.section>

        {/* 快捷入口 */}
        <section className="mt-7">
          <p className="text-xs font-light text-gray-500 mb-3 ml-1 tracking-wide">今天想把什么留在这里？</p>
          <div className="grid grid-cols-2 gap-3.5">
            {shortcuts.map((it, i) => (
              <motion.div key={it.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.08 }}>
                <Link
                  href={it.href}
                  className="flex items-center gap-3 p-4 bg-white/4 backdrop-blur-xl rounded-card-sm border border-white/8 shadow-card hover:bg-white/8 hover:border-white/15 transition-all duration-500 group block"
                >
                  <motion.div
                    whileHover={{ scale: 1.12, rotate: 4 }}
                    className={`w-11 h-11 rounded-2xl ${it.bg} flex items-center justify-center ${it.text} border border-current/10`}
                  >
                    <it.icon size={20} strokeWidth={1.5} />
                  </motion.div>
                  <div>
                    <h3 className="text-sm font-light text-gray-200">{it.label}</h3>
                    <p className="text-[11px] text-gray-500 mt-0.5">{it.desc}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Phase2 入口 */}
          <div className="grid grid-cols-2 gap-3.5 mt-3.5">
            {phase2.map((it, i) => (
              <motion.div key={it.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.08 }}>
                <Link
                  href={it.href}
                  className="flex items-center gap-3 p-4 bg-white/4 backdrop-blur-xl rounded-card-sm border border-sakura/15 shadow-card hover:bg-white/8 hover:border-sakura/30 transition-all duration-500 group block relative overflow-hidden"
                >
                  {it.isNew && (
                    <motion.span
                      animate={{ scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }}
                      transition={{ repeat: Infinity, duration: 3 }}
                      className="absolute top-2 right-2 text-[9px] bg-sakura/25 text-sakura-light px-1.5 py-0.5 rounded-full font-light tracking-wide"
                    >NEW</motion.span>
                  )}
                  <motion.div
                    whileHover={{ scale: 1.12, rotate: 4 }}
                    className={`w-11 h-11 rounded-2xl ${it.bg} flex items-center justify-center ${it.text} border border-current/10`}
                  >
                    <it.icon size={20} strokeWidth={1.5} />
                  </motion.div>
                  <div>
                    <h3 className="text-sm font-light text-gray-200">{it.label}</h3>
                    <p className="text-[11px] text-gray-500 mt-0.5">{it.desc}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Lumi 星灵悄悄说 */}
        <motion.section
          initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="mt-6 p-4 bg-sakura/4 backdrop-blur-xl rounded-card-sm border border-sakura/15 flex items-start gap-3"
        >
          <motion.div
            animate={{ scale: [1, 1.06, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="w-9 h-9 rounded-full bg-sakura/15 border border-sakura/25 flex items-center justify-center shrink-0 mt-0.5 text-sakura text-xs font-light shadow-glow"
          >光</motion.div>
          <div className="text-xs text-gray-300 leading-relaxed font-light">
            <p className="font-normal text-white mb-1 text-moonlight">小光 Lumi 悄悄说：</p>
            <span className="text-gray-400">"今天窗外的风很温柔，你也是。如果觉得累了，随时可以把心情留在这里。"</span>
          </div>
        </motion.section>
      </div>
    </main>
  );
}
