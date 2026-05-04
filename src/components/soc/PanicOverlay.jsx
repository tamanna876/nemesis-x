import React from 'react';
import { motion } from 'framer-motion';
import { Lock, ShieldAlert } from 'lucide-react';

export default function PanicOverlay({ active }) {
  if (!active) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center pointer-events-auto">
      {/* Red Pulse Background */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-red-950/90 backdrop-blur-xl"
      />

      <div className="relative text-center space-y-8 p-12">
        <motion.div
          animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="mx-auto w-24 h-24 bg-neonRed/20 rounded-full border-4 border-neonRed flex items-center justify-center shadow-[0_0_50px_rgba(255,59,59,0.5)]"
        >
          <Lock size={48} className="text-neonRed" />
        </motion.div>

        <div className="space-y-4">
          <motion.h2 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-6xl font-black tracking-tighter text-white uppercase italic"
          >
            Vault Locked
          </motion.h2>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            className="h-1 bg-neonRed mx-auto"
          />
          <p className="text-neonRed font-mono font-bold tracking-[0.5em] animate-pulse">
            LOCKDOWN_SEQUENCE_ACTIVE_0X9F
          </p>
        </div>

        <div className="glass p-6 border-neonRed/30 max-w-md mx-auto">
          <p className="text-slate-300 text-sm leading-relaxed">
            All active sessions have been terminated. Global API access is suspended. 
            Cryptographic keys have been rotated.
          </p>
        </div>

        <button 
          onClick={() => window.location.reload()}
          className="px-8 py-3 border border-white/20 text-white font-bold uppercase tracking-widest text-xs hover:bg-white/10 transition-all"
        >
          Re-Authenticate to Unlock
        </button>
      </div>

      {/* Cyber Grid Lines */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
        style={{ 
          backgroundImage: 'linear-gradient(rgba(255,59,59,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,59,59,0.2) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
      />
    </div>
  );
}
