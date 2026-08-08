"use client";
import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PiggyBank, Plus, ArrowLeft, DollarSign } from "lucide-react";
import Link from "next/link";

interface SavingsGoal { id:string; title:string; target:number; saved:number; icon:string; linkedWish:string; }
const quickAmounts = [10,50,100,200,500];

// ====== 金币雨 ======
function CoinRain({ active }: { active: boolean }) {
  const [coins,setCoins]=useState<{id:number;x:number;delay:number}[]>([]);const idRef=useRef(0);
  useEffect(()=>{if(!active){setCoins([]);return}const i=setInterval(()=>{idRef.current+=1;setCoins(p=>[...p.slice(-8),{id:idRef.current,x:Math.random()*100,delay:Math.random()*.3}])},200);return ()=>clearInterval(i)},[active]);
  return <div className="fixed inset-0 pointer-events-none overflow-hidden z-50"><AnimatePresence>{coins.map(c=><motion.div key={c.id} initial={{opacity:1,y:-20,left:`${c.x}%`,rotate:0,scale:1}} animate={{opacity:0,y:"80vh",rotate:360,scale:.5}} exit={{opacity:0}} transition={{duration:1.5+c.delay,ease:"easeIn"}} className="absolute top-0 text-2xl" style={{left:`${c.x}%`}}>🪙</motion.div>)}</AnimatePresence></div>;
}

function JarVisual({ fillPercent, isShaking }: { fillPercent:number; isShaking:boolean }) {
  const coins=Array.from({length:Math.min(Math.floor(fillPercent/10),8)},(_,i)=>i);
  return <motion.div animate={isShaking?{x:[-2,2,-2,2,-1,1,0]}:{y:[0,-2,0]}} transition={isShaking?{duration:.4}:{repeat:Infinity,duration:3}} className="relative w-32 h-40 mx-auto">
    <div className="absolute bottom-0 w-full h-36 bg-gradient-to-b from-champagne/30 to-champagne/10 rounded-b-3xl rounded-t-2xl border-2 border-champagne/30 shadow-glow-gold overflow-hidden backdrop-blur-sm">
      <motion.div initial={{height:0}} animate={{height:`${fillPercent}%`}} transition={{duration:1}} className="absolute bottom-0 w-full bg-gradient-to-t from-champagne/40 to-champagne/20">
        {coins.map(i=><motion.div key={i} animate={{y:[-1,1,-1],rotate:[0,5,-5,0]}} transition={{repeat:Infinity,duration:2+i*.3,delay:i*.1}} className="absolute text-lg" style={{left:`${15+(i%4)*20}%`,bottom:`${5+Math.floor(i/4)*18}%`}}>🪙</motion.div>)}
      </motion.div>
    </div>
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-champagne/20 rounded-t-xl border-2 border-champagne/20 border-b-0"/>
    <div className="absolute top-10 left-1/2 -translate-x-1/2 w-16 h-8 bg-white/10 rounded-lg border border-champagne/20 flex items-center justify-center"><span className="text-[10px] text-champagne font-medium">梦想罐</span></div>
  </motion.div>;
}

export default function WalletPage() {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal|null>(null);
  const [depositAmount, setDepositAmount] = useState(50);
  const [customAmount, setCustomAmount] = useState("");
  const [showDeposit, setShowDeposit] = useState(false);
  const [coinRain, setCoinRain] = useState(false);
  const [shakeJar, setShakeJar] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetch("/api/wallet").then(r=>r.json()).then(d=>{if(d.success&&d.data)setGoals(d.data.map((g:{id:string;title:string;target:number;saved:number;icon:string;linkedWishId:string})=>({id:g.id,title:g.title,target:g.target,saved:g.saved,icon:g.icon,linkedWish:g.linkedWishId?"关联愿望":"为未来存一点"})))}).catch(()=>{}).finally(()=>setLoading(false)) },[]);

  const totalSaved = goals.reduce((s,g)=>s+g.saved,0);
  const totalTarget = goals.reduce((s,g)=>s+g.target,0);
  const totalPercent = Math.min(Math.round((totalSaved/totalTarget)*100),100);

  const handleDeposit = useCallback(async () => {
    if(!selectedGoal) return;
    const amt = customAmount?Number(customAmount):depositAmount;
    if(isNaN(amt)||amt<=0) return;
    setCoinRain(true);setShakeJar(true);
    try{
      const res=await fetch("/api/wallet",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({goalId:selectedGoal.id,amount:amt})});
      const data=await res.json();
      if(data.success&&data.data)setGoals(p=>p.map(g=>g.id===selectedGoal.id?{...g,saved:data.data.saved}:g))
    }catch{setGoals(p=>p.map(g=>g.id===selectedGoal.id?{...g,saved:Math.min(g.saved+amt,g.target)}:g))}
    setTimeout(()=>{setCoinRain(false);setShakeJar(false)},2000);
    setShowDeposit(false);setCustomAmount("");
  },[selectedGoal,depositAmount,customAmount]);

  return (
    <main className="min-h-screen pb-32 pt-8 px-5 bg-gradient-to-b from-[#241845] via-[#1B1238]">
      <CoinRain active={coinRain}/>
      <header className="flex items-center justify-between mb-4">
        <Link href="/wishes" className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"><ArrowLeft size={18} className="text-gray-400"/></Link>
        <span className="text-xs text-champagne font-medium bg-champagne/10 px-3 py-1 rounded-full border border-champagne/20">梦想钱包</span><div className="w-9"/>
      </header>

      <motion.section initial={{opacity:0,scale:.95}} animate={{opacity:1,scale:1}} className="relative w-full bg-gradient-to-br from-champagne/5 via-transparent to-sakura/5 backdrop-blur-2xl rounded-card border border-white/10 shadow-soft p-6 mb-6 text-center overflow-hidden">
        <motion.div animate={{y:[-3,3,-3],opacity:[.5,1,.5]}} transition={{repeat:Infinity,duration:4}} className="absolute top-4 right-6 text-xl">✨</motion.div>
        <JarVisual fillPercent={totalPercent} isShaking={shakeJar}/>
        <motion.h1 initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.4}} className="text-lg font-semibold text-white mt-3">你已经攒了 ¥{totalSaved.toLocaleString()}</motion.h1>
        <p className="text-xs text-gray-500 mt-1">距离目标还差 ¥{(totalTarget-totalSaved).toLocaleString()}</p>
        <div className="mt-4 max-w-xs mx-auto">
          <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden"><motion.div initial={{width:0}} animate={{width:`${totalPercent}%`}} transition={{delay:.6,duration:1.2}} className="h-full bg-gradient-to-r from-champagne via-sakura to-champagne rounded-full"/></div>
          <span className="text-[10px] text-champagne mt-1 inline-block">{totalPercent}%</span>
        </div>
      </motion.section>

      <section className="space-y-3 mb-6"><p className="text-xs font-medium text-gray-500 mb-2 ml-1 tracking-wide">我的梦想罐</p>
        {goals.map((goal,i)=>{const pct=Math.round((goal.saved/goal.target)*100);const done=goal.saved>=goal.target;
          return <motion.div key={goal.id} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.2+i*.1}} whileHover={{scale:1.01,y:-2}} className="p-4 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-card hover:shadow-soft transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3"><motion.div animate={{rotate:[0,5,-5,0]}} transition={{repeat:Infinity,duration:4,delay:i*.5}} className="w-10 h-10 rounded-xl bg-champagne/10 flex items-center justify-center text-xl border border-champagne/20">{goal.icon}</motion.div>
                <div><h3 className="text-sm font-medium text-gray-200">{goal.title}</h3><p className="text-[11px] text-gray-500">关联愿望：{goal.linkedWish}</p></div></div>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${done?"bg-sage/10 text-sage border border-sage/20":"bg-champagne/10 text-champagne border border-champagne/20"}`}>{done?"已达成 ✨":`${pct}%`}</span>
            </div>
            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden mb-2"><motion.div initial={{width:0}} animate={{width:`${pct}%`}} transition={{delay:.4+i*.1,duration:1}} className={`h-full rounded-full ${done?"bg-gradient-to-r from-sage to-champagne":"bg-gradient-to-r from-champagne to-sakura"}`}/></div>
            <div className="flex justify-between items-center"><span className="text-[10px] text-gray-500">¥{goal.saved.toLocaleString()}/¥{goal.target.toLocaleString()}</span>{!done&&<button onClick={()=>{setSelectedGoal(goal);setShowDeposit(true)}} className="px-3 py-1.5 bg-champagne/10 text-champagne rounded-full text-[10px] font-medium flex items-center gap-1 hover:bg-champagne/20 transition-colors border border-champagne/20"><Plus size={12}/>存入</button>}</div>
          </motion.div>})}
      </section>

      <AnimatePresence>{showDeposit&&selectedGoal&&<motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 flex items-end justify-center" onClick={()=>setShowDeposit(false)}>
        <motion.div initial={{y:"100%"}} animate={{y:0}} exit={{y:"100%"}} transition={{type:"spring",damping:25,stiffness:300}} onClick={e=>e.stopPropagation()} className="w-full max-w-md bg-[#2A1A4A] rounded-t-card shadow-2xl p-6 pb-10 border border-white/10 border-b-0">
          <div className="w-10 h-1 bg-white/10 rounded-full mx-auto mb-4"/>
          <h3 className="text-sm font-semibold text-white mb-1">存入「{selectedGoal.title}」</h3>
          <p className="text-xs text-gray-500 mb-5">还差 ¥{(selectedGoal.target-selectedGoal.saved).toLocaleString()}</p>
          <div className="grid grid-cols-5 gap-2 mb-4">{quickAmounts.map(a=><button key={a} onClick={()=>{setDepositAmount(a);setCustomAmount("")}} className={`py-2.5 rounded-xl text-xs font-medium transition-all border ${depositAmount===a&&!customAmount?"bg-champagne/20 text-champagne border-champagne/30":"bg-white/5 text-gray-400 border-white/5 hover:bg-white/10"}`}>¥{a}</button>)}</div>
          <div className="relative mb-6"><input type="number" value={customAmount} onChange={e=>{setCustomAmount(e.target.value);if(e.target.value)setDepositAmount(0)}} placeholder="自定义金额" className="w-full p-3 pl-8 bg-white/5 rounded-xl border border-white/10 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-champagne/50"/><DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"/></div>
          <button onClick={handleDeposit} className="w-full py-3.5 bg-champagne/20 text-champagne border border-champagne/30 rounded-full text-sm font-semibold shadow-glow-gold hover:bg-champagne/30 transition-colors flex items-center justify-center gap-2"><PiggyBank size={18}/>投入梦想罐 🪙</button>
          <p className="text-[10px] text-gray-500 text-center mt-3">每存一点，星星就会更亮一点。不着急，按自己的节奏来。</p>
        </motion.div>
      </motion.div>}</AnimatePresence>

      <section className="p-4 bg-champagne/5 rounded-2xl border border-champagne/20 flex items-start gap-3 backdrop-blur-xl">
        <motion.div animate={{scale:[1,1.05,1]}} transition={{repeat:Infinity,duration:3}} className="w-8 h-8 rounded-full bg-champagne/10 border border-champagne/30 flex items-center justify-center shrink-0 mt-0.5 text-champagne text-xs font-bold">光</motion.div>
        <div className="text-xs text-gray-300 leading-relaxed"><p className="font-medium text-white mb-0.5">小光悄悄说：</p>{totalSaved>0?`你已经攒下了 ¥${totalSaved.toLocaleString()}，每一枚硬币都是你留给未来的温柔。`:"攒下的不只是钱，是对自己未来的一份承诺。哪怕从一枚硬币开始，也很了不起。"}</div>
      </section>
    </main>
  );
}
