"use client";

import React, { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* 点击星光粒子——全局治愈特效
   点击任意位置冒出4-6个随机形状粒子，向上飘浮散开淡出
   偶尔出现彩蛋大花瓣 */

const SHAPES = ["✨", "🌟", "💫", "🌸", "💖", "🌙", "⭐"];
const RARE_SHAPES = ["🌸", "🌈", "🎈"]; // 彩蛋：偶现大花瓣/彩虹/气球

const COLORS = [
  { color: "rgba(255, 143, 177, 0.95)", glow: "rgba(255, 143, 177, 0.6)" },  // 月光粉
  { color: "rgba(255, 224, 138, 0.95)", glow: "rgba(255, 224, 138, 0.6)" },  // 星辰金
  { color: "rgba(212, 165, 255, 0.95)", glow: "rgba(212, 165, 255, 0.6)" },  // 薰衣草紫
  { color: "rgba(245, 240, 255, 0.95)", glow: "rgba(245, 240, 255, 0.6)" },  // 月白
  { color: "rgba(143, 181, 255, 0.95)", glow: "rgba(143, 181, 255, 0.6)" },  // 极光蓝
];

interface Particle {
  id: number;
  x: number;
  y: number;
  shape: string;
  colorIdx: number;
  angle: number;     // 散开角度
  distance: number;  // 散开距离
  rotate: number;    // 旋转
  size: number;      // 字号
  duration: number;  // 生命周期
  isRare: boolean;
}

let particleId = 0;

export default function ClickSparkle() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const lastClickTime = useRef(0);

  const handleClick = useCallback((e: MouseEvent) => {
    // 节流：80ms内不重复触发，防止快速连点堆积
    const now = Date.now();
    if (now - lastClickTime.current < 80) return;
    lastClickTime.current = now;

    const count = 4 + Math.floor(Math.random() * 3); // 4-6个粒子
    const hasRare = Math.random() < 0.12; // 12%概率出现彩蛋

    const newParticles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      newParticles.push({
        id: particleId++,
        x: e.clientX,
        y: e.clientY,
        shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
        colorIdx: Math.floor(Math.random() * COLORS.length),
        angle: (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6,
        distance: 40 + Math.random() * 50,
        rotate: (Math.random() - 0.5) * 120,
        size: 14 + Math.random() * 10,
        duration: 1.2 + Math.random() * 0.8,
        isRare: false,
      });
    }

    // 彩蛋粒子
    if (hasRare) {
      newParticles.push({
        id: particleId++,
        x: e.clientX,
        y: e.clientY,
        shape: RARE_SHAPES[Math.floor(Math.random() * RARE_SHAPES.length)],
        colorIdx: Math.floor(Math.random() * COLORS.length),
        angle: -Math.PI / 2 + (Math.random() - 0.5) * 0.4, // 向上偏
        distance: 20 + Math.random() * 30,
        rotate: (Math.random() - 0.5) * 60,
        size: 26 + Math.random() * 8, // 更大
        duration: 1.8 + Math.random() * 0.6,
        isRare: true,
      });
    }

    setParticles((prev) => [...prev, ...newParticles].slice(-30)); // 上限30防堆积

    // 2秒后清除已完成的粒子
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !newParticles.some((np) => np.id === p.id)));
    }, 2200);
  }, []);

  React.useEffect(() => {
    document.addEventListener("click", handleClick, { passive: true });
    return () => document.removeEventListener("click", handleClick);
  }, [handleClick]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[60] overflow-hidden">
      <AnimatePresence>
        {particles.map((p) => {
          const c = COLORS[p.colorIdx];
          // 散开终点坐标
          const endX = p.x + Math.cos(p.angle) * p.distance;
          const endY = p.y + Math.sin(p.angle) * p.distance - (p.isRare ? 40 : 20); // 整体上飘

          return (
            <motion.span
              key={p.id}
              initial={{ opacity: 0, scale: 0, x: p.x, y: p.y, rotate: 0 }}
              animate={{
                opacity: [0, 1, 1, 0],
                scale: [0, p.isRare ? 1.2 : 1, p.isRare ? 1.3 : 0.9, 0],
                x: [p.x, endX, endX],
                y: [p.y, endY, endY - 30],
                rotate: [0, p.rotate, p.rotate * 1.3],
              }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ duration: p.duration, ease: "easeOut" }}
              className="absolute select-none"
              style={{
                fontSize: `${p.size}px`,
                color: c.color,
                textShadow: `0 0 ${p.isRare ? 16 : 8}px ${c.glow}, 0 0 ${p.isRare ? 32 : 16}px ${c.glow}`,
                willChange: "transform, opacity",
              }}
            >
              {p.shape}
            </motion.span>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
