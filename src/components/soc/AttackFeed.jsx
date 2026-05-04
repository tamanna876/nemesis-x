import React from 'react';
import { ShieldAlert, ShieldX, Ghost, Eye, Lock, MapPin } from 'lucide-react';

const AttackItem = ({ time, event, ip, location, risk, color }) => (
  <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-xl hover:bg-white/[0.04] transition-all group cursor-default">
    <div className="flex items-center gap-4">
      <span className="text-[10px] font-mono text-slate-500">{time}</span>
      <div className={`p-2 rounded-lg bg-${color}/10 border border-${color}/20`}>
        {risk === 'CRITICAL' ? <Ghost size={14} className={`text-${color}`} /> : 
         risk === 'BLOCKED' ? <ShieldX size={14} className={`text-${color}`} /> :
         <ShieldAlert size={14} className={`text-${color}`} />}
      </div>
      <div>
        <p className="text-xs font-bold text-white group-hover:text-neonGreen transition-colors">{event}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[10px] font-mono text-slate-500">{ip}</span>
          <div className="w-1 h-1 rounded-full bg-white/20" />
          <span className="text-[10px] text-slate-400 flex items-center gap-1">
            <MapPin size={8} /> {location}
          </span>
        </div>
      </div>
    </div>
    <div className={`px-3 py-1 rounded-full bg-${color}/10 border border-${color}/30`}>
      <span className={`text-[9px] font-black tracking-widest text-${color}`}>{risk}</span>
    </div>
  </div>
);

export default function AttackFeed({ events = [] }) {
  const demoEvents = [
    { time: '10:24:53', event: 'Failed login attempt', ip: '192.168.1.45', location: 'India', risk: 'HIGH RISK', color: 'neonRed' },
    { time: '10:24:31', event: 'Blocked IP address', ip: '45.77.23.12', location: 'Russia', risk: 'BLOCKED', color: 'neonRed' },
    { time: '10:24:10', event: 'Honeytrap accessed', ip: 'deception_vault_01', location: 'Singapore', risk: 'CRITICAL', color: 'neonRed' },
    { time: '10:23:45', event: 'Anomalous login detected', ip: '233.75.34.11', location: 'Brazil', risk: 'MEDIUM', color: 'neonYellow' },
    { time: '10:23:12', event: 'MFA failure', ip: '182.16.78.91', location: 'India', risk: 'MEDIUM', color: 'neonYellow' },
  ];

  return (
    <div className="glass p-6 border-white/5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-neonRed animate-pulse" />
          <h3 className="text-sm font-black uppercase tracking-widest text-white">Live Attack Feed</h3>
        </div>
        <button className="text-[10px] font-bold text-slate-500 hover:text-white uppercase tracking-widest transition-colors">View all -&gt;</button>
      </div>

      <div className="space-y-3 flex-grow overflow-y-auto no-scrollbar">
        {demoEvents.map((item, i) => (
          <AttackItem key={i} {...item} />
        ))}
      </div>
    </div>
  );
}
