import React from 'react';
import { Users, ShieldAlert, UserCheck, ShieldClose, TrendingUp, TrendingDown } from 'lucide-react';

const StatCard = ({ label, value, trend, trendUp, icon: Icon, color, chartColor }) => (
  <div className="glass p-6 border-white/5 relative overflow-hidden group hover:border-white/10 transition-all duration-500">
    <div className="flex justify-between items-start mb-4">
      <div>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-1">{label}</p>
        <h3 className="text-3xl font-black text-white tracking-tighter">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl bg-${color}/10 border border-${color}/20 neon-glow-${color}`}>
        <Icon className={`text-${color}`} size={20} />
      </div>
    </div>
    
    <div className="flex items-center gap-2 mb-4">
      {trendUp ? <TrendingUp size={14} className="text-neonGreen" /> : <TrendingDown size={14} className="text-neonRed" />}
      <span className={`text-xs font-bold ${trendUp ? 'text-neonGreen' : 'text-neonRed'}`}>{trend}</span>
      <span className="text-[10px] text-slate-500 font-medium">from last 24h</span>
    </div>

    {/* Mini Sparkline Chart Placeholder */}
    <div className="h-10 w-full flex items-end gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
      {[40, 25, 35, 50, 45, 60, 55, 70, 65, 80].map((h, i) => (
        <div 
          key={i} 
          className={`flex-1 rounded-t-sm transition-all duration-700 bg-${color}`} 
          style={{ height: `${h}%`, opacity: 0.3 + (i * 0.07) }} 
        />
      ))}
    </div>
  </div>
);

export default function StatCards({ stats = {} }) {
  const demoStats = [
    { label: 'Total Logins', value: '12,842', trend: '+18.2%', trendUp: true, icon: Users, color: 'neonGreen' },
    { label: 'Failed Attempts', value: '1,327', trend: '+24.6%', trendUp: false, icon: ShieldAlert, color: 'neonRed' },
    { label: 'Active Sessions', value: '248', trend: '+6.4%', trendUp: true, icon: UserCheck, color: 'neonYellow' },
    { label: 'Blocked IPs', value: '86', trend: '+15.3%', trendUp: false, icon: ShieldClose, color: 'neonRed' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {demoStats.map((stat, i) => (
        <StatCard key={i} {...stat} />
      ))}
    </div>
  );
}
