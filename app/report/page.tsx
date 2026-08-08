"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Cloud, Star, Sprout, BookOpen, CalendarDays, ArrowLeft, Share2 } from "lucide-react";
import Link from "next/link";
import { clientStore } from "@/lib/data/client-store";
import ShareCard, { ReportShareContent } from "@/components/ShareCard";

interface ReportData { month:string;totalDays:number;recordDays:number;moods:Record<string,number>;diaryHighlights:{id:number;date:string;mood:string;content:string}[];garden:{plantName:string;growthStage:string;animals:string[];energyGained:number};wishes:{title:string;progress:number}[];lumiMessage:string; }
const EMPTY_REPORT:ReportData={month:"",totalDays:30,recordDays:0,moods:{happy:0,calm:0,tired:0,inspired:0},diaryHighlights:[],garden:{plantName:"小种子",growthStage:"等待第一次记录 🌱",animals:[],energyGained:0},wishes:[],lumiMessage:"这个月刚开始呢，从现在记录第一个瞬间吧。每一天都值得被温柔记住。"};

function CountUp({target,suffix="",duration=1.5}:{target:number;suffix?:string;duration?:number}){const[c,setC]=useState(0);const[s,setS]=useState(false);const r=useRef<HTMLSpanElement>(null);
  useEffect(()=>{const o=new IntersectionObserver(([e])=>{if(e.isIntersecting&&!s)setS(true)},{threshold:.5});if(r.current)o.observe(r.current);return()=>o.disconnect()},[s]);
  useEffect(()=>{if(!s)return;let st:number;const a=(t:number)=>{if(!st)st=t;const p=Math.min((t-st)/1000/duration,1);setC(Math.floor((1-Math.pow(2,-10*p))*target));if(p<1)requestAnimationFrame(a)};requestAnimationFrame(a)},[s,target,duration]);
  return <span ref={r}>{c}{suffix}</span>;}

const pageVariants={initial:{opacity:0,x:30},in:{opacity:1,x:0},exit:{opacity:0,x:-30}};
const slideUp={hidden:{opacity:0,y:30},visible:(i:number)=>({opacity:1,y:0,transition:{delay:i*.12,duration:.5,ease:"easeOut"}})};

export default function ReportPage() {
  const [currentPage, setCurrentPage] = useState(0);
  const [data, setData] = useState<ReportData>(EMPTY_REPORT);
  const [loading, setLoading] = useState(true);
  const [showShare, setShowShare] = useState(false);
  useEffect(()=>{
    const rd = clientStore.getReportData();
    setData({
      month: rd.month,
      totalDays: rd.totalDays,
      recordDays: rd.recordDays,
      moods: rd.moodStats as Record<string,number>,
      diaryHighlights: rd.diaryHighlights.map((d:any,i:number)=>({id:i,date:d.date,mood:d.moodType,content:d.content})),
      garden: {plantName:rd.garden.stage>=2?"向阳花":rd.garden.stage>=1?"嫩芽":"小种子",growthStage:`能量${rd.garden.energyLife}%`,animals:[],energyGained:rd.garden.energyLife},
      wishes: Array(rd.activeWishes).fill(0).map((_,i)=>({title:`愿望${i+1}`,progress:50})),
      lumiMessage: rd.recordDays>0?"这个月你留下了温柔的光。每个被记录的日子都不会消失。":EMPTY_REPORT.lumiMessage,
    });
    setLoading(false);
  },[]);

  return (
    <main className="min-h-screen pb-32 pt-8 px-5 bg-gradient-to-b from-[#2A1A4A] via-[#1B1238]">
      <header className="flex items-center justify-between mb-4">
        <Link href="/profile" className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10"><ArrowLeft size={18} className="text-gray-400"/></Link>
        <div className="flex items-center gap-2"><span className="text-xs text-sakura font-medium bg-sakura/10 px-3 py-1 rounded-full border border-sakura/20">月度成长报告</span>
          <motion.button whileHover={{scale:1.05}} whileTap={{scale:.95}} onClick={()=>setShowShare(true)} className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"><Share2 size={16} className="text-sakura"/></motion.button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {currentPage===0&&<motion.div key="p0" initial="initial" animate="in" exit="exit" variants={pageVariants} transition={{duration:.4}}>
          <motion.section initial={{opacity:0,scale:.95}} animate={{opacity:1,scale:1}} transition={{duration:.7}} className="relative w-full h-[340px] bg-gradient-to-br from-sakura/10 via-transparent to-champagne/10 backdrop-blur-2xl rounded-card border border-sakura/20 shadow-glow overflow-hidden p-8 flex flex-col justify-center items-center text-center">
            <motion.div animate={{y:[-5,5,-5],opacity:[.6,1,.6]}} transition={{repeat:Infinity,duration:4}} className="absolute top-6 left-8 text-2xl opacity-40">☁️</motion.div>
            <motion.div animate={{rotate:[0,10,-10,0]}} transition={{repeat:Infinity,duration:6}} className="absolute bottom-8 right-6 text-3xl opacity-30">🌷</motion.div>
            <motion.div animate={{scale:[1,1.1,1]}} transition={{repeat:Infinity,duration:3}} className="absolute top-10 right-10 text-xl opacity-30">✨</motion.div>
            <CalendarDays size={36} className="text-sakura mb-4"/>
            <motion.h1 initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:.3}} className="text-2xl font-serif font-semibold text-white">《这个月的我》</motion.h1>
            <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.6}} className="text-xs text-gray-400 mt-2 tracking-widest">{data.month}</motion.p>
            <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:.9}} className="mt-6 flex items-center gap-2 text-xs text-gray-400"><span className="w-1.5 h-1.5 rounded-full bg-sakura"/>向右翻开，看看这个月的你</motion.div>
          </motion.section>
          <motion.div animate={{y:[0,8,0]}} transition={{repeat:Infinity,duration:2}} className="mt-4 flex justify-center"><button onClick={()=>setCurrentPage(1)} className="px-6 py-3 bg-white/5 rounded-full text-xs text-gray-400 shadow-card border border-white/10 hover:bg-white/10 transition-colors">翻开 → 情绪天气</button></motion.div>
        </motion.div>}

        {currentPage===1&&<motion.div key="p1" initial="initial" animate="in" exit="exit" variants={pageVariants} transition={{duration:.4}} className="space-y-5">
          <section className="grid grid-cols-3 gap-3">
            {[{icon:BookOpen,label:"记录天数",value:data.recordDays,suffix:"天",color:"text-fogpurple",bg:"bg-fogpurple/10"},{icon:Sprout,label:"花园能量",value:data.garden.energyGained,suffix:"",color:"text-sage",bg:"bg-sage/10"},{icon:Star,label:"梦想推进",value:data.wishes.length,suffix:"个",color:"text-champagne",bg:"bg-champagne/10"}].map((item,i)=><motion.div key={item.label} custom={i} initial="hidden" animate="visible" variants={slideUp} className={`p-4 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-card text-center`}>
              <item.icon size={18} className={`mx-auto mb-1 ${item.color}`}/><span className="block text-lg font-semibold text-white"><CountUp target={item.value} suffix={item.suffix}/></span><span className="text-[11px] text-gray-500">{item.label}</span></motion.div>)}
          </section>
          <motion.section initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.3}} className="p-5 bg-white/5 backdrop-blur-xl rounded-card border border-white/10 shadow-card">
            <h3 className="text-sm font-medium text-white mb-4 flex items-center gap-2"><Cloud size={16} className="text-fogpurple"/>这个月的情绪天气</h3>
            <div className="flex items-end justify-around gap-2 h-32">
              {[{label:"开心",value:data.moods.happy,emoji:"🌻",color:"bg-champagne"},{label:"平静",value:data.moods.calm,emoji:"☁️",color:"bg-fogpurple"},{label:"疲惫",value:data.moods.tired,emoji:"🌧️",color:"bg-white/20"},{label:"闪光",value:data.moods.inspired,emoji:"✨",color:"bg-sakura"}].map((mood,i)=>{const mx=Math.max(...Object.values(data.moods)); return <div key={mood.label} className="flex flex-col items-center gap-1 flex-1"><span className="text-xs text-gray-400 font-medium">{mood.value}天</span><motion.div initial={{height:0}} animate={{height:`${(mood.value/(mx||1))*100}%`}} transition={{delay:.5+i*.1,duration:.8}} className={`w-full max-w-[48px] ${mood.color} rounded-t-xl`}/><span className="text-xl">{mood.emoji}</span><span className="text-[10px] text-gray-500">{mood.label}</span></div>})}
            </div>
          </motion.section>
          <motion.section initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.5}} className="space-y-3">
            <h3 className="text-sm font-medium text-white flex items-center gap-2 ml-1"><Sparkles size={16} className="text-champagne"/>本月闪光瞬间</h3>
            {data.diaryHighlights.map((entry,i)=><motion.div key={entry.id} initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} transition={{delay:.7+i*.15}} className="p-4 bg-white/5 rounded-2xl border border-white/10 shadow-card"><div className="flex justify-between items-center mb-2"><span className="text-xs text-sakura font-medium">{entry.date}</span><span className="text-lg">{entry.mood==="happy"?"🌻":entry.mood==="inspired"?"✨":"☁️"}</span></div><p className="text-xs text-gray-300 leading-relaxed font-serif">{entry.content}</p></motion.div>)}
          </motion.section>
          <div className="flex justify-between pt-2"><button onClick={()=>setCurrentPage(0)} className="text-xs text-gray-500 hover:text-gray-400">← 回顾封面</button><button onClick={()=>setCurrentPage(2)} className="px-5 py-2.5 bg-white/5 rounded-full text-xs text-gray-400 shadow-card border border-white/10 hover:bg-white/10">下一页 → 花园与愿望</button></div>
        </motion.div>}

        {currentPage===2&&<motion.div key="p2" initial="initial" animate="in" exit="exit" variants={pageVariants} transition={{duration:.4}} className="space-y-5">
          <motion.section initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.2}} className="p-5 bg-white/5 backdrop-blur-xl rounded-card border border-white/10 shadow-card">
            <h3 className="text-sm font-medium text-white mb-4 flex items-center gap-2"><Sprout size={16} className="text-sage"/>花园成长日记</h3>
            <div className="flex items-center gap-4 mb-4">
              <motion.div animate={{y:[-3,3,-3]}} transition={{repeat:Infinity,duration:3}} className="w-16 h-16 rounded-full bg-sage/10 flex items-center justify-center text-3xl border border-sage/20 shadow-glow">🌸</motion.div>
              <div><h4 className="text-sm font-medium text-white">{data.garden.plantName}</h4><p className="text-xs text-sage font-medium mt-1 bg-sage/5 px-2.5 py-0.5 rounded-full inline-block border border-sage/20">{data.garden.growthStage}</p><p className="text-[11px] text-gray-500 mt-1">你为它积累了 {data.garden.energyGained} 份能量</p></div>
            </div>
            {data.garden.animals.length>0&&<div className="flex items-center gap-2 p-3 bg-champagne/5 rounded-xl text-xs text-gray-300 border border-champagne/10"><span className="text-lg">{data.garden.animals[0]?.split(" ")[0]}</span><span>新朋友来花园做客了</span></div>}
          </motion.section>
          <motion.section initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.4}} className="space-y-3">
            <h3 className="text-sm font-medium text-white flex items-center gap-2 ml-1"><Star size={16} className="text-champagne"/>正在靠近的星星</h3>
            {data.wishes.map((wish,i)=><motion.div key={wish.title+i} initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} transition={{delay:.6+i*.15}} className="p-4 bg-white/5 rounded-2xl border border-white/10 shadow-card"><p className="text-sm text-gray-200 mb-2">{wish.title}</p><div className="w-full h-2 bg-white/5 rounded-full overflow-hidden"><motion.div initial={{width:0}} animate={{width:`${wish.progress}%`}} transition={{delay:.8+i*.2,duration:1}} className="h-full bg-gradient-to-r from-champagne to-sakura rounded-full"/></div><div className="flex justify-between mt-1.5"><span className="text-[10px] text-gray-500">进度</span><span className="text-[10px] font-medium text-champagne">{wish.progress}%</span></div></motion.div>)}
          </motion.section>
          <motion.section initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.8}}><div className="p-5 bg-sakura/5 rounded-card border border-sakura/20 flex items-start gap-3">
            <motion.div animate={{scale:[1,1.05,1]}} transition={{repeat:Infinity,duration:3}} className="w-9 h-9 rounded-full bg-sakura/10 border border-sakura/30 flex items-center justify-center shrink-0 text-sakura text-xs font-bold">光</motion.div>
            <div><h4 className="text-sm font-medium text-white mb-1">小光的月度悄悄话</h4><p className="text-xs text-gray-300 leading-relaxed font-serif">{data.lumiMessage}</p></div></div>
          </motion.section>
          <div className="flex justify-between pt-2"><button onClick={()=>setCurrentPage(1)} className="text-xs text-gray-500 hover:text-gray-400">← 情绪与闪光</button><Link href="/profile" className="px-5 py-2.5 bg-sakura/20 text-sakura border border-sakura/30 rounded-full text-xs font-medium shadow-glow hover:bg-sakura/30 transition-colors">返回成长档案</Link></div>
        </motion.div>}
      </AnimatePresence>

      <ShareCard open={showShare} onClose={()=>setShowShare(false)} fileName="微光日记-月度报告">
        <ReportShareContent month={data.month} recordDays={data.recordDays}
          moodSummary={`心情最多的是${Object.entries(data.moods).sort((a,b)=>b[1]-a[1])[0]?.[0]==='happy'?'开心 🌻':Object.entries(data.moods).sort((a,b)=>b[1]-a[1])[0]?.[0]==='calm'?'平静 ☁️':'闪光 ✨'}，你一共记录了${data.recordDays}天。`}
          gardenGrowth={`${data.garden.plantName}正在${data.garden.growthStage}，你为它积攒了${data.garden.energyGained}份能量。`}/>
      </ShareCard>
    </main>
  );
}
