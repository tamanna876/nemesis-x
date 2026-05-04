// src/components/MfaScreen.jsx
import React, { useState } from 'react';
import { useVault } from '../store/VaultContext';
import { Shield, KeyRound } from 'lucide-react';

export default function MfaScreen() {
  const { mode, verifyMFA } = useVault();
  const [code, setCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  if (mode !== 'mfa') return null;

  const handleVerify = async (e) => {
    e.preventDefault();
    setIsVerifying(true);
    await verifyMFA(code);
    setIsVerifying(false);
  };

  return (
    <div className="panel" style={{ width: '400px', maxWidth: '90vw', zIndex: 10, position: 'absolute' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <Shield size={64} color="var(--warning-yellow)" className="glitch" />
        <h2 style={{ margin: '1rem 0 0.5rem', color: 'var(--warning-yellow)' }}>2FA REQUIRED</h2>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.8rem' }}>ENTER 6-DIGIT AUTHENTICATOR CODE</p>
      </div>

      <form onSubmit={handleVerify}>
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              type="text" 
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              disabled={isVerifying}
              autoFocus
              placeholder="000000"
              style={{ flexGrow: 1, textAlign: 'center', letterSpacing: '0.5rem', fontSize: '1.5rem' }}
            />
            <button type="submit" disabled={isVerifying || code.length !== 6}>
              <KeyRound size={20} />
            </button>
          </div>
        </div>
        {isVerifying && (
          <div style={{ textAlign: 'center', fontSize: '0.8rem', marginTop: '1rem' }} className="glitch">
            VERIFYING TOKEN...
          </div>
        )}
      </form>
    </div>
  );
}
