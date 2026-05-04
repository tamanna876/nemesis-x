import React, { useState } from 'react';
import { Bell, Search, Flame, AlertCircle, ChevronDown, User } from 'lucide-react';

export default function Navbar({ title, onPanic }) {
  const [showPanicModal, setShowPanicModal] = useState(false);

  return (
    <header className="fixed top-0 right-0 left-[240px] h-[80px] bg-[#020617]/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-8 z-40">
      <div className="flex flex-col">
        <h2 className="text-xl font-black tracking-tighter text-white uppercase italic">{title}</h2>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Real-time overview of your security environment</p>
      </div>

      <div className="flex-grow max-w-md mx-8 relative hidden lg:block">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
        <input 
          type="text" 
          placeholder="Search anything..." 
          className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-12 pr-16 text-xs text-white focus:outline-none focus:border-neonGreen/30 transition-all"
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-1">
          <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[9px] text-slate-400 font-bold">CTRL</kbd>
          <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[9px] text-slate-400 font-bold">/</kbd>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative cursor-pointer group">
          <div className="p-2 bg-white/5 rounded-xl border border-white/10 group-hover:bg-white/10 transition-colors">
            <Bell size={20} className="text-slate-400 group-hover:text-white" />
          </div>
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-neonRed text-[10px] flex items-center justify-center rounded-full text-white font-black border-2 border-[#020617] animate-pulse">7</span>
        </div>

        <div className="flex items-center gap-4 pl-6 border-l border-white/10">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-black text-white uppercase tracking-tighter">Super Admin</p>
            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Administrator</p>
          </div>
          <div className="relative group cursor-pointer">
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/10 group-hover:border-neonGreen/50 transition-colors bg-white/5 flex items-center justify-center">
              <User size={20} className="text-slate-400" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-neonGreen rounded-full border-2 border-[#020617]" />
          </div>
          <ChevronDown size={14} className="text-slate-500" />
        </div>

        <button 
          onClick={() => setShowPanicModal(true)}
          className="ml-4 p-2 bg-neonRed/10 border border-neonRed/30 rounded-xl text-neonRed hover:bg-neonRed hover:text-white transition-all neon-glow-red animate-pulse"
        >
          <Flame size={20} />
        </button>
      </div>

      {showPanicModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl flex items-center justify-center z-[100] p-4">
          <div className="glass p-10 max-w-md w-full border-neonRed/50 shadow-[0_0_100px_rgba(255,59,59,0.2)]">
            <div className="flex items-center gap-6 text-neonRed mb-8">
              <div className="p-4 bg-neonRed/10 rounded-2xl border border-neonRed/20">
                <AlertCircle size={40} className="animate-bounce" />
              </div>
              <div>
                <h3 className="text-3xl font-black uppercase tracking-tighter">Emergency</h3>
                <p className="text-[10px] font-bold text-neonRed/70 uppercase tracking-widest">Protocol 0x-Lockdown</p>
              </div>
            </div>
            <p className="text-slate-300 mb-10 leading-relaxed text-sm font-medium">
              Initiating <span className="text-neonRed font-black underline">PANIC MODE</span> will instantly terminate all active sessions, invalidate every token, and trigger a global system freeze.
              <br/><br/>
              Authorization required. Proceed?
            </p>
            <div className="flex gap-4">
              <button onClick={() => setShowPanicModal(false)} className="flex-1 py-4 bg-white/5 border border-white/10 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-white/10 transition-all">Abort</button>
              <button onClick={() => { onPanic(); setShowPanicModal(false); }} className="flex-1 py-4 bg-neonRed text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-neonRed/20 hover:scale-[1.02] transition-all">Execute</button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
