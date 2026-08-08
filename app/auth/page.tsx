"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, User } from "lucide-react";
import { useUser } from "@/lib/context/UserContext";

export default function AuthPage() {
  const [nickname, setNickname] = useState("");
  const [step, setStep] = useState<"welcome"|"input">("welcome");
  const [error, setError] = useState("");
  const { login, isLoggedIn } = useUser();
  const router = useRouter();
  if (isLoggedIn) { router.push("/"); return null; }

  const handleStart = () => {
    if (!nickname.trim()) { setError("给自己起个名字吧，什么都可以 🌷"); return; }
    if (nickname.trim().length > 10) { setError("名字太长了，简单一点就好"); return; }
    login(nickname.trim()); router.push("/");
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 bg-gradient-to-b from-[#2A1A4A] via-[#1B1238] to-[#0F0820]">
      {step === "welcome" ? (
        <div className="text-center max-w-xs">
          <motion.div initial={{scale:0}} animate={{scale:1}} transition={{type:"spring",stiffness:200,damping:15}} className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-sakura/20 to-champagne/20 flex items-center justify-center text-5xl mb-6 border border-sakura/20 shadow-glow">🌸</motion.div>
          <motion.h1 initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:.3}} className="text-2xl font-serif font-semibold text-white">微光日记</motion.h1>
          <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.6}} className="text-sm text-gray-400 mt-2 leading-relaxed">每天照顾自己一点点<br/>生活就会慢慢变成喜欢的样子</motion.p>
          <motion.button initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.9}} whileHover={{scale:1.03}} whileTap={{scale:.97}} onClick={()=>setStep("input")} className="mt-10 px-10 py-4 bg-sakura/20 text-sakura border border-sakura/30 rounded-full text-sm font-semibold shadow-glow hover:bg-sakura/30 transition-colors flex items-center gap-2 mx-auto">开始记录 <Sparkles size={18}/></motion.button>
        </div>
      ) : (
        <motion.div key="input" initial={{opacity:0,x:40}} animate={{opacity:1,x:0}} transition={{duration:.4}} className="text-center max-w-xs w-full">
          <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} className="mb-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-fogpurple/10 flex items-center justify-center border border-fogpurple/30 mb-3 shadow-glow-purple"><User size={28} className="text-fogpurple"/></div>
            <h2 className="text-lg font-semibold text-white">怎么称呼你？</h2>
            <p className="text-xs text-gray-400 mt-1">可以是真名，也可以是任何你想要的名字</p>
          </motion.div>
          <div className="space-y-3">
            <input type="text" value={nickname} onChange={e=>{setNickname(e.target.value);setError("")}} onKeyDown={e=>e.key==="Enter"&&handleStart()} placeholder="比如：小太阳、云朵、阿花..." className="w-full p-4 bg-white/5 rounded-2xl border border-white/10 text-sm text-gray-200 text-center focus:outline-none focus:ring-2 focus:ring-fogpurple/50 placeholder-gray-500" autoFocus/>
            {error && <motion.p initial={{opacity:0}} animate={{opacity:1}} className="text-xs text-sakura">{error}</motion.p>}
            <motion.button whileHover={{scale:1.03}} whileTap={{scale:.97}} onClick={handleStart} className="w-full py-3.5 bg-fogpurple/20 text-fogpurple border border-fogpurple/30 rounded-full text-sm font-semibold shadow-glow-purple hover:bg-fogpurple/30 transition-colors flex items-center justify-center gap-2">进入我的空间 <ArrowRight size={18}/></motion.button>
          </div>
          <p className="text-[10px] text-gray-500 mt-6">你的名字和记录都会安全保存在本地 ❤️</p>
        </motion.div>
      )}
    </main>
  );
}
