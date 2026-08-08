"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useUser } from "@/lib/context/UserContext";
import { useRouter } from "next/navigation";
import { clientStore } from "@/lib/data/client-store";
import { LogOut, User, Sparkles, BookOpen, Star, ShieldCheck, CalendarDays, Cpu, CheckCircle2, AlertCircle } from "lucide-react";
import AchievementBadges from "@/components/AchievementBadges";
import MoodCalendar from "@/components/MoodCalendar";
import { getAIConfig, saveAIConfig, hasAIConfig, AI_PROVIDERS } from "@/lib/data/ai-config";

export default function ProfilePage() {
  const { user, logout } = useUser();
  const router = useRouter();
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showAISettings, setShowAISettings] = useState(false);
  const [aiConnected, setAiConnected] = useState(false);
  const [aiConfigForm, setAiConfigForm] = useState(getAIConfig());
  const [selectedProvider, setSelectedProvider] = useState("custom");
  const [moodCount, setMoodCount] = useState(0);
  const [gardenLevel, setGardenLevel] = useState(0);
  const [wishCount, setWishCount] = useState(0);
  const displayName = user?.nickname || "小太阳的日记本";

  useEffect(() => {
    const moods = clientStore.getMoods();
    setMoodCount(moods.length);
    const garden = clientStore.getGarden();
    setGardenLevel(garden.energyLife >= 70 ? 3 : garden.energyLife >= 30 ? 2 : 1);
    const wishes = clientStore.getWishes();
    setWishCount(wishes.length);
    setAiConnected(hasAIConfig());
  }, []);

  const stats = [
    { icon: BookOpen, val: String(moodCount), label: "记录云朵", color: "text-fogpurple" },
    { icon: Sparkles, val: `Lv.${gardenLevel}`, label: "花园等级", color: "text-sage" },
    { icon: Star, val: String(wishCount), label: "点亮愿望", color: "text-champagne" },
  ];

  return (
    <main className="min-h-screen pb-32 pt-8 px-5 bg-gradient-to-b from-[#2A1A4A] via-[#1B1238]">
      <motion.header initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
        <div>
          <span className="text-xs text-sakura font-light tracking-wider uppercase">个人成长档案</span>
          <h1 className="text-xl font-light text-white mt-0.5">我的微光收藏馆</h1>
        </div>
        <div className="w-10 h-10 rounded-full bg-sakura/10 border border-sakura/30 flex items-center justify-center shadow-glow">
          <User className="text-sakura" size={20} />
        </div>
      </motion.header>

      {/* 用户卡片 */}
      <motion.section initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="w-full glass-card p-6 mb-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-sakura/20 to-champagne/20 border-2 border-white/10 shadow-glow flex items-center justify-center text-2xl shrink-0">🌸</div>
        <div>
          <h2 className="text-base font-light text-white">{displayName}</h2>
          <p className="text-xs text-gray-400 mt-0.5">欢迎回到你的专属空间 🌙</p>
          <div className="flex gap-2 mt-2">
            <span className="text-[10px] bg-sakura/10 text-sakura px-2.5 py-0.5 rounded-full font-light border border-sakura/20">生活收藏家 ✨</span>
            <span className="text-[10px] bg-sage/10 text-sage px-2.5 py-0.5 rounded-full font-light border border-sage/20">微光会员 🌙</span>
          </div>
        </div>
      </motion.section>

      {/* 数据统计 */}
      <section className="grid grid-cols-3 gap-3 mb-6">
        {stats.map((item) => (
          <div key={item.label} className="p-4 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-card text-center">
            <item.icon size={18} className={`mx-auto ${item.color} mb-1`} />
            <span className="block text-lg font-light text-white">{item.val}</span>
            <span className="text-[11px] text-gray-500">{item.label}</span>
          </div>
        ))}
      </section>

      {/* 成就徽章 */}
      <section className="mb-6">
        <AchievementBadges />
      </section>

      {/* 心情日历 */}
      <section className="mb-6">
        <MoodCalendar />
      </section>

      {/* 月度报告入口 */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-6">
        <Link href="/report" className="block p-4 bg-gradient-to-r from-sakura/5 to-champagne/5 rounded-2xl border border-sakura/20 shadow-card hover:shadow-soft transition-all backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sakura/10 flex items-center justify-center text-sakura border border-sakura/20">
              <CalendarDays size={20} />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-light text-white">月度成长报告</h3>
              <p className="text-[11px] text-gray-500">翻开《这个月的我》，看看留下了什么</p>
            </div>
            <motion.span whileHover={{ x: 3 }} className="text-gray-500 text-lg">→</motion.span>
          </div>
        </Link>
      </motion.div>

      {/* AI 星灵设置 */}
      <section className="mb-6">
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-card overflow-hidden">
          <button
            onClick={() => {
              setShowAISettings(!showAISettings);
              if (!showAISettings) { setAiConfigForm(getAIConfig()); setAiConnected(hasAIConfig()); }
            }}
            className="w-full p-4 flex items-center justify-between text-xs text-gray-300 hover:bg-white/5 transition-all"
          >
            <span className="flex items-center gap-2">
              <Cpu size={16} className="text-lavender" />
              AI 星灵配置 · 小光 Lumi
            </span>
            <span className="flex items-center gap-2">
              {aiConnected ? (
                <span className="flex items-center gap-1 text-sage text-[10px]"><CheckCircle2 size={12} /> 已连接</span>
              ) : (
                <span className="flex items-center gap-1 text-gray-500 text-[10px]"><AlertCircle size={12} /> 未配置</span>
              )}
              <span className="text-gray-500">{showAISettings ? "▾" : "▸"}</span>
            </span>
          </button>

          <AnimatePresence>
            {showAISettings && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 space-y-4 border-t border-white/5">
                  {/* 说明 */}
                  <div className="pt-4">
                    <p className="text-[11px] text-gray-400 font-light leading-relaxed">
                      配置 AI 接口后，星灵小光就能真正理解你的心情并温柔回应。
                      <br />
                      <span className="text-lavender/70">推荐 DeepSeek</span>——国内直连，注册即用，¥1/百万token≈几毛钱/月。
                    </p>
                  </div>

                  {/* 提供商快捷选择 */}
                  <div>
                    <p className="text-[11px] text-gray-500 mb-2">选择提供商</p>
                    <div className="grid grid-cols-2 gap-2">
                      {AI_PROVIDERS.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => {
                            setSelectedProvider(p.id);
                            setAiConfigForm(f => ({
                              ...f,
                              apiBase: p.base || f.apiBase,
                              model: p.model || f.model,
                            }));
                          }}
                          className={`p-2.5 rounded-xl text-left transition-all text-[11px] ${
                            selectedProvider === p.id
                              ? "bg-lavender/15 border border-lavender/30"
                              : "bg-white/5 border border-white/5 hover:border-lavender/20"
                          }`}
                        >
                          <p className="text-white/80 font-light">{p.name}</p>
                          <p className="text-[10px] text-gray-500 mt-0.5">{p.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* API Key */}
                  <div>
                    <label className="text-[11px] text-gray-500 block mb-1.5">API Key</label>
                    <input
                      type="password"
                      value={aiConfigForm.apiKey}
                      onChange={(e) => setAiConfigForm(f => ({ ...f, apiKey: e.target.value }))}
                      placeholder="sk-xxxxxxxxxxxxxxxx"
                      className="w-full px-3 py-2 bg-white/5 rounded-xl text-xs border border-white/10 text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-lavender/40 font-mono"
                    />
                    {selectedProvider !== "custom" && (
                      <p className="text-[10px] text-gray-600 mt-1">
                        去 <a href={`https://${AI_PROVIDERS.find(p=>p.id===selectedProvider)?.signup}`} target="_blank" className="text-lavender/60 underline">{
                          AI_PROVIDERS.find(p => p.id === selectedProvider)?.signup
                        }</a> 注册获取 Key
                      </p>
                    )}
                  </div>

                  {/* 模型 & 地址（自定义模式） */}
                  {selectedProvider === "custom" && (
                    <>
                      <div>
                        <label className="text-[11px] text-gray-500 block mb-1.5">API 地址</label>
                        <input
                          type="text"
                          value={aiConfigForm.apiBase}
                          onChange={(e) => setAiConfigForm(f => ({ ...f, apiBase: e.target.value }))}
                          placeholder="https://api.openai.com/v1"
                          className="w-full px-3 py-2 bg-white/5 rounded-xl text-xs border border-white/10 text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-lavender/40 font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-gray-500 block mb-1.5">模型名称</label>
                        <input
                          type="text"
                          value={aiConfigForm.model}
                          onChange={(e) => setAiConfigForm(f => ({ ...f, model: e.target.value }))}
                          placeholder="gpt-4o-mini"
                          className="w-full px-3 py-2 bg-white/5 rounded-xl text-xs border border-white/10 text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-lavender/40 font-mono"
                        />
                      </div>
                    </>
                  )}

                  {/* 保存按钮 */}
                  <button
                    onClick={() => {
                      saveAIConfig(aiConfigForm);
                      setAiConnected(!!aiConfigForm.apiKey);
                      setShowAISettings(false);
                    }}
                    disabled={!aiConfigForm.apiKey}
                    className="w-full py-2.5 rounded-full text-sm font-light bg-lavender/20 text-lavender border border-lavender/30 hover:bg-lavender/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    💫 保存配置
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* 空间选项 */}
      <section className="space-y-2">
        <p className="text-xs font-light text-gray-500 mb-2 ml-1 tracking-wide">空间选项</p>
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-card overflow-hidden">
          {/* 修复：点开显示数据隐私说明 */}
          <button
            onClick={() => setShowPrivacy(true)}
            className="w-full p-4 flex items-center justify-between text-xs text-gray-300 hover:bg-white/5 transition-all border-b border-white/10"
          >
            <span className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-sage" />
              数据安全与私密保护
            </span>
            <span className="text-gray-500">&gt;</span>
          </button>
          <button
            className="w-full p-4 flex items-center justify-between text-xs text-gray-300 hover:bg-white/5 transition-all"
            onClick={() => { logout(); router.push("/auth"); }}
          >
            <span className="flex items-center gap-2">
              <LogOut size={16} className="text-sakura" />
              退出登录
            </span>
            <span className="text-gray-500">&gt;</span>
          </button>
        </div>
      </section>

      {/* 隐私弹窗 */}
      <AnimatePresence>
        {showPrivacy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPrivacy(false)}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card p-6 max-w-sm w-full"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-sage/15 border border-sage/25 flex items-center justify-center">
                  <ShieldCheck size={20} className="text-sage" />
                </div>
                <h3 className="text-sm font-light text-white">数据安全与私密保护</h3>
              </div>
              <div className="space-y-3 text-xs text-gray-400 font-light leading-relaxed">
                <p>🔒 <span className="text-white/80">本地存储</span>——你的所有数据（日记、心情、愿望、花园）都保存在你手机/电脑的本地存储中，不会上传到任何第三方服务器。</p>
                <p>🔑 <span className="text-white/80">完全私有</span>——只有你能看到自己的内容，没有云端同步，没有他人访问。</p>
                <p>💾 <span className="text-white/80">数据备份</span>——定期导出你的数据，或截图保存重要日记。清除浏览器缓存会导致数据丢失。</p>
                <p>🤝 <span className="text-white/80">零追踪</span>——我们不收集任何使用数据，没有分析工具，没有广告。</p>
              </div>
              <button
                onClick={() => setShowPrivacy(false)}
                className="w-full mt-5 py-2.5 glass rounded-full text-sm text-white/80 font-light hover:bg-white/10 transition-all"
              >
                我知道了
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
