import React, { useState, useEffect } from 'react';
import { useVault } from '../store/VaultContext';
import { io } from 'socket.io-client';
import { Activity, Shield, Terminal, Zap, Globe, Lock, Flame } from 'lucide-react';

// SOC Components
import Sidebar from './soc/Sidebar';
import Navbar from './soc/Navbar';
import StatCards from './soc/StatCards';
import AttackFeed from './soc/AttackFeed';
import RiskCharts from './soc/RiskCharts';
import SessionsTable from './soc/SessionsTable';
import ThreatMap from './soc/ThreatMap';
import SystemHealth from './soc/SystemHealth';
import RiskScoreWidget from './soc/RiskScoreWidget';

import { StatusCard, ProfileCard } from './soc/StatusWidgets';

export default function AdminDashboard() {
  const { logout } = useVault();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const newSocket = io('http://localhost:3000', { withCredentials: true });
    setSocket(newSocket);
    return () => newSocket.close();
  }, []);

  const handlePanic = () => {
    console.warn('PANIC MODE ACTIVATED');
    // Implement panic logic
  };

  const renderDashboard = () => (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Row: Stats & Risk */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 xl:col-span-10">
          <StatCards />
        </div>
        <div className="col-span-12 xl:col-span-2">
           <RiskScoreWidget score={72} />
        </div>
      </div>

      {/* Middle Row: Attack Feed, Analytics, Threat Map */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-3">
          <AttackFeed />
        </div>
        <div className="col-span-12 lg:col-span-6">
          <RiskCharts />
        </div>
        <div className="col-span-12 lg:col-span-3">
          <ThreatMap />
        </div>
      </div>

      {/* Bottom Row: Sessions & Health */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 xl:col-span-9">
          <SessionsTable />
        </div>
        <div className="col-span-12 xl:col-span-3">
          <SystemHealth />
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard': return renderDashboard();
      case 'sessions': return <div className="space-y-6 animate-fade-in"><SessionsTable /></div>;
      case 'monitor': return (
        <div className="grid grid-cols-12 gap-6 animate-fade-in">
          <div className="col-span-12 lg:col-span-4"><AttackFeed /></div>
          <div className="col-span-12 lg:col-span-8"><ThreatMap /></div>
        </div>
      );
      case 'audit': return <div className="space-y-6 animate-fade-in"><SessionsTable /></div>; // Reusing table for demo
      case 'health': return <div className="max-w-4xl animate-fade-in"><SystemHealth /></div>;
      case 'settings': return (
        <div className="glass p-12 max-w-2xl animate-fade-in border-white/5">
           <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-tighter">System Configuration</h3>
           <div className="space-y-6">
              <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/10">
                 <div>
                    <p className="text-xs font-bold text-white">Panic Protocol 0x-Lockdown</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Automatic triggers for high risk scores</p>
                 </div>
                 <div className="w-12 h-6 bg-neonGreen/20 border border-neonGreen/50 rounded-full relative">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-neonGreen rounded-full" />
                 </div>
              </div>
              <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/10">
                 <div>
                    <p className="text-xs font-bold text-white">Dark Mode Persistance</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Force system-wide OLED optimization</p>
                 </div>
                 <div className="w-12 h-6 bg-neonGreen/20 border border-neonGreen/50 rounded-full relative">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-neonGreen rounded-full" />
                 </div>
              </div>
           </div>
        </div>
      );
      default: return (
        <div className="flex flex-col items-center justify-center h-[60vh] glass border-white/5 opacity-50">
           <Terminal size={48} className="mb-4 text-neonGreen" />
           <h3 className="text-xl font-bold uppercase tracking-widest">{activeTab} module initialized</h3>
           <p className="text-xs text-slate-500 font-bold uppercase mt-2">Waiting for telemetry data from Nemesis-X core...</p>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 selection:bg-neonGreen/30 selection:text-white">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={logout} />
      
      <main className="pl-[240px]">
        <Navbar title={activeTab} onPanic={handlePanic} />
        
        <div className="pt-[100px] px-8 max-w-[1800px]">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
