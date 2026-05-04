// src/components/GamifiedTrap.jsx
import React, { useState, useEffect } from 'react';
import { useVault } from '../store/VaultContext';
import { ShieldAlert } from 'lucide-react';

export default function GamifiedTrap() {
  const { mode, triggerWipe } = useVault();
  const [grid, setGrid] = useState([]);
  const [timeLeft, setTimeLeft] = useState(15);

  useEffect(() => {
    if (mode === 'puzzle') {
      // Generate a grid of random hex codes
      const newGrid = Array(36).fill(0).map(() => 
        Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0').toUpperCase()
      );
      setGrid(newGrid);

      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            triggerWipe();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      // Rapidly change some grid items to simulate "decrypting"
      const scrambler = setInterval(() => {
        setGrid(prev => {
          const next = [...prev];
          const idx = Math.floor(Math.random() * 36);
          next[idx] = Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0').toUpperCase();
          return next;
        });
      }, 100);

      return () => {
        clearInterval(timer);
        clearInterval(scrambler);
      };
    }
  }, [mode, triggerWipe]);

  if (mode !== 'puzzle') return null;

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'var(--bg-color)', zIndex: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <ShieldAlert size={64} color="var(--warning-yellow)" className="glitch" style={{ marginBottom: '1rem' }} />
      <h1 style={{ color: 'var(--warning-yellow)', marginBottom: '0.5rem', textAlign: 'center' }}>MANUAL DECRYPTION REQUIRED</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', textAlign: 'center' }}>Security protocol triggered. Isolate the corrupted memory sector within {timeLeft}s to prevent data purge.</p>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(6, 1fr)', 
        gap: '0.5rem', 
        padding: '1rem', 
        background: 'rgba(0,0,0,0.8)',
        border: '1px solid var(--border-muted)',
        maxWidth: '600px',
        width: '100%'
      }}>
        {grid.map((hex, i) => (
          <button 
            key={i} 
            onClick={() => {
              // Fake interaction, just scrambles it more
              setGrid(prev => {
                const next = [...prev];
                next[i] = "ERROR";
                return next;
              });
            }}
            style={{ 
              padding: '0.5rem', 
              fontSize: '0.8rem', 
              border: '1px solid var(--border-muted)',
              background: hex === 'ERROR' ? 'var(--alert-red)' : 'transparent',
              color: hex === 'ERROR' ? '#000' : 'var(--text-primary)'
            }}
          >
            {hex}
          </button>
        ))}
      </div>
      
      <div style={{ marginTop: '2rem', fontSize: '2rem', color: 'var(--alert-red)' }} className="extreme-glitch">
        T-{timeLeft}s
      </div>
    </div>
  );
}
