"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cloud, Camera, Check, Sparkles, Share2 } from "lucide-react";
import ShareCard, { DiaryShareContent } from "@/components/ShareCard";

const moodOptions = [
  { id:"happy", label:"开心 🌻", color:"bg-champagne/20 text-champagne", emoji:"🌻" },
  { id:"calm", label:"平静 ☁️", color:"bg-fogpurple/20 text-fogpurple", emoji:"☁️" },
  { id:"tired", label:"疲惫 🌧️", color:"bg-white/5 text-gray-300", emoji:"🌧️" },
  { id:"inspired", label:"闪光 ✨", color:"bg-sakura/20 text-sakura", emoji:"✨" },
];

function FloatingClouds() {
  return <div className="absolute inset-0 pointer-events-none overflow-hidden">
    {[{l:5,d:0,s:"text-xl"},{l:70,d:1.5,s:"text-sm"},{l:40,d:3,s:"text-lg"}].map((c,i)=><motion.div key={i} initial={{y:"80%",x:`${c.l}%`,opacity:0}} animate={{y:"-10%",opacity:[0,.3,.2,0]}} transition={{repeat:Infinity,duration:12+i*3,delay:c.d, ease:"linear"}} className={`absolute ${c.s} text-fogpurple/20`}>☁️</motion.div>)}
  </div>;
}

function SaveSparkles({ active }: { active: boolean }) {
  return <AnimatePresence>{active&&Array.from({length:6},(_,i)=>({id:i,x:30+(i%3)*20,delay:i*.08})).map(p=><motion.div key={p.id} initial={{opacity:1,y:0,x:0,scale:1}} animate={{opacity:0,y:-60,x:p.id%2===0?-30:30,scale:0}} exit={{opacity:0}} transition={{duration:1,delay:p.delay}} className="absolute bottom-10 text-sm pointer-events-none z-20" style={{left:`${p.x}%`}}>✨</motion.div>)}</AnimatePresence>;
}

export default function DiaryPage() {
  const [selectedMood, setSelectedMood] = useState("calm");
  const [content, setContent] = useState("");
  const [saved, setSaved] = useState(false);
  const [showSparkles, setShowSparkles] = useState(false);
  const [entries, setEntries] = useState<{id:string|number;mood:string;time:string;content:string;image?:string}[]>([]);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File|null>(null);
  const [imagePreview, setImagePreview] = useState<string|null>(null);
  const [showShare, setShowShare] = useState(false);
  const [lastMood, setLastMood] = useState({mood:"calm",content:"",date:""});

  useEffect(() => {
    fetch("/api/mood").then(r=>r.json()).then(d=>{
      if(d.success&&d.data) setEntries(d.data.map((m:{id:string;moodType:string;content:string;createdTime:string})=>({id:m.id,mood:`${moodOptions.find(o=>o.id===m.moodType)?.label||"心情"}时刻`,time:new Date(m.createdTime).toLocaleDateString("zh-CN",{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}),content:m.content})));
    }).catch(()=>{});
  }, []);

  const handleImagePick = (e:React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if(!file) return; setImageFile(file); const r=new FileReader(); r.onload=()=>setImagePreview(r.result as string); r.readAsDataURL(file);
  };

  const handleSave = async () => {
    if(!content.trim()||saving) return;
    setSaving(true); setShowSparkles(true);
    try {
      const res = await fetch("/api/mood",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({moodType:selectedMood,content:content.trim(),image:imagePreview?[imagePreview]:[]})});
      const data = await res.json();
      if(data.success){setSaved(true);setLastMood({mood:selectedMood,content:content.trim(),date:new Date().toLocaleDateString("zh-CN",{year:"numeric",month:"long",day:"numeric"})});setContent("");const mr=await fetch("/api/mood");const md=await mr.json();if(md.success&&md.data)setEntries(md.data.map((m:{id:string;moodType:string;content:string;createdTime:string})=>({id:m.id,mood:`${moodOptions.find(o=>o.id===m.moodType)?.label||"心情"}时刻`,time:new Date(m.createdTime).toLocaleDateString("zh-CN",{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}),content:m.content})))}
    }catch{setSaved(true);setContent("")}finally{setSaving(false);setTimeout(()=>{setSaved(false);setShowSparkles(false);setImageFile(null);setImagePreview(null)},3000)}
  };

  return (
    <main className="min-h-screen pb-32 pt-8 px-5 bg-gradient-to-b from-[#241845] via-[#1B1238] relative overflow-hidden">
      <FloatingClouds/>
      <motion.header initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} className="flex justify-between items-center mb-6 relative z-10">
        <div><span className="text-xs text-fogpurple font-medium tracking-wider uppercase">云朵信箱</span><h1 className="text-xl font-semibold text-white mt-0.5">记录今日微光 ☁️</h1></div>
        <motion.div whileHover={{scale:1.1,rotate:-10}} className="w-10 h-10 rounded-full bg-fogpurple/10 border border-fogpurple/30 flex items-center justify-center shadow-glow-purple"><Cloud className="text-fogpurple" size={20}/></motion.div>
      </motion.header>

      <motion.section initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} whileHover={{scale:1.01}} className="relative w-full bg-white/5 backdrop-blur-2xl rounded-card border border-white/10 shadow-card p-6 flex flex-col justify-between">
        <SaveSparkles active={showSparkles}/>
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-2">此刻的心情天空是什么颜色的？</label>
          <div className="grid grid-cols-4 gap-2 mb-4">
            {moodOptions.map(m=>(
              <motion.button key={m.id} whileHover={{scale:1.05}} whileTap={{scale:.95}} onClick={()=>setSelectedMood(m.id)}
                className={`py-2.5 px-3 rounded-xl text-xs font-medium transition-all border ${selectedMood===m.id?`${m.color} border-current shadow-sm scale-105`:"bg-white/5 text-gray-500 border-white/5 hover:bg-white/10"}`}>
                <motion.span animate={selectedMood===m.id?{rotate:[0,10,-10,0]}:{}} transition={{duration:.4}} className="inline-block">{m.label}</motion.span>
              </motion.button>
            ))}
          </div>
          <div className="relative">
            <textarea value={content} onChange={e=>setContent(e.target.value)} placeholder="留一句话给未来的自己吧。今天遇到了什么让你觉得温暖的小瞬间？" rows={6}
              className="w-full p-4 bg-white/5 rounded-2xl border border-white/10 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-fogpurple/50 resize-none leading-relaxed transition-all duration-300"/>
            <AnimatePresence>{!content&&<motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="absolute top-1 right-3 text-lg pointer-events-none">{moodOptions.find(m=>m.id===selectedMood)?.emoji}</motion.div>}</AnimatePresence>
          </div>
        </div>
        <AnimatePresence>{imagePreview&&<motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:"auto"}} exit={{opacity:0,height:0}} className="overflow-hidden"><div className="mt-3 relative inline-block"><img src={imagePreview} alt="preview" className="w-20 h-20 object-cover rounded-xl border border-white/20"/><button onClick={()=>{setImageFile(null);setImagePreview(null)}} className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-white/20 text-gray-300 flex items-center justify-center text-[10px] hover:bg-white/30">×</button></div></motion.div>}</AnimatePresence>
        <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/10">
          <label className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-300 bg-white/5 px-3 py-2 rounded-xl border border-white/10 transition-all cursor-pointer"><Camera size={16} className="text-sakura"/><span>{imagePreview?"更换照片":"添加一张照片"}</span><input type="file" accept="image/*" onChange={handleImagePick} className="hidden"/></label>
          <motion.button whileHover={content.trim()?{scale:1.05}:{}} whileTap={content.trim()?{scale:.95}:{}} onClick={handleSave} disabled={!content.trim()||saving}
            className={`py-2.5 px-6 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${content.trim()?"bg-fogpurple/20 text-fogpurple border border-fogpurple/30 shadow-glow-purple hover:bg-fogpurple/30":"bg-white/5 text-gray-500 cursor-not-allowed"}`}>
            <Check size={16}/><span>{saving?"收集中...":"收进云朵"}</span></motion.button>
        </div>
      </motion.section>

      <AnimatePresence>{saved&&<motion.div initial={{opacity:0,y:15,scale:.95}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:-10}} transition={{type:"spring",stiffness:300,damping:25}} className="mt-4 p-4 bg-sage/10 backdrop-blur-xl rounded-2xl border border-sage/30 flex items-center justify-between gap-3 text-xs shadow-card">
        <div className="flex items-center gap-3"><motion.div animate={{rotate:[0,15,-15,0]}} transition={{repeat:Infinity,duration:2}}><Sparkles size={18} className="shrink-0 text-sage"/></motion.div><span className="text-sage">太好啦，你的小花收到了一滴雨露 💧</span></div>
        <button onClick={()=>setShowShare(true)} className="shrink-0 px-3 py-1.5 bg-white/10 rounded-full text-[11px] text-sakura font-medium flex items-center gap-1 hover:bg-white/20 transition-colors border border-sakura/20"><Share2 size={12}/>分享</button>
      </motion.div>}</AnimatePresence>

      <section className="mt-6"><p className="text-xs font-medium text-gray-500 mb-3 ml-1 tracking-wide">最近收到的云朵</p>
        <div className="space-y-3">{entries.map((e,i)=><motion.div key={e.id} initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} transition={{delay:.3+i*.15}} whileHover={{scale:1.01,x:3}} className="p-4 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-card hover:shadow-soft transition-shadow"><div className="flex justify-between items-center mb-1.5"><span className="text-xs font-medium text-fogpurple">{e.mood}</span><span className="text-[10px] text-gray-500">{e.time}</span></div><p className="text-xs text-gray-300 line-clamp-2 leading-relaxed">{e.content}</p></motion.div>)}</div>
      </section>

      <ShareCard open={showShare} onClose={()=>setShowShare(false)} fileName="微光日记"><DiaryShareContent mood={lastMood.mood} content={lastMood.content} date={lastMood.date}/></ShareCard>
    </main>
  );
}
