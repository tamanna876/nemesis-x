import React from 'react';

export default function AlertBanner({ message, type = 'info', onClose }) {
  if (!message) return null;
  const color = type === 'danger' ? '#ff4d4f' : type === 'warning' ? '#faad14' : '#1890ff';
  return (
    <div style={{
      background: color,
      color: '#fff',
      padding: '12px 24px',
      borderRadius: 6,
      margin: '16px 0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      fontWeight: 600
    }}>
      <span>{message}</span>
      {onClose && <button onClick={onClose} style={{marginLeft:16,background:'none',border:'none',color:'#fff',fontSize:18,cursor:'pointer'}}>×</button>}
    </div>
  );
}
