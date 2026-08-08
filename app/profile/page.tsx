"use client";
import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useUser } from "@/lib/context/UserContext";
import { useRouter } from "next/navigation";
import { LogOut, User, Sparkles, BookOpen, Star, ShieldCheck, CalendarDays } from "lucide-react";

export default function ProfilePage() {
  const { user, logout } = useUser(); const router = useRouter();
  const displayName = user?.nickname || "小太阳的日记本";
  const daysActive = user?.daysActive || 36;
  const createdAt = user?.createdAt ? new Date(user.createdAt).toLocaleDateString("zh-CN",{year:"numeric",month:"2-digit"}).replace("/",".") : "2026.07";

  return (
    <main className="min-h-screen pb-32 pt-8 px-5 bg-gradient-to-b from-[#2A1A4A] via-[#1B1238]">
      <motion.header initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} className="flex items-center justify-between mb-6">
        <div><span className="text-xs text-sakura font-medium tracking-wider uppercase">个人成长档案</span><h1 className="text-xl font-semibold text-white mt-0.5">我的微光收藏馆 👤</h1></div>
        <div className="w-10 h-10 rounded-full bg-sakura/10 border border-sakura/30 flex items-center justify-center shadow-glow"><User className="text-sakura" size={20}/></div>
      </motion.header>

      <motion.section initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} className="w-full bg-white/5 backdrop-blur-2xl rounded-card border border-white/10 shadow-card p-6 mb-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-sakura/20 to-champagne/20 border-2 border-white/10 shadow-glow flex items-center justify-center text-2xl shrink-0">🌸</div>
        <div><h2 className="text-base font-semibold text-white">{displayName}</h2><p className="text-xs text-gray-400 mt-0.5">陪伴你的第 {daysActive} 天 · 注册于 {createdAt}</p>
          <div className="flex gap-2 mt-2">
            <span className="text-[10px] bg-sakura/10 text-sakura px-2.5 py-0.5 rounded-full font-medium border border-sakura/20">生活收藏家 ✨</span>
            <span className="text-[10px] bg-sage/10 text-sage px-2.5 py-0.5 rounded-full font-medium border border-sage/20">微光会员 🌙</span>
          </div></div>
      </motion.section>

      <section className="grid grid-cols-3 gap-3 mb-6">
        {[{icon:BookOpen,val:"28",label:"记录云朵",color:"text-fogpurple"},{icon:Sparkles,val:"Lv.2",label:"花园等级",color:"text-sage"},{icon:Star,val:"3",label:"点亮愿望",color:"text-champagne"}].map(item=><div key={item.label} className="p-4 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-card text-center"><item.icon size={18} className={`mx-auto ${item.color} mb-1`}/><span className="block text-lg font-semibold text-white">{item.val}</span><span className="text-[11px] text-gray-500">{item.label}</span></div>)}
      </section>

      <motion.div initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:.3}}>
        <Link href="/report" className="block mb-6 p-4 bg-gradient-to-r from-sakura/5 to-champagne/5 rounded-2xl border border-sakura/20 shadow-card hover:shadow-soft transition-all backdrop-blur-xl">
          <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-sakura/10 flex items-center justify-center text-sakura border border-sakura/20"><CalendarDays size={20}/></div><div className="flex-1"><h3 className="text-sm font-medium text-white">月度成长报告</h3><p className="text-[11px] text-gray-500">翻开《这个月的我》，看看留下了什么</p></div><motion.span whileHover={{x:3}} className="text-gray-500 text-lg">→</motion.span></div>
        </Link>
      </motion.div>

      <section className="space-y-3 mb-6"><p className="text-xs font-medium text-gray-500 mb-2 ml-1 tracking-wide">时光足迹</p>
        <div className="p-5 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-card space-y-4">
          {[{icon:"🌷",title:"花园开出第一朵花",time:"3天前",desc:"在小世界的角落里，向阳小雏菊绽放了第一个花苞。"},{icon:"☁️",title:"开启微光之旅",time:"36天前",desc:"欢迎来到你的专属数字空间，种下了第一颗种子。"}].map((e,i)=><div key={e.title} className={`flex items-start gap-3 relative ${i===0?"pb-4 border-b border-white/10":""}`}><div className={`w-8 h-8 rounded-full ${i===0?"bg-sakura/10 text-sakura":"bg-fogpurple/10 text-fogpurple"} flex items-center justify-center shrink-0 text-xs`}>{e.icon}</div><div><div className="flex justify-between items-center"><h3 className="text-sm font-medium text-gray-200">{e.title}</h3><span className="text-[10px] text-gray-500">{e.time}</span></div><p className="text-xs text-gray-500 mt-1">{e.desc}</p></div></div>)}
        </div>
      </section>

      <section className="space-y-2"><p className="text-xs font-medium text-gray-500 mb-2 ml-1 tracking-wide">空间选项</p>
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-card overflow-hidden">
          <button className="w-full p-4 flex items-center justify-between text-xs text-gray-300 hover:bg-white/5 transition-all border-b border-white/10"><span className="flex items-center gap-2"><ShieldCheck size={16} className="text-sage"/>数据安全与私密保护</span><span className="text-gray-500">&gt;</span></button>
          <button className="w-full p-4 flex items-center justify-between text-xs text-gray-300 hover:bg-white/5 transition-all" onClick={()=>{logout();router.push("/auth")}}><span className="flex items-center gap-2"><LogOut size={16} className="text-sakura"/>退出登录</span><span className="text-gray-500">&gt;</span></button>
        </div>
      </section>
    </main>
  );
}
