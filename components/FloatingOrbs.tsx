"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";

/* 漂浮柔光球
   5-8 个半透明光球在背景中缓慢漂移
   有呼吸闪烁、靠近鼠标/触控时微微排斥
   营造梦幻氛围 */

interface Orb {
  id: number;
  color: string;
  glow: string;
  size: number;        // px
  x: number;           // 0-100 %
  y: number;
  vx: number;          // 速度 %/s
  vy: number;
  phase: number;       // 呼吸相位 (s)
  opacity: number;
}

const ORB_PALETTES = [
  { color: "rgba(255, 143, 177, 0.25)", glow: "rgba(255, 143, 177, 0.12)" },  // 月光粉
  { color: "rgba(212, 165, 255, 0.22)", glow: "rgba(212, 165, 255, 0.10)" },  // 薰衣草
  { color: "rgba(143, 181, 255, 0.20)", glow: "rgba(143, 181, 255, 0.09)" },  // 极光蓝
  { color: "rgba(255, 224, 138, 0.22)", glow: "rgba(255, 224, 138, 0.10)" },  // 星辰金
  { color: "rgba(245, 240, 255, 0.20)", glow: "rgba(245, 240, 255, 0.09)" },  // 月白
  { color: "rgba(167, 215, 197, 0.22)", glow: "rgba(167, 215, 197, 0.10)" },  // 薄荷绿
];

const ORB_COUNT = 7;

function createOrb(id: number): Orb {
  const palette = ORB_PALETTES[Math.floor(Math.random() * ORB_PALETTES.length)];
  return {
    id,
    color: palette.color,
    glow: palette.glow,
    size: 60 + Math.random() * 120,
    x: Math.random() * 100,
    y: Math.random() * 100,
    vx: (Math.random() - 0.5) * 2.5,
    vy: (Math.random() - 0.5) * 2.5,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.35 + Math.random() * 0.35,
  };
}

export default function FloatingOrbs() {
  const [orbs, setOrbs] = useState<Orb[]>(() =>
    Array.from({ length: ORB_COUNT }, (_, i) => createOrb(i))
  );
  const mouseRef = useRef({ x: -999, y: -999 });
  const animFrameRef = useRef<number>(0);
  const lastTimeRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  /* 监听鼠标/触控位置 */
  const handleMove = useCallback((e: MouseEvent | TouchEvent) => {
    const cx = "touches" in e ? e.touches[0]?.clientX : e.clientX;
    const cy = "touches" in e ? e.touches[0]?.clientY : e.clientY;
    if (cx !== undefined && cy !== undefined) {
      mouseRef.current = { x: cx, y: cy };
    }
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("touchmove", handleMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("touchmove", handleMove);
    };
  }, [handleMove]);

  /* 动画循环：更新光球位置 */
  useEffect(() => {
    function tick(now: number) {
      const dt = lastTimeRef.current ? Math.min((now - lastTimeRef.current) / 1000, 0.1) : 0.016;
      lastTimeRef.current = now;

      const { x: mx, y: my } = mouseRef.current;
      const viewW = window.innerWidth || 375;
      const viewH = window.innerHeight || 812;

      setOrbs((prev) =>
        prev.map((orb) => {
          let { x, y, vx, vy } = orb;

          // 鼠标排斥/吸引（距离<200px时排斥）
          if (mx > -999) {
            const ox = (x / 100) * viewW;
            const oy = (y / 100) * viewH;
            const dx = ox - mx;
            const dy = oy - my;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 250 && dist > 1) {
              const force = (1 - dist / 250) * 60; // 排斥力度
              vx += (dx / dist) * force * dt * 3;
              vy += (dy / dist) * force * dt * 3;
            }
          }

          // 速度衰减
          vx *= 0.999;
          vy *= 0.999;

          // 更新位置
          x += vx * dt;
          y += vy * dt;

          // 边界反弹 + 随机微调
          if (x < -10) { x = -10; vx *= -1; vx += (Math.random() - 0.5) * 1.5; }
          if (x > 110) { x = 110; vx *= -1; vx -= (Math.random() - 0.5) * 1.5; }
          if (y < -10) { y = -10; vy *= -1; vy += (Math.random() - 0.5) * 1.5; }
          if (y > 110) { y = 110; vy *= -1; vy -= (Math.random() - 0.5) * 1.5; }

          // 速度上限
          const speed = Math.sqrt(vx * vx + vy * vy);
          if (speed > 6) {
            vx = (vx / speed) * 6;
            vy = (vy / speed) * 6;
          }

          return { ...orb, x, y, vx, vy };
        })
      );

      animFrameRef.current = requestAnimationFrame(tick);
    }

    animFrameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, []);

  /* 呼吸闪烁 CSS */
  const [time, setTime] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTime((t) => t + 1), 50);
    return () => clearInterval(timer);
  }, []);

  return (
    <div ref={containerRef} className="fixed inset-0 pointer-events-none z-[4] overflow-hidden">
      {orbs.map((orb) => {
        const breathe = 0.65 + 0.35 * Math.sin(time * 0.03 + orb.phase);
        return (
          <div
            key={orb.id}
            className="absolute"
            style={{
              left: `${orb.x}%`,
              top: `${orb.y}%`,
              width: `${orb.size}px`,
              height: `${orb.size}px`,
              transform: "translate(-50%, -50%)",
              opacity: orb.opacity * breathe,
              transition: "opacity 2s ease",
            }}
          >
            {/* 光球主体 */}
            <div
              className="w-full h-full rounded-full"
              style={{
                background: `radial-gradient(circle at 40% 35%, 
                  ${orb.color} 0%, 
                  ${orb.glow} 50%, 
                  transparent 70%)`,
                filter: "blur(8px)",
              }}
            />
            {/* 内核亮点 */}
            <div
              className="absolute rounded-full"
              style={{
                width: `${orb.size * 0.18}px`,
                height: `${orb.size * 0.18}px`,
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
                background: `radial-gradient(circle, ${orb.color} 0%, transparent 100%)`,
                filter: "blur(2px)",
                opacity: breathe * 1.2,
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
