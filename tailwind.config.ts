import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // 深空梦幻底——比死黑暖，紫蓝调
        cream: {
          DEFAULT: "#1B1238",  // 深紫蓝主背景（梦幻星空底）
          light: "#2A1A4A",   // 深紫（用于卡片层）
          dark: "#0F0820",    // 最深紫黑（外层夜空）
        },
        // 月光粉——主强调色，从霓虹粉柔化为月光粉
        sakura: {
          DEFAULT: "#FF8FB1", // 月光粉
          light: "#FFB5C7",   // 樱白粉
          dark: "#E870A0",    // 暮色粉
        },
        // 青绿——植物/希望
        sage: {
          DEFAULT: "#7DD3B0",
          light: "#A8E5C8",
        },
        // 星辰金——星星/愿望，暖金调
        champagne: {
          DEFAULT: "#FBBF24",
          light: "#FFE08A",   // 暖金光
          dark: "#F59E0B",
        },
        // 薰衣草紫——日记/情绪，从电紫柔化为薰衣草
        fogpurple: {
          DEFAULT: "#D4A5FF", // 薰衣草紫
          light: "#E8D5FF",   // 雾紫
        },
        // 极光蓝——夜晚/星空，柔化
        softblue: {
          DEFAULT: "#8FB5FF",
          light: "#C5D9FF",
          dark: "#6B95E8",
        },
        // 月白——新增，用于星光/月光发光
        moonlight: {
          DEFAULT: "#F5F0FF",
          dim: "#C5BFE0",
        },
      },
      borderRadius: {
        card: "32px",      // 圆角加大，更柔
        "card-sm": "24px",
      },
      boxShadow: {
        // 月光柔影——替换霓虹硬光
        soft: "0 8px 40px rgba(255, 143, 177, 0.12), 0 0 0 1px rgba(255, 143, 177, 0.08)",
        card: "0 4px 32px rgba(15, 8, 32, 0.4)",
        // 月晕发光——柔和大半径
        glow: "0 0 30px rgba(255, 143, 177, 0.2), 0 0 60px rgba(255, 143, 177, 0.08)",
        "glow-purple": "0 0 30px rgba(212, 165, 255, 0.2), 0 0 60px rgba(212, 165, 255, 0.08)",
        "glow-gold": "0 0 30px rgba(255, 224, 138, 0.2), 0 0 60px rgba(255, 224, 138, 0.08)",
        "glow-blue": "0 0 30px rgba(143, 181, 255, 0.2), 0 0 60px rgba(143, 181, 255, 0.08)",
        // 月光大光晕
        "moonhalo": "0 0 60px rgba(245, 240, 255, 0.15), 0 0 120px rgba(255, 143, 177, 0.06)",
      },
    },
  },
  plugins: [],
};
export default config;
