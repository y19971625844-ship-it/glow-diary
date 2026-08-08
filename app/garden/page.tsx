"use client";
import React, { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Droplets, Sun } from "lucide-react";

const PLANT_STAGES = [
  { min:0, max:30, emoji:"🌱", name:"小种子", desc:"一颗小种子，正在土壤里安静等待 🌱", color:"from-amber-500/10 to-sage/10" },
  { min:31, max:70, emoji:"🌿", name:"嫩芽", desc:"抽出了第一片嫩叶，在微光下轻轻摇摆 🌿", color:"from-sage/10 to-sakura/10" },
  { min:71, max:100, emoji:"🌸", name:"向阳花", desc:"开出了第一朵花，空间里充满了温柔的能量 🌸", color:"from-sakura/20 to-champagne/20" },
];
function getPlantStage(e: number) { return PLANT_STAGES.find(s=>e>=s.min&&e<=s.max)||PLANT_STAGES[0]; }

function WaterDrops({ active }: { active: boolean }) {
  const drops = Array.from({length:5},(_,i)=>({id:i,left:30+(i%3)*20,delay:i*.12}));
  return <AnimatePresence>{active&&drops.map(d=><motion.div key={d.id} initial={{opacity:1,y:-40,scale:1}} animate={{opacity:0,y:80,scale:.3}} transition={{duration:.7,delay:d.delay,ease:"easeIn"}} className="absolute top-0 text-lg pointer-events-none z-20" style={{left:`${d.left}%`}}>💧</motion.div>)}</AnimatePresence>;
}

function EvolveParticles({ active }: { active: boolean }) {
  return <AnimatePresence>{active&&Array.from({length:8},(_,i)=>({id:i,angle:(i/8)*360,delay:i*.06})).map(p=><motion.div key={p.id} initial={{opacity:1,scale:1,x:0,y:0}} animate={{opacity:0,scale:0,x:Math.cos((p.angle*Math.PI)/180)*80,y:Math.sin((p.angle*Math.PI)/180)*80}} exit={{opacity:0}} transition={{duration:.8,delay:p.delay}} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-lg pointer-events-none z-30">✨</motion.div>)}</AnimatePresence>;
}

export default function GardenPage() {
  const [gardenData, setGardenData] = useState({ energy:45, maxEnergy:100, companions:["小橘猫 (正在午睡 🐱)"] });
  const [wateredToday, setWateredToday] = useState(false);
  const [showDrops, setShowDrops] = useState(false);
  const [plantBounce, setPlantBounce] = useState(false);
  const [showEvolve, setShowEvolve] = useState(false);
  const stage = useMemo(() => getPlantStage(gardenData.energy), [gardenData.energy]);

  const handleWater = useCallback(async () => {
    if (wateredToday) return;
    setShowDrops(true); setPlantBounce(true); setWateredToday(true);
    try {
      const res = await fetch("/api/garden", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({action:"water"}) });
      const data = await res.json();
      const newEnergy = data.success&&data.data ? data.data.energyLife : Math.min(gardenData.maxEnergy, gardenData.energy+15);
      if (getPlantStage(newEnergy).name !== stage.name) { setShowEvolve(true); setTimeout(()=>setShowEvolve(false), 1500); }
      setGardenData(p=>({...p,energy:newEnergy}));
    } catch {
      const ne = Math.min(gardenData.maxEnergy, gardenData.energy+15);
      if (getPlantStage(ne).name !== stage.name) { setShowEvolve(true); setTimeout(()=>setShowEvolve(false), 1500); }
      setGardenData(p=>({...p,energy:ne}));
    }
    setTimeout(()=>{setShowDrops(false);setPlantBounce(false)},1000);
  }, [wateredToday, gardenData.energy, gardenData.maxEnergy, stage.name]);

  return (
    <main className="min-h-screen pb-32 pt-8 px-5 bg-gradient-to-b from-[#1A3328] via-[#1B1238] transition-colors duration-1000">
      <motion.header initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} className="flex justify-between items-center mb-6">
        <div><span className="text-xs text-sage font-medium tracking-wider uppercase">生生不息的小世界</span><h1 className="text-xl font-semibold text-white mt-0.5">我的微光花园 🌻</h1></div>
        <motion.div whileHover={{scale:1.1,rotate:15}} className="w-10 h-10 rounded-full bg-sage/10 border border-sage/30 flex items-center justify-center shadow-glow"><Sparkles className="text-sage" size={20}/></motion.div>
      </motion.header>

      <motion.section initial={{opacity:0,scale:.97}} animate={{opacity:1,scale:1}} transition={{duration:.6}}
        className="relative w-full h-[380px] bg-white/5 backdrop-blur-2xl rounded-card border border-white/10 shadow-soft p-6 flex flex-col justify-between overflow-hidden">
        <motion.div animate={{y:[-5,5,-5],opacity:[.4,.7,.4]}} transition={{repeat:Infinity,duration:4}} className="absolute top-6 right-8 text-lg pointer-events-none z-10">🦋</motion.div>
        <motion.div animate={{y:[0,-8,0],opacity:[.3,.6,.3]}} transition={{repeat:Infinity,duration:3.5,delay:1}} className="absolute top-20 left-6 text-lg pointer-events-none z-10">🌿</motion.div>
        <WaterDrops active={showDrops} /><EvolveParticles active={showEvolve} />
        <div className="absolute top-3 left-6 flex items-center gap-1.5 px-3 py-1 bg-white/5 rounded-full text-xs text-sage border border-sage/20 z-10"><Sun size={14} className="text-champagne animate-spin-slow"/> 今日空气湿度适宜</div>

        <div className="my-auto flex flex-col items-center justify-center text-center">
          <motion.div key={stage.name} initial={{scale:0}} animate={plantBounce?{scale:[1,1.15,1],rotate:[0,-5,5,-3,0]}:{scale:1,y:[-3,3,-3]}} transition={plantBounce?{duration:.6}:{repeat:Infinity,duration:4}}
            className={`w-32 h-32 bg-gradient-to-br ${stage.color} rounded-full flex items-center justify-center mb-4 shadow-glow border border-current/10 relative`}>
            <div className="absolute inset-0 rounded-full bg-champagne/5 animate-breathe"/>
            <motion.span animate={showEvolve?{rotate:[0,180,360]}:{rotate:[-3,3,-3]}} transition={showEvolve?{duration:1}:{repeat:Infinity,duration:3}} className="text-5xl relative z-10">{stage.emoji}</motion.span>
          </motion.div>
          <AnimatePresence mode="wait"><motion.div key={stage.name} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-10}}><h2 className="text-base font-medium text-white">{stage.name}</h2><p className="text-xs text-sage font-medium mt-1 bg-sage/10 px-3 py-1 rounded-full">{stage.desc}</p></motion.div></AnimatePresence>
        </div>

        <div className="space-y-1.5 pt-3 border-t border-white/10">
          <div className="flex justify-between items-center text-xs text-gray-400"><span>生命能量积累</span><span className="font-medium text-gray-200">{gardenData.energy}/{gardenData.maxEnergy}</span></div>
          <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden"><motion.div initial={{width:0}} animate={{width:`${(gardenData.energy/gardenData.maxEnergy)*100}%`}} transition={{duration:.8}} className="h-full bg-gradient-to-r from-sage to-sakura rounded-full"/></div>
        </div>
      </motion.section>

      <section className="mt-6 flex gap-3">
        <motion.button whileHover={!wateredToday?{scale:1.02}:{}} whileTap={!wateredToday?{scale:.95}:{}} onClick={handleWater} disabled={wateredToday}
          className={`flex-1 py-3.5 px-4 rounded-full flex items-center justify-center gap-2 text-sm font-medium transition-all ${wateredToday?"bg-white/5 text-gray-500 cursor-not-allowed":"bg-sage/20 text-sage hover:bg-sage/30 shadow-glow border border-sage/30"}`}>
          <Droplets size={18}/>{wateredToday?"今天已经浇过水啦 💧":"给小植物浇一滴雨露 🌧️"}</motion.button>
      </section>

      <motion.section initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:.2}} className="mt-6">
        <p className="text-xs font-medium text-gray-500 mb-3 ml-1 tracking-wide">花园里的温暖陪伴</p>
        <motion.div whileHover={{scale:1.01}} className="p-4 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-card flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div animate={{rotate:[0,5,-5,0]}} transition={{repeat:Infinity,duration:4}} className="w-10 h-10 rounded-xl bg-champagne/10 flex items-center justify-center text-xl border border-champagne/20">🐱</motion.div>
            <div><h3 className="text-sm font-medium text-gray-200">小橘猫</h3><p className="text-[11px] text-gray-500">因为你连续3天记录心情而来到这里</p></div>
          </div>
          <motion.span animate={{scale:[1,1.03,1]}} transition={{repeat:Infinity,duration:2}} className="text-xs text-champagne font-medium bg-champagne/10 px-2.5 py-1 rounded-full border border-champagne/20">陪伴中</motion.span>
        </motion.div>
      </motion.section>

      <motion.section initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:.3}} className="mt-6 p-4 bg-sage/5 rounded-2xl border border-sage/20 flex items-start gap-3 backdrop-blur-xl">
        <motion.div animate={{scale:[1,1.05,1]}} transition={{repeat:Infinity,duration:3}} className="w-8 h-8 rounded-full bg-sage/20 border border-sage/30 flex items-center justify-center shrink-0 mt-0.5 text-sage text-xs font-bold">🌱</motion.div>
        <div className="text-xs text-gray-300 leading-relaxed"><p className="font-medium text-white mb-0.5">小光悄悄说：</p>"植物和人一样，不需要急着长大。按照自己的节奏，慢慢发芽也很好。"</div>
      </motion.section>
    </main>
  );
}
