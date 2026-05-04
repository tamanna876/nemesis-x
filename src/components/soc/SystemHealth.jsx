import React from 'react';
import { Database, Zap, Cpu, Server, Activity } from 'lucide-react';

const HealthItem = ({ label, icon: Icon, status, color }) => (
  <div className="flex items-center justify-between group">
    <div className="flex items-center gap-3">
      <div className="p-1.5 bg-white/5 rounded-lg border border-white/10 group-hover:border-white/20 transition-colors">
        <Icon size={14} className="text-slate-400" />
      </div>
      <span className="text-xs font-medium text-slate-300">{label}</span>
    </div>
    <div className="flex items-center gap-2">
      <div className={`w-1.5 h-1.5 rounded-full bg-${color} animate-pulse`} />
      <span className={`text-[10px] font-bold text-${color} uppercase tracking-widest`}>{status}</span>
    </div>
  </div>
);

const UsageBar = ({ label, value, color }) => (
  <div className="space-y-2">
    <div className="flex justify-between items-end">
      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</span>
      <span className="text-[10px] font-black text-white">{value}%</span>
    </div>
    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
      <div 
        className={`h-full bg-${color} rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(var(--${color}-rgb),0.3)]`} 
        style={{ width: `${value}%` }}
      />
    </div>
  </div>
);

export default function SystemHealth() {
  return (
    <div className="glass p-6 border-white/5 h-full flex flex-col">
      <h3 className="text-sm font-black uppercase tracking-widest text-white mb-8">System Health</h3>

      <div className="space-y-4 mb-10 flex-grow">
        <HealthItem label="PostgreSQL" icon={Database} status="Healthy" color="neonGreen" />
        <HealthItem label="Redis" icon={Zap} status="Healthy" color="neonGreen" />
        <HealthItem label="WebSocket" icon={Activity} status="Healthy" color="neonGreen" />
        <HealthItem label="API Server" icon={Server} status="Healthy" color="neonGreen" />
        <HealthItem label="Anomaly Engine" icon={Cpu} status="Healthy" color="neonGreen" />
      </div>

      <div className="space-y-6 pt-6 border-t border-white/5">
        <UsageBar label="Disk Usage" value={42} color="neonYellow" />
        <UsageBar label="Memory Usage" value={58} color="neonGreen" />
        <UsageBar label="CPU Usage" value={34} color="neonGreen" />
      </div>
    </div>
  );
}
