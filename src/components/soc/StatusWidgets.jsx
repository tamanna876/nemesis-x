import React from 'react';
import { ShieldCheck, ChevronRight, User } from 'lucide-react';

export const StatusCard = () => (
  <div className="glass p-6 border-neonRed/30 bg-neonRed/5 relative overflow-hidden group">
    <div className="flex items-center gap-4 mb-6">
      <div className="p-3 bg-neonRed/10 rounded-2xl border border-neonRed/20">
        <ShieldCheck size={28} className="text-neonRed neon-glow-red" />
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">System Status</p>
        <p className="text-xl font-black text-neonGreen neon-glow-green uppercase tracking-tighter">Protected</p>
      </div>
    </div>
    
    <div className="flex items-center justify-between pt-4 border-t border-white/5 cursor-pointer hover:bg-white/5 transition-colors -mx-6 px-6">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-neonRed animate-pulse" />
        <span className="text-[10px] font-bold text-white uppercase tracking-widest">Panic Mode Ready</span>
      </div>
      <ChevronRight size={14} className="text-slate-500" />
    </div>
  </div>
);

export const ProfileCard = () => (
  <div className="glass p-6 border-white/5 bg-white/[0.02]">
    <div className="flex items-center gap-4 mb-6">
      <div className="relative">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 flex items-center justify-center overflow-hidden">
           <User size={32} className="text-slate-500" />
        </div>
        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-neonGreen rounded-full border-4 border-[#020617]" />
      </div>
      <div>
        <h4 className="text-sm font-black text-white uppercase tracking-tighter">Super Admin</h4>
        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">superadmin@nemesis-x.local</p>
      </div>
    </div>
    
    <div className="flex items-center gap-2">
       <div className="w-2 h-2 rounded-full bg-neonGreen neon-glow-green" />
       <span className="text-[10px] font-black text-neonGreen uppercase tracking-widest">Online</span>
    </div>
  </div>
);
