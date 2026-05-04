import React from 'react';
import { Globe, Maximize2 } from 'lucide-react';

export default function ThreatMap() {
  const attackZones = [
    { top: '35%', left: '15%', size: '30px' }, // NA
    { top: '38%', left: '48%', size: '25px' }, // EU
    { top: '45%', left: '75%', size: '35px' }, // ASIA
    { top: '65%', left: '25%', size: '20px' }, // SA
    { top: '72%', left: '82%', size: '18px' }, // AUS
  ];

  return (
    <div className="glass p-6 border-white/5 h-full flex flex-col group relative overflow-hidden">
      <div className="flex items-center justify-between mb-4 z-10">
        <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2">
          <Globe size={18} className="text-neonRed" /> Threat Map
        </h3>
        <button className="p-2 bg-white/5 rounded-lg border border-white/10 text-slate-500 hover:text-white transition-all">
          <Maximize2 size={14} />
        </button>
      </div>

      <div className="relative flex-grow bg-[#020617]/50 rounded-2xl overflow-hidden border border-white/5 min-h-[250px]">
        {/* Real World Map Path (Simplified) */}
        <svg viewBox="0 0 1000 500" className="w-full h-full opacity-30 fill-slate-700">
          <path d="M123.6,128.5c-4.4,0-8.8,0.8-12.8,2.5c-4,1.7-7.4,4.2-10,7.3c-2.6,3.1-4.4,6.7-5.3,10.6c-0.9,3.9-0.8,8,0.3,12c1.1,4,3.2,7.7,6.1,10.7c2.9,3,6.5,5.2,10.5,6.5c4,1.3,8.3,1.6,12.6,0.9s8.3-2.3,11.8-4.7s6.4-5.5,8.4-9.1s3-7.7,2.9-11.8s-1.2-8.1-3.4-11.7s-5.4-6.6-9.3-8.6S128.1,128.5,123.6,128.5z M235.8,110.4c-4.5,0-8.9,1.1-12.7,3.2c-3.8,2.1-6.9,5.2-9,8.9s-3.2,7.9-3.2,12.3c0,4.4,1,8.6,3,12.3c2,3.7,5,6.8,8.7,9s7.9,3.4,12.3,3.4c4.4,0,8.7-1,12.4-2.9s6.8-4.7,9.1-8.2s3.6-7.5,3.9-11.8c0.3-4.3-0.5-8.6-2.3-12.5s-4.6-7.3-8.2-9.7S240.2,110.4,235.8,110.4z" />
          {/* Detailed Continents (Simplified paths) */}
          <path d="M150,120 L250,120 L280,250 L180,320 L80,250 Z" /> {/* NA */}
          <path d="M220,320 L300,330 L280,480 L200,420 Z" /> {/* SA */}
          <path d="M420,100 L850,100 L920,350 L520,380 L420,250 Z" /> {/* Eurasia */}
          <path d="M480,280 L620,280 L650,450 L500,480 Z" /> {/* Africa */}
          <path d="M800,380 L920,380 L950,480 L820,480 Z" /> {/* Australia */}
        </svg>

        {/* Improved Pulse Effect */}
        {attackZones.map((zone, i) => (
          <React.Fragment key={i}>
            <div 
              className="absolute rounded-full bg-neonRed/30 blur-2xl animate-pulse"
              style={{ top: zone.top, left: zone.left, width: zone.size, height: zone.size }}
            />
            <div 
              className="absolute w-2 h-2 rounded-full bg-neonRed shadow-[0_0_15px_#f43f5e] z-10"
              style={{ 
                top: `calc(${zone.top} + ${parseInt(zone.size)/2}px)`, 
                left: `calc(${zone.left} + ${parseInt(zone.size)/2}px)`
              }}
            />
          </React.Fragment>
        ))}

        {/* Scan line */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-neonRed/5 to-transparent h-4 w-full animate-scan pointer-events-none" />
      </div>

      <div className="mt-4 flex items-center justify-between">
         <div className="flex gap-4">
            <div className="flex items-center gap-2">
               <div className="w-1.5 h-1.5 rounded-full bg-neonRed shadow-[0_0_5px_#f43f5e]" />
               <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Live Attack</span>
            </div>
         </div>
         <span className="text-[9px] font-black text-white bg-neonRed/20 px-2 py-0.5 rounded border border-neonRed/30 tracking-tighter">GLOBAL TELEMETRY</span>
      </div>
    </div>
  );
}
