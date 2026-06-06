import React, { useState } from 'react';
import './App.css';
import AdminDashboard from './pages/AdminDashboard';
import DonorDashboard from './pages/DonorDashboard';
import PatientDashboard from './pages/PatientDashboard';

const tabs = [
  { id: 'admin', label: '⚙ Admin · SENTINEL', color: '#0f1c3f' },
  { id: 'donor', label: '♥ Donor portal', color: '#276749' },
  { id: 'patient', label: '◎ Patient portal', color: '#2a69ac' },
];

export default function App() {
  const [active, setActive] = useState('admin');

  return (
    <div className="app">
      <div className="topbar">
        <div className="logo">
          <div className="logo-dot" />
          SENTINEL — BloodBridge AI
        </div>
        <div className="live-badge">
          <div className="pulse" />
          Live · AWS us-east-1 · Team-079
        </div>
      </div>

      <div style={{
        display: 'flex', gap: 8, marginBottom: 16,
        background: 'white', padding: 8,
        borderRadius: 12, border: '0.5px solid #e2e8f0'
      }}>
        {tabs.map(t => (
          <button key={t.id}
            onClick={() => setActive(t.id)}
            style={{
              flex: 1, padding: '10px 16px',
              borderRadius: 8, border: 'none',
              fontWeight: 600, fontSize: 13,
              cursor: 'pointer', transition: 'all 0.2s',
              background: active === t.id ? t.color : 'transparent',
              color: active === t.id ? 'white' : '#718096',
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {active === 'admin' && <AdminDashboard />}
      {active === 'donor' && <DonorDashboard />}
      {active === 'patient' && <PatientDashboard />}
    </div>
  );
}