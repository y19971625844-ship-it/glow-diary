"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Plus, CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";

interface Wish { id:number; title:string; progress:number; status:"progress"|"completed"; deadline:string; }

function StarField() {
  const stars = Array.from({length:12},(_,i)=>({id:i,x:Math.random()*100,y:Math.random()*60,delay:Math.random()*3,duration:2+Math.random()*3}));
  return <div className="absolute inset-0 pointer-events-none overflow-hidden">{stars.map(s=><motion.div key={s.id} initial={{opacity:.2}} animate={{opacity:[.2,.6,.2],scale:[.8,1.1,.8]}} transition={{repeat:Infinity,duration:s.duration,delay:s.delay}} className="absolute text-champagne text-xs" style={{left:`${s.x}%`,top:`${s.y}%`}}>⭐</motion.div>)}</div>;
}

export default function WishPage() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [newWishTitle, setNewWishTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [newStarAnim, setNewStarAnim] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetch("/api/wishes").then(r=>r.json()).then(d=>{if(d.success&&d.data)setWishes(d.data.map((w:{id:string;title:string;progress:number;status:string;targetDate:string})=>({id:Number(w.id)||Date.now(),title:w.title,progress:w.progress,status:(w.status==="completed"?"completed":"progress")as"progress"|"completed",deadline:w.targetDate})))}).catch(()=>{});
  }, []);

  const handleAddWish = async (e:React.FormEvent) => {
    e.preventDefault();
    if(!newWishTitle.trim()||creating) return;
    setCreating(true);setNewStarAnim(true);
    try{
      const res=await fetch("/api/wishes",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:newWishTitle})});
      const data=await res.json();
      if(data.success&&data.data){const w=data.data;setWishes(p=>[{id:Number(w.id)||Date.now(),title:w.title,progress:w.progress,status:"progress",deadline:w.targetDate},...p])}
    }catch{setWishes(p=>[{id:Date.now(),title:newWishTitle,progress:10,status:"progress",deadline:"未来可期"},...p])}finally{setCreating(false);setNewWishTitle("");setIsCreating(false);setTimeout(()=>setNewStarAnim(false),1500)}
  };

  return (
    <main className="min-h-screen pb-32 pt-8 px-5 bg-gradient-to-b from-[#1A1033] via-[#1B1238] relative overflow-hidden">
      <StarField/>
      <motion.header initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} className="flex justify-between items-center mb-6 relative z-10">
        <div><span className="text-xs text-softblue font-medium tracking-wider uppercase">星光愿望屋</span><h1 className="text-xl font-semibold text-white mt-0.5">把期待种在星空里 ✨</h1></div>
        <motion.div whileHover={{scale:1.1,rotate:15}} className="w-10 h-10 rounded-full bg-champagne/10 border border-champagne/30 flex items-center justify-center shadow-glow-gold"><Star className="text-champagne" size={20}/></motion.div>
      </motion.header>

      <motion.section initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="relative w-full bg-gradient-to-br from-[#1A1040] via-[#151030] to-[#0A0820] rounded-card p-6 text-white shadow-glow-purple overflow-hidden mb-6 border border-fogpurple/20">
        <div className="absolute top-4 right-8 text-champagne text-lg star-3">✨</div>
        <div className="absolute top-12 left-10 text-champagne/40 text-xs star-1">⭐</div>
        <div className="absolute bottom-10 right-14 text-champagne/30 text-sm star-4">✦</div>
        <AnimatePresence>{newStarAnim&&<motion.div initial={{opacity:0,scale:0}} animate={{opacity:[0,1,0],scale:[0,1.5,3]}} exit={{opacity:0}} transition={{duration:1.5}} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-6xl pointer-events-none z-20">✨</motion.div>}</AnimatePresence>
        <div className="relative z-10">
          <span className="text-xs text-champagne font-medium bg-white/5 px-3 py-1 rounded-full border border-champagne/20">星光璀璨中</span>
          <h2 className="text-lg font-medium mt-3">你已经点亮了 {wishes.filter(w=>w.status==="completed").length} 颗愿望之星</h2>
          <p className="text-xs text-gray-300 mt-1 leading-relaxed">每一个看似微小的愿望，都在被时间温柔地推向现实。</p>
          <div className="flex gap-3 mt-5">
            <motion.button whileHover={{scale:1.03}} whileTap={{scale:.97}} onClick={()=>setIsCreating(true)} className="py-2.5 px-5 bg-champagne/20 text-champagne border border-champagne/30 rounded-full text-xs font-semibold flex items-center gap-2 hover:bg-champagne/30 transition-all"><Plus size={16}/>种下一颗新愿望</motion.button>
            <Link href="/wallet" className="py-2.5 px-5 bg-white/5 text-gray-300 rounded-full text-xs font-medium flex items-center gap-2 hover:bg-white/10 transition-all border border-white/10">梦想钱包 <ArrowRight size={14}/></Link>
          </div>
        </div>
      </motion.section>

      <AnimatePresence>{isCreating&&<motion.div initial={{opacity:0,height:0,scale:.95}} animate={{opacity:1,height:"auto",scale:1}} exit={{opacity:0,height:0,scale:.95}} className="mb-6 p-5 bg-white/5 backdrop-blur-2xl rounded-card border border-champagne/20 shadow-card overflow-hidden">
        <h3 className="text-sm font-medium text-white mb-2">写下你的下一个愿望</h3>
        <form onSubmit={handleAddWish} className="space-y-3">
          <input type="text" value={newWishTitle} onChange={e=>setNewWishTitle(e.target.value)} placeholder="例如：去想去的城市看一场日落 🌅" className="w-full p-3 bg-white/5 rounded-xl border border-white/10 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-champagne/50"/>
          <div className="flex justify-end gap-2"><button type="button" onClick={()=>setIsCreating(false)} className="px-4 py-2 text-xs text-gray-400 hover:text-gray-300">取消</button><motion.button whileHover={{scale:1.03}} whileTap={{scale:.97}} type="submit" className="px-4 py-2 bg-champagne/20 text-champagne border border-champagne/30 rounded-full text-xs font-medium">点亮星星</motion.button></div>
        </form>
      </motion.div>}</AnimatePresence>

      <section className="space-y-3"><p className="text-xs font-medium text-gray-500 mb-2 ml-1 tracking-wide">正在靠近的梦想</p>
        {wishes.map((wish,i)=><motion.div key={wish.id} initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:.1+i*.08}} whileHover={{scale:1.01,y:-2}} className="p-4 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-card hover:shadow-soft transition-shadow flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <motion.div animate={wish.status==="progress"?{rotate:[0,10,-10,0]}:{}} transition={{repeat:Infinity,duration:4,delay:i*.5}} className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${wish.status==="completed"?"bg-sage/10 text-sage border border-sage/20":"bg-champagne/10 text-champagne border border-champagne/20"}`}>{wish.status==="completed"?<CheckCircle2 size={20}/>:<Star size={20}/>}</motion.div>
            <div><h3 className="text-sm font-medium text-gray-200">{wish.title}</h3><p className="text-[11px] text-gray-500 mt-0.5">目标：{wish.deadline}</p></div>
          </div>
          <div className="text-right">{wish.status==="completed"?<motion.span animate={{scale:[1,1.03,1]}} transition={{repeat:Infinity,duration:2}} className="text-xs font-medium text-sage bg-sage/10 px-2.5 py-1 rounded-full border border-sage/20">已实现 ✨</motion.span>:<div className="flex items-center gap-1 text-champagne"><Star size={14} className="fill-champagne animate-twinkle"/><span className="text-xs font-medium text-gray-300">{wish.progress}%</span></div>}</div>
        </motion.div>)}
      </section>

      <motion.section initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:.4}} className="mt-6 p-4 bg-champagne/5 rounded-2xl border border-champagne/20 flex items-start gap-3 backdrop-blur-xl">
        <motion.div animate={{scale:[1,1.05,1]}} transition={{repeat:Infinity,duration:3}} className="w-8 h-8 rounded-full bg-champagne/10 border border-champagne/30 flex items-center justify-center shrink-0 mt-0.5 text-champagne text-xs font-bold">⭐</motion.div>
        <div className="text-xs text-gray-300 leading-relaxed"><p className="font-medium text-white mb-0.5">小光悄悄说：</p>"愿望不用赶时间。把它们写在这里，剩下的交给生活和努力慢慢发光。"</div>
      </motion.section>
    </main>
  );
}
