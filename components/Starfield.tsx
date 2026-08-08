"use client";

import React, { useMemo } from "react";

/**
 * 全局星空背景层
 * ——多层呼吸星光 + 星尘飘浮 + 极光带
 * 所有页面共享一片梦幻夜空
 */
export default function Starfield() {
  // 星光：随机分布的呼吸星点
  const stars = useMemo(() => {
    return Array.from({ length: 40 }, () => ({
      top: Math.random() * 100,
      left: Math.random() * 100,
      size: Math.random() * 2 + 1,
      delay: Math.random() * 4,
      duration: Math.random() * 3 + 2.5,
      color: Math.random() > 0.7 ? "moonlight" : Math.random() > 0.5 ? "champagne" : "sakura",
    }));
  }, []);

  // 星尘：从底部缓慢上升的光点
  const dust = useMemo(() => {
    return Array.from({ length: 12 }, () => ({
      left: Math.random() * 100,
      size: Math.random() * 2 + 1.5,
      delay: Math.random() * 18,
      duration: Math.random() * 8 + 14,
    }));
  }, []);

  const colorMap: Record<string, string> = {
    moonlight: "rgba(245, 240, 255, 0.8)",
    champagne: "rgba(255, 224, 138, 0.7)",
    sakura: "rgba(255, 143, 177, 0.7)",
  };

  return (
    <>
      {/* 星光层 */}
      <div className="starfield-layer">
        {stars.map((s, i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              top: `${s.top}%`,
              left: `${s.left}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              background: colorMap[s.color],
              boxShadow: `0 0 ${s.size * 3}px ${colorMap[s.color]}`,
              animation: `twinkle ${s.duration}s ease-in-out ${s.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* 星尘上升层 */}
      <div className="stardust-layer">
        {dust.map((d, i) => (
          <span
            key={i}
            className="stardust"
            style={{
              left: `${d.left}%`,
              width: `${d.size}px`,
              height: `${d.size}px`,
              animationDelay: `${d.delay}s`,
              animationDuration: `${d.duration}s`,
            }}
          />
        ))}
      </div>

      {/* 极光带装饰 */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="aurora-band" style={{ top: "10%" }} />
        <div className="aurora-band" style={{ top: "55%", animationDelay: "5s", animationDuration: "25s" }} />
      </div>
    </>
  );
}
