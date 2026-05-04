import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function RiskScoreWidget({ score = 72 }) {
  const dashArray = 2 * Math.PI * 40;
  const dashOffset = dashArray - (dashArray * score) / 100;

  return (
    <div className="glass p-6 border-white/5 h-full flex flex-col justify-between group">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Risk Score</h3>
        <div className="p-1.5 bg-neonRed/10 rounded-lg border border-neonRed/20">
          <AlertTriangle size={14} className="text-neonRed animate-pulse" />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-5xl font-black text-white tracking-tighter mb-1">{score}</h2>
          <span className="text-[10px] font-black text-neonRed uppercase tracking-widest">High Risk</span>
        </div>

        <div className="relative w-24 h-24">
          <svg className="w-full h-full -rotate-90">
            <circle
              cx="48"
              cy="48"
              r="40"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-white/5"
            />
            <circle
              cx="48"
              cy="48"
              r="40"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className="text-neonRed neon-glow-red transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="w-12 h-12 rounded-full border border-white/5 bg-white/[0.02]" />
          </div>
        </div>
      </div>
      
      <div className="mt-6 pt-6 border-t border-white/5">
         <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-widest text-slate-500">
            <span>Critical Threshold</span>
            <span className="text-neonRed">85%</span>
         </div>
      </div>
    </div>
  );
}
