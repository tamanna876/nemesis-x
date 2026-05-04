// src/components/ThreatMonitor.jsx
import React from 'react';
import { useVault } from '../store/VaultContext';
import { AlertTriangle, Activity } from 'lucide-react';

export default function ThreatMonitor() {
  const { threatLevel, logs } = useVault();

  const getThreatColor = () => {
    if (threatLevel < 30) return 'var(--text-primary)';
    if (threatLevel < 70) return 'var(--warning-yellow)';
    return 'var(--alert-red)';
  };

  return (
    <div className={`panel ${threatLevel > 70 ? 'threat-high' : ''}`} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-muted)', paddingBottom: '0.5rem' }}>
        <Activity size={20} color={getThreatColor()} />
        <h3 style={{ margin: 0, color: getThreatColor() }}>SYSTEM INTEGRITY</h3>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.8rem' }}>
          <span>THREAT LEVEL</span>
          <span style={{ color: getThreatColor() }}>{threatLevel}%</span>
        </div>
        <div style={{ width: '100%', height: '10px', background: 'var(--bg-color)', border: '1px solid var(--border-muted)' }}>
          <div style={{ 
            height: '100%', 
            width: `${threatLevel}%`, 
            background: getThreatColor(),
            transition: 'width 0.5s ease-in-out, background 0.5s ease'
          }} />
        </div>
      </div>

      <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {logs.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', marginTop: '2rem' }}>NO INTRUSION DETECTED</div>}
        {logs.map((log, i) => (
          <div key={i} style={{ 
            fontSize: '0.8rem', 
            padding: '0.5rem', 
            background: 'rgba(0,0,0,0.3)',
            borderLeft: `2px solid ${log.type === 'danger' ? 'var(--alert-red)' : log.type === 'warning' ? 'var(--warning-yellow)' : log.type === 'success' ? 'var(--text-primary)' : 'var(--text-secondary)'}`
          }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', marginBottom: '0.2rem' }}>[{log.time}]</div>
            <div style={{ color: log.type === 'danger' ? 'var(--alert-red)' : 'inherit' }}>{log.message}</div>
            {log.image && (
              <div style={{ marginTop: '0.5rem' }}>
                <img src={log.image} alt="Intruder Snapshot" style={{ width: '100%', maxWidth: '150px', border: '1px solid var(--alert-red)', filter: 'grayscale(100%) contrast(150%) sepia(100%) hue-rotate(300deg)' }} />
                <div style={{ fontSize: '0.6rem', color: 'var(--alert-red)' }}>INTRUDER SNAPSHOT CAPTURED</div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
