"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* 随机流星雨
   每隔 35-70 秒随机划过一颗流星，方向随机
   流星拖着渐隐星尾 + 伴随小星尘 */

const STAR_COLORS = [
  "#FFECB3", // 暖金
  "#FFE0B2", // 蜜色
  "#FFF9C4", // 淡金
  "#E1BEE7", // 浅紫
  "#BBDEFB", // 浅蓝
];

interface Meteor {
  id: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  angle: number;
  color: string;
  size: number;     // 流星头大小
  trailLen: number; // 尾长
  duration: number;
}

let meteorId = 0;

function randomMeteor(): Meteor {
  // 四种方向：左上→右下 / 右上→左下 / 左中→右下 / 上中→左下
  const dirs = [
    { sx: -80, sy: -40, exOff: 900, eyOff: 850 },    // 左上→右下
    { sx: 500, sy: -40, exOff: -500, eyOff: 850 },   // 右上→左下
    { sx: -80, sy: 120, exOff: 900, eyOff: 700 },    // 左中→右下
    { sx: 200, sy: -60, exOff: 300, eyOff: 950 },    // 中上→中下
  ];
  const d = dirs[Math.floor(Math.random() * dirs.length)];
  const ex = d.sx + d.exOff + (Math.random() - 0.5) * 200;
  const ey = d.sy + d.eyOff + (Math.random() - 0.5) * 200;
  const angle = Math.atan2(ey - d.sy, ex - d.sx);

  return {
    id: meteorId++,
    startX: d.sx,
    startY: d.sy,
    endX: ex,
    endY: ey,
    angle,
    color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
    size: 3 + Math.random() * 4,
    trailLen: 120 + Math.random() * 100,
    duration: 0.8 + Math.random() * 0.6,
  };
}

export default function ShootingStarRain() {
  const [meteors, setMeteors] = useState<Meteor[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const spawn = useCallback(() => {
    const m = randomMeteor();
    setMeteors((prev) => [...prev, m].slice(-3));

    // 清除这颗流星
    setTimeout(() => {
      setMeteors((prev) => prev.filter((p) => p.id !== m.id));
    }, (m.duration + 0.5) * 1000);
  }, []);

  // 首次2秒后开始，之后随机间隔
  useEffect(() => {
    const firstDelay = 2000 + Math.random() * 3000;
    const first = setTimeout(() => {
      spawn();
      scheduleNext();
    }, firstDelay);

    function scheduleNext() {
      const delay = 35000 + Math.random() * 35000; // 35-70秒
      timerRef.current = setTimeout(() => {
        spawn();
        scheduleNext();
      }, delay);
    }

    return () => {
      clearTimeout(first);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [spawn]);

  /* 也监听一下：如果用户3分钟无操作，加快流星频率（让静态画面不死板） */
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    const resetIdle = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
    window.addEventListener("mousemove", resetIdle, { passive: true });
    window.addEventListener("touchstart", resetIdle, { passive: true });
    return () => {
      window.removeEventListener("mousemove", resetIdle);
      window.removeEventListener("touchstart", resetIdle);
    };
  }, []);

  const lineLen = (m: Meteor) =>
    Math.sqrt((m.endX - m.startX) ** 2 + (m.endY - m.startY) ** 2);

  return (
    <div className="fixed inset-0 pointer-events-none z-[45] overflow-hidden">
      <AnimatePresence>
        {meteors.map((m) => (
          <React.Fragment key={m.id}>
            {/* 流星主体：一条线从start滑到end */}
            <motion.div
              initial={{ left: m.startX, top: m.startY, opacity: 0 }}
              animate={{
                left: m.endX,
                top: m.endY,
                opacity: [0, 1, 1, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: m.duration,
                ease: "linear",
              }}
              className="absolute"
              style={{
                width: `${lineLen(m)}px`,
                height: `${m.size}px`,
                transformOrigin: "left center",
                transform: `rotate(${m.angle}rad)`,
                background: `linear-gradient(90deg, 
                  transparent 0%, 
                  ${m.color}22 40%, 
                  ${m.color}88 70%, 
                  ${m.color} 100%)`,
                borderRadius: "999px",
                boxShadow: `0 0 ${m.size * 3}px ${m.color}66, 0 0 ${m.size * 6}px ${m.color}33`,
                filter: "blur(0.5px)",
              }}
            />

            {/* 流星头：更亮的圆点 */}
            <motion.div
              initial={{
                left: m.startX - m.size * 2,
                top: m.startY - m.size * 2,
                opacity: 0,
                scale: 0,
              }}
              animate={{
                left: m.endX - m.size * 2,
                top: m.endY - m.size * 2,
                opacity: [0, 1, 1, 0],
                scale: [0, 1.5, 0.8, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: m.duration,
                ease: "linear",
              }}
              className="absolute rounded-full"
              style={{
                width: `${m.size * 4}px`,
                height: `${m.size * 4}px`,
                background: `radial-gradient(circle, ${m.color} 0%, ${m.color}55 40%, transparent 70%)`,
                boxShadow: `0 0 ${m.size * 8}px ${m.color}, 0 0 ${m.size * 16}px ${m.color}44`,
              }}
            />
          </React.Fragment>
        ))}
      </AnimatePresence>
    </div>
  );
}
