import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { ShieldCheck, Info, AlertTriangle, Fingerprint, Globe, Zap, Ghost } from 'lucide-react';

const StatBox = ({ label, value, trend, icon: Icon, color }) => (
  <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl">
    <div className="flex items-center gap-2 mb-2">
      <Icon size={14} className={`text-${color}`} />
      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</span>
    </div>
    <div className="flex items-baseline gap-2">
      <span className="text-xl font-black text-white">{value}</span>
      <span className={`text-[10px] font-bold ${trend.startsWith('+') ? 'text-neonGreen' : 'text-neonRed'}`}>{trend}</span>
    </div>
  </div>
);

export default function RiskCharts() {
  const donutData = [
    { name: 'Success', value: 25, color: '#10b981' },
    { name: 'Failed', value: 75, color: '#f43f5e' },
  ];

  return (
    <div className="glass p-6 border-white/5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-sm font-black uppercase tracking-widest text-white">Security Analytics</h3>
        <select className="bg-white/5 border border-white/10 rounded-lg text-[10px] font-bold text-slate-400 px-3 py-1.5 focus:outline-none">
          <option>Last 24 Hours</option>
          <option>Last 7 Days</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-10">
        {/* Line Chart Placeholder */}
        <div>
          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-6">Login Activity</h4>
          <div className="h-48 w-full flex items-end gap-2 relative">
            <div className="absolute inset-0 border-b border-white/10 flex flex-col justify-between pointer-events-none">
              <span className="text-[9px] text-slate-600 font-bold">2K</span>
              <span className="text-[9px] text-slate-600 font-bold">1.5K</span>
              <span className="text-[9px] text-slate-600 font-bold">1K</span>
              <span className="text-[9px] text-slate-600 font-bold">500</span>
              <span className="text-[9px] text-slate-600 font-bold">0</span>
            </div>
            {[20, 35, 25, 45, 60, 40, 55, 75, 45, 65, 80, 50, 40, 30].map((h, i) => (
              <div 
                key={i} 
                className="flex-1 bg-neonGreen/20 border-t-2 border-neonGreen rounded-t-sm group relative" 
                style={{ height: `${h}%` }}
              >
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-neonGreen text-black text-[9px] font-black px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {h * 20} REQS
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4">
            {['00:00', '06:00', '12:00', '18:00', '24:00'].map(t => (
              <span key={t} className="text-[9px] text-slate-600 font-bold tracking-widest">{t}</span>
            ))}
          </div>
        </div>

        {/* Donut Chart */}
        <div className="relative">
          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4">Success vs Failed</h4>
          <div className="h-48 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <p className="text-3xl font-black text-white leading-none">25%</p>
              <p className="text-[9px] font-bold text-neonGreen uppercase tracking-widest mt-1">Success</p>
            </div>
            <div className="absolute bottom-4 right-0 text-right">
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Total Attempts</p>
              <p className="text-xl font-black text-white">12,842</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-auto">
        <StatBox label="MFA Challenges" value="8,721" trend="+ 12.4%" icon={Fingerprint} color="neonGreen" />
        <StatBox label="Unique IPs" value="1,024" trend="+ 8.1%" icon={Globe} color="neonYellow" />
        <StatBox label="Anomalies Detected" value="39" trend="+ 28.6%" icon={Zap} color="neonYellow" />
        <StatBox label="Honeytrap Hits" value="7" trend="+ 40%" icon={Ghost} color="neonRed" />
      </div>
    </div>
  );
}
