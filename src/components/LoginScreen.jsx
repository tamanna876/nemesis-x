// src/components/LoginScreen.jsx
import React, { useState } from 'react';
import { useVault } from '../store/VaultContext';
import { Shield, Lock, User, Terminal, ChevronRight } from 'lucide-react';
import axios from 'axios';

export default function LoginScreen() {
  const { login } = useVault();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [booting, setBooting] = useState(true);
  const [bootLines, setBootLines] = useState([]);

  React.useEffect(() => {
    const lines = [
      '> INITIALIZING NEMESIS-X KERNEL...',
      '> MOUNTING SECURE_VAULT_V4...',
      '> CHECKING FIREWALL INTEGRITY: OK',
      '> SYNCING GLOBAL_THREAT_INTEL: OK',
      '> ESTABLISHING ENCRYPTED LINK...',
      '> ACCESS POINT READY.'
    ];
    let i = 0;
    const interval = setInterval(() => {
      setBootLines(prev => [...prev, lines[i]]);
      i++;
      if (i === lines.length) {
        clearInterval(interval);
        setTimeout(() => setBooting(false), 800);
      }
    }, 300);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      if (isRegistering) {
        await axios.post('/api/auth/register', { username, password });
        setIsRegistering(false);
        setError('Account created. Please log in.');
      } else {
        const res = await login(username, password);
        // Success handled by context
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Action Failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (booting) {
    return (
      <div className="min-h-screen w-full bg-[#000805] flex items-center justify-center p-6 font-mono text-[#00ff41]">
        <div className="w-full max-w-lg space-y-2">
          {bootLines.map((line, idx) => (
            <div key={idx} className="animate-pulse">{line}</div>
          ))}
          <div className="w-8 h-1 bg-[#00ff41] animate-bounce mt-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#0f172a] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
        style={{ 
          backgroundImage: 'radial-gradient(circle at 50% 50%, #00ff9f 0%, transparent 50%)',
          filter: 'blur(100px)'
        }}
      />
      
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-12">
          <div className="inline-flex p-4 bg-neonGreen/10 rounded-2xl border border-neonGreen/20 mb-6 neon-glow-green">
            <Shield className="text-neonGreen" size={40} />
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-white uppercase italic">
            NEMESIS<span className="text-neonGreen">-X</span>
          </h1>
          <p className="text-slate-400 font-mono text-[10px] tracking-[0.5em] mt-2 uppercase">
            {isRegistering ? 'Identity Initialization' : 'Secure Neural Access Point'}
          </p>
        </div>

        <div className="glass p-8 border-white/5 shadow-2xl relative overflow-hidden">
          {/* Scanline Effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-neonGreen/5 to-transparent h-20 -translate-y-full animate-[scanline_4s_linear_infinite] pointer-events-none" />

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            {error && (
              <div className={`p-3 border rounded-lg text-xs font-bold flex items-center gap-2 ${error.includes('created') ? 'bg-neonGreen/10 border-neonGreen/20 text-neonGreen' : 'bg-neonRed/10 border-neonRed/20 text-neonRed animate-shake'}`}>
                <Terminal size={14} /> {error.toUpperCase()}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Identity</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-neonGreen/50 transition-colors"
                  placeholder="Username"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Cipher Key</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-neonGreen/50 transition-colors"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-neonGreen text-black font-black uppercase tracking-widest py-4 rounded-xl flex items-center justify-center gap-2 hover:shadow-[0_0_20px_rgba(0,255,159,0.4)] transition-all disabled:opacity-50 group"
            >
              {isSubmitting ? 'Establishing...' : isRegistering ? 'Initialize Identity' : 'Establish Connection'}
              <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              type="button"
              onClick={() => { setIsRegistering(!isRegistering); setError(''); }}
              className="w-full text-[10px] font-bold text-slate-500 uppercase tracking-widest hover:text-neonGreen transition-colors"
            >
              {isRegistering ? 'Already have an identity? Access here' : 'New operator? Initialize identity'}
            </button>
          </form>
        </div>

        <div className="mt-12 flex justify-between px-2">
          <div className="flex items-center gap-2 text-slate-600">
            <div className="w-1.5 h-1.5 rounded-full bg-neonGreen" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Server: Active</span>
          </div>
          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">v4.0.9-Stable</span>
        </div>
      </div>
    </div>
  );

}
