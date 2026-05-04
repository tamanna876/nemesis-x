import React from 'react';
import { MoreVertical, XCircle, ShieldCheck } from 'lucide-react';

const SessionRow = ({ user, ip, location, flag, device, risk, riskColor, time }) => (
  <tr className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
    <td className="py-4 px-6">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-black text-white group-hover:border-neonGreen/30 transition-colors">
          {user.charAt(0).toUpperCase()}
        </div>
        <span className="text-xs font-bold text-slate-300">{user}</span>
      </div>
    </td>
    <td className="py-4 px-6 text-[11px] font-mono text-slate-500">{ip}</td>
    <td className="py-4 px-6">
      <div className="flex items-center gap-2">
        <span className="text-lg">{flag}</span>
        <span className="text-xs font-medium text-slate-400">{location}</span>
      </div>
    </td>
    <td className="py-4 px-6 text-xs text-slate-400 font-medium">{device}</td>
    <td className="py-4 px-6">
      <span className={`px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-widest bg-${riskColor}/10 text-${riskColor} border border-${riskColor}/20`}>
        {risk}
      </span>
    </td>
    <td className="py-4 px-6 text-xs text-slate-500 font-medium">{time}</td>
    <td className="py-4 px-6">
      <div className="flex items-center gap-3">
        <button className="px-4 py-1.5 bg-neonRed/10 border border-neonRed/20 text-neonRed text-[10px] font-black uppercase rounded-lg hover:bg-neonRed hover:text-white transition-all">
          Terminate
        </button>
        <button className="text-slate-600 hover:text-white transition-colors">
          <MoreVertical size={16} />
        </button>
      </div>
    </td>
  </tr>
);

export default function SessionsTable({ sessions = [] }) {
  const demoSessions = [
    { user: 'john.doe@nemesis-x.local', ip: '103.125.45.67', location: 'Mumbai, India', flag: '🇮🇳', device: 'Windows 11 / Chrome', risk: 'HIGH', riskColor: 'neonRed', time: '10:24:53' },
    { user: 'admin@nemesis-x.local', ip: '45.77.23.12', location: 'Moscow, Russia', flag: '🇷🇺', device: 'Windows 10 / Firefox', risk: 'CRITICAL', riskColor: 'neonRed', time: '10:24:31' },
    { user: 'analyst@nemesis-x.local', ip: '151.101.65.12', location: 'Singapore', flag: '🇸🇬', device: 'macOS / Safari', risk: 'LOW', riskColor: 'neonGreen', time: '10:24:10' },
    { user: 'ops@nemesis-x.local', ip: '190.78.234.5', location: 'Sao Paulo, Brazil', flag: '🇧🇷', device: 'Ubuntu / Chrome', risk: 'MEDIUM', riskColor: 'neonYellow', time: '10:23:45' },
    { user: 'guest@nemesis-x.local', ip: '182.16.78.91', location: 'Delhi, India', flag: '🇮🇳', device: 'Android / Chrome', risk: 'MEDIUM', riskColor: 'neonYellow', time: '10:23:12' },
  ];

  return (
    <div className="glass border-white/5 overflow-hidden">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2">
          <ShieldCheck size={18} className="text-neonGreen" /> Active Sessions
        </h3>
        <span className="px-2 py-1 bg-white/5 rounded text-[10px] font-bold text-slate-500">{demoSessions.length} SESSIONS ACTIVE</span>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-white/[0.02]">
              <th className="py-4 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">User</th>
              <th className="py-4 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">IP Address</th>
              <th className="py-4 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Location</th>
              <th className="py-4 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Device</th>
              <th className="py-4 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Risk Score</th>
              <th className="py-4 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Last Active</th>
              <th className="py-4 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Action</th>
            </tr>
          </thead>
          <tbody>
            {demoSessions.map((session, i) => (
              <SessionRow key={i} {...session} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
