import React, { useState } from 'react';

export default function AlertSettings({ user, onSave }) {
  const [phone, setPhone] = useState(user?.phone || '');
  const [whatsapp, setWhatsapp] = useState(user?.whatsapp || '');
  const [email, setEmail] = useState(user?.email || '');

  const handleSave = () => {
    onSave({ phone, whatsapp, email });
  };

  return (
    <div style={{padding:24,background:'#f6f6f6',borderRadius:8,margin:'16px 0'}}>
      <h3>Alert Settings</h3>
      <div style={{marginBottom:8}}>
        <label>SMS Phone: </label>
        <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Enter phone number" />
      </div>
      <div style={{marginBottom:8}}>
        <label>WhatsApp: </label>
        <input value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="Enter WhatsApp number" />
      </div>
      <div style={{marginBottom:8}}>
        <label>Email: </label>
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter email address" />
      </div>
      <button onClick={handleSave}>Save Alert Settings</button>
    </div>
  );
}
