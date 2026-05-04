import React from 'react';
import { Target, ShieldAlert, MapPin, Zap } from 'lucide-react';

export default function HoneytrapPanel({ alerts }) {
  if (alerts.length === 0) return null;

  return (
    <div className="glass neon-border-red p-6 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Target size={120} className="text-neonRed" />
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-3 text-neonRed mb-6 animate-pulse">
          <ShieldAlert size={20} />
          <h3 className="text-sm font-bold uppercase tracking-[0.3em]">Honeytrap Breach Detected</h3>
        </div>

        <div className="space-y-6">
          {alerts.map((alert, idx) => (
            <div key={idx} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Attacker IP</p>
                  <p className="text-sm font-mono text-white">{alert.ip_address}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Access Point</p>
                  <p className="text-sm text-white">/admin-vault/decoy-db</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[10px] bg-neonRed/10 border border-neonRed/20 p-2 rounded-lg text-neonRed font-bold uppercase tracking-widest">
                <Zap size={10} />
                Status: Decoy Protocol Active - Origin Tracking Initiated
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="absolute bottom-0 left-0 w-full h-1 bg-neonRed animate-pulse"></div>
    </div>
  );
}
