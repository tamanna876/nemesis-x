import React from 'react';
import { 
  Shield, 
  LayoutDashboard, 
  Users, 
  Activity, 
  FileText, 
  Settings, 
  ShieldCheck, 
  Zap, 
  Share2, 
  Cpu, 
  LogOut,
  UserCheck,
  User,
  ChevronRight
} from 'lucide-react';

const NavItem = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-6 py-4 transition-all duration-300 group relative
      ${active ? 'text-neonGreen bg-neonGreen/5' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
  >
    {active && <div className="absolute left-0 top-0 bottom-0 w-1 bg-neonGreen neon-glow-green" />}
    <Icon size={18} className={`transition-transform duration-300 group-hover:scale-110 ${active ? 'neon-glow-green' : ''}`} />
    <span className="text-[11px] font-bold tracking-widest uppercase">{label}</span>
  </button>
);

export default function Sidebar({ activeTab, setActiveTab, onLogout }) {
  const items = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'sessions', icon: UserCheck, label: 'Sessions' },
    { id: 'monitor', icon: Activity, label: 'Threat Monitor' },
    { id: 'audit', icon: FileText, label: 'Logs & Audit' },
    { id: 'users', icon: Users, label: 'Users' },
    { id: 'roles', icon: ShieldCheck, label: 'Roles & Permissions' },
    { id: 'anomaly', icon: Zap, label: 'Anomaly Detection' },
    { id: 'webhooks', icon: Share2, label: 'Webhooks' },
    { id: 'health', icon: Cpu, label: 'System Health' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <aside className="fixed top-0 left-0 h-screen w-[240px] bg-[#020617] border-r border-white/5 flex flex-col z-50">
      <div className="p-8 flex items-center gap-3">
        <div className="p-2 bg-neonGreen/10 rounded-lg">
          <Shield className="text-neonGreen neon-glow-green" size={24} />
        </div>
        <h1 className="text-xl font-bold tracking-tighter text-white">NEMESIS<span className="text-neonGreen">-X</span></h1>
      </div>

      <nav className="flex-grow mt-4 overflow-y-auto no-scrollbar">
        {items.map((item) => (
          <NavItem
            key={item.id}
            icon={item.icon}
            label={item.label}
            active={activeTab === item.id}
            onClick={() => setActiveTab(item.id)}
          />
        ))}
      </nav>

      {/* Status & Profile Section in Sidebar Bottom */}
      <div className="p-3 mt-auto space-y-2 border-t border-white/5 bg-[#03081c]">
        {/* System Status Card */}
        <div className="p-3 bg-neonRed/5 border border-neonRed/20 rounded-xl">
           <div className="flex items-center gap-3 mb-2">
              <div className="p-1.5 bg-neonRed/10 rounded-lg">
                 <ShieldCheck size={16} className="text-neonRed neon-glow-red" />
              </div>
              <div>
                 <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">System Status</p>
                 <p className="text-[10px] font-black text-neonGreen uppercase tracking-tighter">Protected</p>
              </div>
           </div>
           <div className="flex items-center justify-between text-[8px] font-bold text-white uppercase tracking-widest pt-2 border-t border-white/5">
              <div className="flex items-center gap-1.5">
                 <div className="w-1.5 h-1.5 rounded-full bg-neonRed animate-pulse" />
                 <span>Panic Ready</span>
              </div>
              <ChevronRight size={10} className="text-slate-500" />
           </div>
        </div>

        {/* Profile Card */}
        <div className="p-3 bg-white/[0.02] border border-white/10 rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="relative">
              <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center border border-white/10">
                <User size={18} className="text-slate-500" />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-neonGreen rounded-full border-2 border-[#03081c]" />
            </div>
            <div className="overflow-hidden">
              <p className="text-[10px] font-black text-white uppercase tracking-tighter truncate">Super Admin</p>
              <p className="text-[7px] font-bold text-slate-500 uppercase tracking-widest truncate">superadmin@nemesis.local</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 pt-2 border-t border-white/5">
             <div className="w-1.5 h-1.5 rounded-full bg-neonGreen neon-glow-green" />
             <span className="text-[8px] font-black text-neonGreen uppercase tracking-widest">Online State</span>
          </div>
        </div>

        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 text-slate-500 hover:text-neonRed transition-all"
        >
          <LogOut size={14} />
          <span className="text-[9px] font-black tracking-widest uppercase">Terminate</span>
        </button>
      </div>
    </aside>
  );
}
