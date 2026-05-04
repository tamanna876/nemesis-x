// src/components/VaultDashboard.jsx
import React, { useState, useRef } from 'react';
import { useVault } from '../store/VaultContext';
import { encryptFile, decryptFile } from '../utils/crypto';
import { Lock, Unlock, File, Download, UploadCloud, ShieldCheck } from 'lucide-react';

export default function VaultDashboard() {
  const { files, addFile, lockVault, panicKill, theme, setTheme } = useVault();
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  // Hardcoded password for encryption/decryption in this prototype
  // In a real app, you'd prompt the user or keep a derived session key in memory
  const SESSION_KEY = "admin"; 

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFiles(e.dataTransfer.files);
    }
  };

  const handleChange = async (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      await processFiles(e.target.files);
    }
  };

  const processFiles = async (fileList) => {
    setIsEncrypting(true);
    for (let i = 0; i < fileList.length; i++) {
      const originalFile = fileList[i];
      try {
        const encryptedBlob = await encryptFile(originalFile, SESSION_KEY);
        addFile({
          id: Date.now().toString() + i,
          name: originalFile.name + '.nemesis',
          originalName: originalFile.name,
          size: encryptedBlob.size,
          blob: encryptedBlob,
          date: new Date().toISOString()
        });
      } catch (err) {
        console.error("Encryption failed", err);
      }
    }
    setIsEncrypting(false);
  };

  const downloadDecrypted = async (fileObj) => {
    try {
      const decryptedBlob = await decryptFile(fileObj.blob, SESSION_KEY);
      const url = URL.createObjectURL(decryptedBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileObj.originalName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Decryption failed", err);
      alert("Failed to decrypt file. Integrity compromised.");
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-muted)', paddingBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={24} color="var(--text-primary)" />
          <h2 style={{ margin: 0 }}>SECURE VAULT</h2>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <select value={theme} onChange={(e) => setTheme(e.target.value)} style={{ padding: '0.3rem', fontSize: '0.8rem' }}>
            <option value="hacker">HACKER DARK</option>
            <option value="cyberpunk">CYBERPUNK NEON</option>
            <option value="minimal">MINIMAL STEALTH</option>
          </select>
          <button onClick={lockVault}><Lock size={16} style={{ verticalAlign: 'middle', marginRight: '5px' }}/> LOCK</button>
          <button onClick={panicKill} className="danger">PANIC</button>
        </div>
      </div>

      <div 
        className="panel"
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        style={{ 
          flexGrow: 1, 
          display: 'flex', 
          flexDirection: 'column',
          borderStyle: dragActive ? 'dashed' : 'solid',
          borderColor: dragActive ? 'var(--text-primary)' : 'var(--border-muted)',
          transition: 'all 0.3s ease'
        }}
      >
        {files.length === 0 ? (
          <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <UploadCloud size={48} style={{ marginBottom: '1rem' }} />
            <p>DRAG & DROP FILES TO ENCRYPT</p>
            <p style={{ fontSize: '0.8rem' }}>OR</p>
            <button onClick={() => fileInputRef.current.click()}>SELECT FILES</button>
            <input 
              type="file" 
              multiple 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              onChange={handleChange} 
            />
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>ENCRYPTED ASSETS</h3>
              <button onClick={() => fileInputRef.current.click()} style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}>+ UPLOAD MORE</button>
              <input type="file" multiple ref={fileInputRef} style={{ display: 'none' }} onChange={handleChange} />
            </div>
            
            <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {files.map(f => (
                <div key={f.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem', background: 'rgba(0,255,65,0.05)', border: '1px solid var(--border-muted)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <File size={20} color="var(--text-secondary)" />
                    <div>
                      <div style={{ fontWeight: 'bold' }}>{f.name}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{(f.size / 1024).toFixed(2)} KB • AES-256-GCM</div>
                    </div>
                  </div>
                  <button onClick={() => downloadDecrypted(f)} title="Decrypt & Download" style={{ padding: '0.4rem' }}>
                    <Download size={16} />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
        
        {isEncrypting && (
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(5,5,5,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 10 }}>
            <div className="glitch" style={{ fontSize: '1.2rem' }}>ENCRYPTING DATA...</div>
          </div>
        )}
      </div>
    </div>
  );
}
