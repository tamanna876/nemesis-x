// src/components/PanicTerminal.jsx
import React, { useEffect, useState } from 'react';
import { useVault } from '../store/VaultContext';

const FAKE_WIPE_LINES = [
  "INITIATING FAILSAFE PROTOCOL...",
  "OVERWRITING MBR [OK]",
  "SHREDDING INDEXEDDB SECTORS... [OK]",
  "PURGING LOCALSTORAGE... [OK]",
  "ERASING CRYPTOGRAPHIC KEYS...",
  "KEYS DESTROYED [OK]",
  "WIPING VAULT METADATA...",
  "METADATA PURGED [OK]",
  "SYSTEM HALTED.",
  "CONNECTION TERMINATED."
];

export default function PanicTerminal() {
  const { mode } = useVault();
  const [lines, setLines] = useState([]);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (mode === 'wiped') {
      let currentLine = 0;
      setLines([]);
      setIsDone(false);
      
      // Explosion FX logic
      const explosionContainer = document.getElementById('explosion-container');
      if (explosionContainer) {
        for(let i=0; i<100; i++) {
          const frag = document.createElement('div');
          frag.className = 'fragment';
          frag.style.left = `${Math.random() * 100}vw`;
          frag.style.top = `${Math.random() * 100}vh`;
          frag.style.animationDelay = `${Math.random() * 0.5}s`;
          explosionContainer.appendChild(frag);
        }
      }

      const interval = setInterval(() => {
        if (currentLine < FAKE_WIPE_LINES.length) {
          setLines(prev => [...prev, FAKE_WIPE_LINES[currentLine]]);
          currentLine++;
        } else {
          clearInterval(interval);
          setIsDone(true);
        }
      }, 300);

      return () => {
        clearInterval(interval);
        if (explosionContainer) explosionContainer.innerHTML = '';
      };
    }
  }, [mode]);

  if (mode === 'normal') return null;

  if (mode === 'fake') {
    // Fake Vault Mode UI
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'var(--bg-color)', zIndex: 50, padding: '2rem', display: 'flex', flexDirection: 'column' }}>
        <h1 style={{ color: 'var(--text-secondary)' }}>NEMESIS-X (GUEST MODE)</h1>
        <div style={{ border: '1px solid var(--border-muted)', padding: '2rem', flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--text-muted)' }}>
          NO FILES FOUND IN DIRECTORY
        </div>
      </div>
    );
  }

  if (mode === 'wiped') {
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: '#000', zIndex: 100, padding: '2rem', color: 'var(--alert-red)' }}>
        <div id="explosion-container" className="explosion-container"></div>
        {lines.map((line, i) => (
          <div key={i} style={{ marginBottom: '0.5rem' }}>{line}</div>
        ))}
        {isDone && (
          <div className="glitch" style={{ marginTop: '2rem', fontSize: '2rem', textAlign: 'center' }}>
            CRITICAL SYSTEM FAILURE
          </div>
        )}
      </div>
    );
  }

  return null;
}
