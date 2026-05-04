import React, { useState, useEffect, useRef } from 'react';

/**
 * LiveTerminal Component
 * Simulates a real-time scrolling system feed of security logs.
 */
const LiveTerminal = ({ logs = [] }) => {
  const [entries, setEntries] = useState([]);
  const terminalRef = useRef(null);

  useEffect(() => {
    if (logs.length > 0) {
      const newEntry = logs[0];
      setEntries(prev => [...prev, {
        id: Date.now(),
        text: `[${new Date().toLocaleTimeString()}] TRACE: ${newEntry.ip_address} -> ${newEntry.status} (${newEntry.id})`,
        color: newEntry.status === 'SUCCESS' ? '#4ade80' : '#f87171'
      }].slice(-50));
    }
  }, [logs]);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [entries]);

  return (
    <div style={{
      backgroundColor: 'rgba(0, 5, 2, 0.95)',
      border: '1px solid #003b00',
      borderRadius: '4px',
      padding: '10px',
      fontFamily: '"Fira Code", monospace',
      fontSize: '11px',
      height: '150px',
      overflowY: 'auto',
      color: '#00ff41',
      boxShadow: 'inset 0 0 10px rgba(0, 255, 65, 0.1)'
    }} ref={terminalRef}>
      <div style={{ color: '#0dff00', fontWeight: 'bold', marginBottom: '5px', borderBottom: '1px solid #003b00' }}>
        SYSTEM_REALTIME_TELEMETRY.EXE
      </div>
      {entries.map(e => (
        <div key={e.id} style={{ marginBottom: '2px', lineBreak: 'anywhere' }}>
          <span style={{ color: '#003b00' }}>$</span> <span style={{ color: e.color }}>{e.text}</span>
        </div>
      ))}
      <div style={{ animation: 'blink 1s infinite', display: 'inline-block' }}>_</div>
      <style>{`
        @keyframes blink { 0%, 100% { opacity: 1 } 50% { opacity: 0 } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #003b00; }
      `}</style>
    </div>
  );
};

export default LiveTerminal;
