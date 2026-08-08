"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wind, Music, Timer, Play, Pause, RotateCcw, Volume2, VolumeX } from "lucide-react";

/* ====== 放松板块 ======
   呼吸练习 / 白噪音 / 冥想计时器 */

// ─── 呼吸练习 ──────────────────────────────
const BREATHING_MODES = [
  { id: "478", name: "4-7-8 放松法", inhale: 4, hold: 7, exhale: 8, desc: "经典放松呼吸法，帮助入睡" },
  { id: "box", name: "盒式呼吸", inhale: 4, hold: 4, exhale: 4, holdAfter: 4, desc: "正方形呼吸，稳定情绪" },
  { id: "deep", name: "深长呼吸", inhale: 5, hold: 2, exhale: 6, desc: "缓慢深呼吸，缓解焦虑" },
];

type BreathingPhase = "inhale" | "hold" | "exhale" | "holdAfter" | "idle";

function BreathingCircle() {
  const [activeMode, setActiveMode] = useState<typeof BREATHING_MODES[number]>(BREATHING_MODES[0]);
  const [phase, setPhase] = useState<BreathingPhase>("idle");
  const [countdown, setCountdown] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const countRef = useRef<NodeJS.Timeout | null>(null);

  const startBreathing = useCallback(() => {
    if (isRunning) return;
    setIsRunning(true);
    const mode = activeMode;
    let step = 0;
    const cycle = mode.id === "box"
      ? [{ p: "inhale" as BreathingPhase, d: mode.inhale * 1000 }, { p: "hold" as BreathingPhase, d: (mode as any).hold * 1000 }, { p: "exhale" as BreathingPhase, d: mode.exhale * 1000 }, { p: "holdAfter" as BreathingPhase, d: (mode as any).holdAfter * 1000 }]
      : [{ p: "inhale" as BreathingPhase, d: mode.inhale * 1000 }, { p: "hold" as BreathingPhase, d: (mode as any).hold * 1000 }, { p: "exhale" as BreathingPhase, d: mode.exhale * 1000 }];

    const runPhase = (idx: number) => {
      if (idx >= cycle.length) { step = 0; runPhase(0); return; }
      const cur = cycle[idx];
      setPhase(cur.p);
      setCountdown(cur.d / 1000);
      const interval = setInterval(() => { setCountdown(p => { if (p <= 1) { clearInterval(interval); return 0; } return p - 1; }); }, 1000);
      countRef.current = interval;
      timerRef.current = setTimeout(() => { clearInterval(interval); runPhase(idx + 1); }, cur.d);
    };
    runPhase(0);
  }, [isRunning, activeMode]);

  const stopBreathing = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (countRef.current) clearInterval(countRef.current);
    setIsRunning(false);
    setPhase("idle");
    setCountdown(0);
  }, []);

  useEffect(() => { return () => { if (timerRef.current) clearTimeout(timerRef.current); if (countRef.current) clearInterval(countRef.current); }; }, []);

  const phaseLabel = { inhale: "吸气", hold: "屏息", exhale: "呼气", holdAfter: "屏息", idle: "准备" };
  const circleScale = phase === "inhale" ? 1.6 : phase === "hold" || phase === "holdAfter" ? 1.4 : phase === "exhale" ? 1.0 : 1.2;

  return (
    <div className="glass-card rounded-3xl p-6 text-center relative">
      <h3 className="text-sm font-light text-lavender/60 mb-3 tracking-wider uppercase">呼吸练习</h3>

      {/* 模式选择 */}
      <div className="flex gap-2 mb-6 justify-center">
        {BREATHING_MODES.map(m => (
          <button key={m.id}
            onClick={() => { stopBreathing(); setActiveMode(m); }}
            className={`px-3 py-1.5 rounded-full text-xs font-light transition-all duration-300 ${
              activeMode.id === m.id
                ? "bg-lavender/20 text-lavender border border-lavender/30"
                : "bg-white/5 text-gray-400 border border-white/5 hover:border-lavender/20"
            }`}
          >{m.name}</button>
        ))}
      </div>
      <p className="text-xs text-gray-500 mb-6">{activeMode.desc}</p>

      {/* 呼吸圈 */}
      <div className="relative w-48 h-48 mx-auto mb-6 flex items-center justify-center">
        {/* 光晕 */}
        <motion.div
          animate={phase !== "idle" && isRunning ? { scale: [1, 1.3, 1], opacity: [0.4, 0.15, 0.4] } : { opacity: 0.3 }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full bg-lavender/10 blur-2xl"
        />
        {/* 外圈 */}
        <motion.div
          animate={isRunning ? { scale: circleScale, opacity: 0.15 } : { scale: 1, opacity: 0.08 }}
          transition={{ duration: isRunning ? 1 : 0.5, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full border-2 border-lavender/40"
        />
        {/* 中圈 */}
        <motion.div
          animate={isRunning ? { scale: circleScale * 0.85, opacity: 0.25 } : { scale: 0.85, opacity: 0.12 }}
          transition={{ duration: isRunning ? 1 : 0.5, ease: "easeInOut" }}
          className="absolute inset-4 rounded-full border border-lavender/30"
        />
        {/* 内圈 */}
        <motion.div
          animate={isRunning ? { scale: circleScale * 0.65, opacity: 0.4 } : { scale: 0.65, opacity: 0.2 }}
          transition={{ duration: isRunning ? 1 : 0.5, ease: "easeInOut" }}
          className="absolute inset-10 rounded-full bg-gradient-to-br from-sakura/15 to-lavender/10"
        />
        {/* 文字 */}
        <div className="relative z-10">
          {isRunning ? (
            <>
              <p className="text-2xl font-light text-lavender">{countdown}</p>
              <p className="text-xs text-lavender/60 mt-1">{phaseLabel[phase]}</p>
            </>
          ) : (
            <p className="text-xs text-gray-500">点击下方开始</p>
          )}
        </div>
      </div>

      {/* 控制按钮 */}
      <button
        onClick={isRunning ? stopBreathing : startBreathing}
        className="glass-btn px-8 py-3 rounded-full text-sm font-light inline-flex items-center gap-2"
      >
        {isRunning ? <><Pause className="w-4 h-4" /> 停止</> : <><Play className="w-4 h-4" /> 开始呼吸</>}
      </button>
    </div>
  );
}

// ─── 白噪音 ──────────────────────────────
const SOUNDS = [
  { id: "rain", name: "雨声", emoji: "🌧️", freq: 300, type: "noise" },
  { id: "ocean", name: "海浪", emoji: "🌊", freq: 200, type: "wave" },
  { id: "fire", name: "篝火", emoji: "🔥", freq: 500, type: "crackle" },
  { id: "forest", name: "森林", emoji: "🌿", freq: 800, type: "birds" },
  { id: "windchime", name: "风铃", emoji: "🎐", freq: 1200, type: "chime" },
];

function WhiteNoise() {
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.5);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | OscillatorNode | null>(null);
  const noiseTimerRef = useRef<NodeJS.Timeout | null>(null);

  const createNoise = useCallback((type: string) => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(ctx.destination);
    gainRef.current = gain;

    if (type === "rain") {
      // 棕噪音模拟雨声
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 800;
      source.connect(filter);
      filter.connect(gain);
      source.start();
      sourceRef.current = source;
    } else if (type === "ocean") {
      // 白噪音+低频调制模拟海浪
      const bufferSize = ctx.sampleRate * 4;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / ctx.sampleRate;
        data[i] = Math.random() * 2 - 1;
        data[i] *= 0.5 + 0.5 * Math.sin(t * 0.15);
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 400;
      source.connect(filter);
      filter.connect(gain);
      source.start();
      sourceRef.current = source;
    } else {
      // 其他声音用简单噪声+滤波
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.5;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      const soundConfig = SOUNDS.find(s => s.id === type);
      filter.type = type === "fire" ? "bandpass" : "highpass";
      filter.frequency.value = soundConfig?.freq || 500;
      source.connect(filter);
      filter.connect(gain);
      source.start();
      sourceRef.current = source;
    }
  }, [volume]);

  const toggleSound = useCallback((soundId: string) => {
    if (activeSound === soundId && isPlaying) {
      // 停止
      if (sourceRef.current) { try { (sourceRef.current as any).stop?.(); } catch {} }
      if (gainRef.current) gainRef.current.disconnect();
      setIsPlaying(false);
      setActiveSound(null);
    } else {
      // 先停旧的
      if (sourceRef.current) { try { (sourceRef.current as any).stop?.(); } catch {} }
      if (gainRef.current) gainRef.current.disconnect();
      // 创建新的AudioContext（需要用户交互后）
      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      if (audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume();
      }
      setActiveSound(soundId);
      setIsPlaying(true);
      createNoise(soundId);
    }
  }, [activeSound, isPlaying, createNoise]);

  // 音量变化实时生效
  useEffect(() => {
    if (gainRef.current) {
      gainRef.current.gain.value = volume;
    }
  }, [volume]);

  // 清理
  useEffect(() => {
    return () => {
      if (sourceRef.current) { try { (sourceRef.current as any).stop?.(); } catch {} }
      if (audioCtxRef.current) { audioCtxRef.current.close().catch(() => {}); }
    };
  }, []);

  return (
    <div className="glass-card rounded-3xl p-6 text-center">
      <h3 className="text-sm font-light text-lavender/60 mb-3 tracking-wider uppercase">白噪音</h3>

      <div className="grid grid-cols-5 gap-3 mb-5">
        {SOUNDS.map(s => (
          <button key={s.id}
            onClick={() => toggleSound(s.id)}
            className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all duration-300 ${
              activeSound === s.id && isPlaying
                ? "bg-lavender/15 border border-lavender/30 scale-105"
                : "bg-white/5 border border-white/5 hover:border-lavender/20"
            }`}
          >
            <span className="text-2xl">{s.emoji}</span>
            <span className="text-[10px] font-light text-gray-400">{s.name}</span>
          </button>
        ))}
      </div>

      {/* 音量滑块 */}
      <div className="flex items-center gap-3 px-2">
        <VolumeX className="w-4 h-4 text-gray-500" />
        <input
          type="range" min="0" max="1" step="0.05"
          value={volume}
          onChange={e => setVolume(Number(e.target.value))}
          className="flex-1 h-1 appearance-none bg-white/10 rounded-full outline-none
                     [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                     [&::-webkit-slider-thumb]:bg-lavender [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
        />
        <Volume2 className="w-4 h-4 text-gray-500" />
      </div>
    </div>
  );
}

// ─── 冥想计时器 ──────────────────────────────
const TIMER_PRESETS = [1, 3, 5, 10, 15, 20, 30];

function MeditationTimer() {
  const [duration, setDuration] = useState(5 * 60); // 秒
  const [remaining, setRemaining] = useState(5 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startTimer = useCallback(() => {
    if (isRunning) return;
    if (isFinished) { setIsFinished(false); setRemaining(duration); }
    setIsRunning(true);
    timerRef.current = setInterval(() => {
      setRemaining(p => {
        if (p <= 1) { setIsRunning(false); setIsFinished(true); clearInterval(timerRef.current!); return 0; }
        return p - 1;
      });
    }, 1000);
  }, [isRunning, isFinished, duration]);

  const pauseTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRunning(false);
  }, []);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRunning(false);
    setIsFinished(false);
    setRemaining(duration);
  }, [duration]);

  useEffect(() => { return () => { if (timerRef.current) clearInterval(timerRef.current); }; }, []);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const progress = duration > 0 ? (duration - remaining) / duration : 0;

  return (
    <div className="glass-card rounded-3xl p-6 text-center">
      <h3 className="text-sm font-light text-lavender/60 mb-3 tracking-wider uppercase">冥想计时</h3>

      {/* 快速选择 */}
      {!isRunning && !isFinished && (
        <div className="flex flex-wrap justify-center gap-2 mb-5">
          {TIMER_PRESETS.map(m => (
            <button key={m}
              onClick={() => { setDuration(m * 60); setRemaining(m * 60); }}
              className={`px-4 py-2 rounded-full text-xs font-light transition-all ${
                duration === m * 60 ? "bg-lavender/20 text-lavender border border-lavender/30" : "bg-white/5 text-gray-400 border border-white/5 hover:border-lavender/20"
              }`}
            >{m}分钟</button>
          ))}
        </div>
      )}

      {/* 计时圈 */}
      <div className="relative w-40 h-40 mx-auto mb-5 flex items-center justify-center">
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 160 160">
          <circle cx="80" cy="80" r="72" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
          <motion.circle
            cx="80" cy="80" r="72" fill="none"
            stroke="url(#timerGrad)" strokeWidth="4" strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 72}`}
            strokeDashoffset={`${2 * Math.PI * 72 * (1 - progress)}`}
            animate={{ strokeDashoffset: 2 * Math.PI * 72 * (1 - progress) }}
            transition={{ duration: 0.5 }}
          />
          <defs>
            <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF8FB1" />
              <stop offset="100%" stopColor="#D4A5FF" />
            </linearGradient>
          </defs>
        </svg>

        <div className="relative z-10">
          {isFinished ? (
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-3xl">🔔</motion.div>
          ) : (
            <p className="text-3xl font-light text-lavender tabular-nums">
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </p>
          )}
        </div>
      </div>

      {/* 完成提示 */}
      {isFinished && (
        <motion.p initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="text-sm text-sakura/80 mb-4 font-light">
          冥想结束，愿你内心平静 ✨
        </motion.p>
      )}

      {/* 控制按钮 */}
      <div className="flex items-center justify-center gap-3">
        {!isFinished ? (
          <>
            <button onClick={isRunning ? pauseTimer : startTimer} className="glass-btn px-6 py-2.5 rounded-full text-sm font-light inline-flex items-center gap-2">
              {isRunning ? <><Pause className="w-4 h-4" /> 暂停</> : <><Play className="w-4 h-4" /> 开始</>}
            </button>
            {(isRunning || remaining !== duration) && (
              <button onClick={resetTimer} className="p-2.5 rounded-full bg-white/5 border border-white/5 text-gray-400 hover:text-lavender transition-colors">
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </>
        ) : (
          <button onClick={resetTimer} className="glass-btn px-6 py-2.5 rounded-full text-sm font-light inline-flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> 再来一次
          </button>
        )}
      </div>
    </div>
  );
}

// ─── 星空背景装饰 ──────────────────────────
function StarField() {
  const stars = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    top: Math.random() * 100,
    size: Math.random() * 3 + 1,
    delay: Math.random() * 3,
    duration: Math.random() * 2 + 2,
  }));
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {stars.map(s => (
        <motion.div key={s.id}
          className="absolute rounded-full bg-white"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size }}
          animate={{ opacity: [0.1, 0.6, 0.1], scale: [1, 1.5, 1] }}
          transition={{ duration: s.duration, delay: s.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

// ─── 主页面 ──────────────────────────────
export default function RelaxPage() {
  const [tab, setTab] = useState<"breath" | "noise" | "timer">("breath");

  const tabs = [
    { id: "breath" as const, label: "呼吸", icon: Wind },
    { id: "noise" as const, label: "白噪音", icon: Music },
    { id: "timer" as const, label: "冥想", icon: Timer },
  ];

  return (
    <main className="min-h-screen pb-32 pt-8 px-5 bg-gradient-to-b from-[#1A1538] via-[#1B1238] relative overflow-hidden">
      <StarField />

      <motion.header initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6 relative z-10">
        <h1 className="text-2xl font-light text-lavender">放松空间</h1>
        <p className="text-xs text-gray-500 mt-1.5">在这里，什么都不用想</p>
      </motion.header>

      {/* Tab切换 */}
      <div className="flex justify-center gap-2 mb-6 relative z-10">
        {tabs.map(t => (
          <button key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-light transition-all duration-300 ${
              tab === t.id
                ? "bg-lavender/15 text-lavender border border-lavender/25"
                : "bg-white/5 text-gray-400 border border-white/5 hover:border-lavender/15"
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* 内容区 */}
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }} className="relative z-10">
          <div className="space-y-4">
            {tab === "breath" && <BreathingCircle />}
            {tab === "noise" && <WhiteNoise />}
            {tab === "timer" && <MeditationTimer />}
          </div>
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
