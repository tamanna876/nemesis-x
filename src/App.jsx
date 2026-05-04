// src/App.jsx
import React from 'react';
import { VaultProvider, useVault } from './store/VaultContext';
import AdminDashboard from './components/AdminDashboard';
import LoginScreen from './components/LoginScreen';
import MfaScreen from './components/MfaScreen';

function VaultRouter() {
  const { isAuthenticated, loading, mode } = useVault();

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#0f172a]">
        <div className="w-12 h-12 border-4 border-neonGreen/20 border-t-neonGreen rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  if (mode === 'mfa') {
    return <MfaScreen />;
  }

  return <AdminDashboard />;
}

function App() {
  return (
    <VaultProvider>
      <VaultRouter />
    </VaultProvider>
  );
}

export default App;
