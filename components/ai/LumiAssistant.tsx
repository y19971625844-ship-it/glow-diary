"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Loader2 } from "lucide-react";
import { clientStore } from "@/lib/data/client-store";
import { getAIConfig, hasAIConfig } from "@/lib/data/ai-config";

interface Message { sender: "lumi" | "user"; text: string; }

/* Lumi 回复时飘出的星星 */ 
const STAR_SHAPES = ["✨", "⭐", "💫", "🌟", "💖"];
interface LumiSpark { id: number; x: number; y: number; shape: string; size: number; angle: number; }
let sparkId = 0;

export default function LumiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{ sender: "lumi", text: "嗨，我是小光。今天过得怎么样？随时可以把你的心情说给我听哦 🌷" }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sparks, setSparks] = useState<LumiSpark[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);

  /* Lumi 回复完 → 飘星 */
  const spawnSparks = useCallback(() => {
    const count = 2 + Math.floor(Math.random() * 3); // 2-4颗
    const newSparks: LumiSpark[] = [];
    for (let i = 0; i < count; i++) {
      newSparks.push({
        id: sparkId++,
        x: 20 + Math.random() * 60, // 对话框宽度百分比
        y: 30 + Math.random() * 40,
        shape: STAR_SHAPES[Math.floor(Math.random() * STAR_SHAPES.length)],
        size: 12 + Math.random() * 8,
        angle: -Math.PI / 2 + (Math.random() - 0.5) * 1.2, // 向上偏
      });
    }
    setSparks((prev) => [...prev, ...newSparks].slice(-15));
    setTimeout(() => {
      setSparks((prev) => prev.filter((s) => !newSparks.some((ns) => ns.id === s.id)));
    }, 2000);
  }, []);

  /* 检测 loading → false（Lumi刚回复完） */
  const prevLoading = useRef(false);
  useEffect(() => {
    if (prevLoading.current && !loading && isOpen) {
      spawnSparks();
    }
    prevLoading.current = loading;
  }, [loading, isOpen, spawnSparks]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg: Message = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMsg]); setInput(""); setLoading(true);

    // 收集用户上下文
    const moods = clientStore.getMoods();
    const garden = clientStore.getGarden();
    const wishes = clientStore.getWishes();
    const gardenStage = garden.plants?.[0]?.stage ?? 0;
    const plantNames = ["小种子", "嫩芽", "向阳花"];
    const context = {
      recentMoods: moods.slice(0, 5),
      garden: { energyLife: garden.energyLife, plantName: plantNames[gardenStage] || "小种子" },
      activeWishes: wishes.filter((w: any) => w.status === "progress").map((w: any) => w.title),
    };

    // 读取本地AI配置（用户可在Profile设置）
    const aiConfig = hasAIConfig() ? getAIConfig() : null;

    try {
      const res = await fetch("/api/lumi/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMsg], context, aiConfig }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { sender: "lumi", text: data.data?.text || "刚才走神了……☁️" }]);
    } catch {
      setMessages((prev) => [...prev, { sender: "lumi", text: "嗯……我还在这里，再说一次好吗？☁️" }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed bottom-24 right-6 z-50">
      {!isOpen ? (
        <motion.button
          whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
          className="w-12 h-12 bg-sakura/15 backdrop-blur-xl text-sakura rounded-full shadow-glow flex items-center justify-center border border-sakura/25 animate-moon-glow"
        >
          <motion.div
            animate={{ scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ repeat: Infinity, duration: 4 }}
          >
            <Sparkles size={20} strokeWidth={1.5} />
          </motion.div>
        </motion.button>
      ) : (
        <motion.div
          ref={chatRef}
          initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          className="w-80 h-96 bg-cream-light/90 backdrop-blur-2xl rounded-card border border-sakura/20 shadow-glow flex flex-col p-4 relative overflow-visible"
        >
          {/* 飘星特效层 */}
          <AnimatePresence>
            {sparks.map((s) => (
              <motion.span
                key={s.id}
                initial={{ opacity: 1, scale: 0, x: `${s.x}%`, y: `${s.y}%` }}
                animate={{
                  opacity: [1, 1, 0],
                  scale: [0, 1.1, 0.7, 0],
                  x: `${s.x + Math.cos(s.angle) * 30}%`,
                  y: `${s.y + Math.sin(s.angle) * 40 - 20}%`,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5 + Math.random() * 0.5, ease: "easeOut" }}
                className="absolute bottom-0 left-0 select-none pointer-events-none z-10"
                style={{
                  fontSize: `${s.size}px`,
                  textShadow: "0 0 8px rgba(255,143,177,0.5), 0 0 16px rgba(255,224,138,0.3)",
                }}
              >{s.shape}</motion.span>
            ))}
          </AnimatePresence>

          <div className="flex justify-between items-center pb-3 border-b border-white/8">
            <span className="text-xs font-light text-sakura flex items-center gap-1.5">
              <Sparkles size={14} strokeWidth={1.5} /> 星灵 · 小光 Lumi
            </span>
            <button
              onClick={() => setIsOpen(false)}
              className="w-6 h-6 rounded-full bg-white/8 flex items-center justify-center text-gray-400 hover:text-gray-300 hover:bg-white/12 transition-colors"
            >
              <X size={14} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-3 space-y-3 text-xs leading-relaxed scrollbar-thin">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`p-3 rounded-2xl max-w-[85%] font-light ${
                    m.sender === "user"
                      ? "bg-sakura/20 text-white rounded-br-none"
                      : "bg-white/5 text-gray-200 border border-white/8 rounded-bl-none"
                  }`}
                >{m.text}</div>
              </div>
            ))}
            <AnimatePresence>
              {loading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex justify-start">
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/8 rounded-bl-none">
                    <Loader2 size={14} className="animate-spin text-sakura" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          <div className="pt-2 border-t border-white/8 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="和小心愿或心情说说话..."
              disabled={loading}
              className="flex-1 px-3 py-2 bg-white/5 rounded-xl text-xs border border-white/10 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-sakura/40 disabled:opacity-50 font-light"
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="px-3.5 py-2 bg-sakura/20 text-sakura border border-sakura/25 rounded-xl text-xs font-light shadow-glow hover:bg-sakura/30 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
            >发送</button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
