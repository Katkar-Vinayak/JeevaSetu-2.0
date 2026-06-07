import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';
import {
  ADMIN_STATS, BLOOD_DEMAND, AI_INSIGHTS,
  EMERGENCY_ALERTS,
} from '../data/mockData';
import API from '../services/api';
import DonorSearch from './DonorSearch';
import ChatBot from '../components/ChatBot';
import MatchingPanel from '../components/MatchingPanel';
import IndiaMap from '../components/IndiaMap';

export default function AdminDashboard() {
  const { logout } = useAuth();
  const { dark } = useTheme();
  const navigate = useNavigate();
  const [liveDemo, setLiveDemo] = useState(false);
  const [stats, setStats] = useState(ADMIN_STATS);
  const [bloodDemand, setBloodDemand] = useState(BLOOD_DEMAND);
  const [aiInsights, setAiInsights] = useState(AI_INSIGHTS);
  const [emergencyAlerts, setEmergencyAlerts] = useState(EMERGENCY_ALERTS);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [s, bd, ai, ea] = await Promise.all([
          API.getAdminStats().catch(() => null),
          API.getBloodDemand().catch(() => null),
          API.getAIInsights().catch(() => null),
          API.getEmergencyAlerts().catch(() => null),
        ]);
        if (s) setStats(s);
        if (bd) setBloodDemand(bd);
        if (ai) setAiInsights(ai);
        if (ea) setEmergencyAlerts(ea);
      } catch {}
    };
    fetchData();
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };
  const t = getTheme(dark);

  return (
    <div style={{ minHeight: '100vh', background: t.bg, transition: 'all 0.3s' }}>
      <nav style={{ background: t.card, borderBottom: `1px solid ${t.border}`, padding: '0 24px', display: 'flex', alignItems: 'center', height: 56, position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 22 }}>⚙️</span>
          <span style={{ fontWeight: 700, fontSize: 16, color: t.text }}>Admin · Sentinel</span>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={handleLogout} style={{ padding: '6px 14px', borderRadius: 8, border: `1px solid ${t.border}`, background: 'transparent', color: t.muted, fontSize: 12, cursor: 'pointer' }}>Logout</button>
        </div>
      </nav>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: t.text, margin: 0 }}>Admin Dashboard</h1>
            <p style={{ fontSize: 13, color: t.muted, marginTop: 4 }}>Blood Warriors Foundation · Sentinel AI active</p>
          </div>
          <button onClick={() => setLiveDemo(!liveDemo)} style={{
            background: liveDemo ? '#16A34A' : '#B91C1C', color: '#fff', border: 'none',
            padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer',
          }}>
            {liveDemo ? '✅ Demo Active' : '▶️ Run Demo'}
          </button>
        </div>

        {liveDemo && (
          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 20, marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#EF4444', animation: 'pulse 1.5s infinite', display: 'inline-block' }} />
              <span style={{ fontSize: 14, fontWeight: 600, color: t.text }}>Live Sentinel Demo in Progress</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                '🔴 Simulating donor BB-4521 going inactive...',
                '🔍 Heal Agent triggered — scanning 1,992 compatible donors...',
                '✅ Panel healed! BB-4521 replaced with BB-7823 (score: 107)',
              ].map((s, i) => (
                <div key={i} style={{ fontSize: 13, color: i < 2 ? '#B91C1C' : '#16A34A', animation: 'fadeIn 0.5s ease' }}>{s}</div>
              ))}
            </div>
          </div>
        )}

        {/* National Overview */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
          {[
            { label: 'Total Patients', value: stats.totalPatients.toLocaleString(), color: '#2563EB' },
            { label: 'Total Donors', value: stats.totalDonors.toLocaleString(), color: '#16A34A' },
            { label: 'Active Donors', value: stats.activeDonors.toLocaleString(), color: '#7C3AED' },
            { label: 'High Risk (AI)', value: stats.highRiskCount.toLocaleString(), color: '#DC2626' },
          ].map(s => (
            <div key={s.label} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 12, color: t.muted, marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Blood Group Demand + AI Insights */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: t.text, marginBottom: 12 }}>🩸 Blood Group Demand Dashboard</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${t.border}` }}>
                  {['Blood Group', 'Patients', 'Severity'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '6px 8px', fontSize: 11, color: t.muted, fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bloodDemand.map(d => (
                  <tr key={d.bloodGroup} style={{ borderBottom: `1px solid ${t.border}` }}>
                    <td style={{ padding: '8px', fontWeight: 600, color: t.text }}>
                      <span style={{
                        background: d.severity === 'Critical' ? '#FEF2F2' : d.severity === 'High' ? '#FFFBEB' : '#F0FDF4',
                        color: d.severity === 'Critical' ? '#DC2626' : d.severity === 'High' ? '#D97706' : '#16A34A',
                        padding: '2px 10px', borderRadius: 10, fontSize: 11, fontWeight: 600,
                      }}>{d.bloodGroup}</span>
                    </td>
                    <td style={{ padding: '8px', color: t.text }}>{d.patients} waiting</td>
                    <td style={{ padding: '8px' }}>
                      <span style={{
                        background: d.severity === 'Critical' ? '#FEF2F2' : d.severity === 'High' ? '#FFFBEB' : '#F0FDF4',
                        color: d.severity === 'Critical' ? '#DC2626' : d.severity === 'High' ? '#D97706' : '#16A34A',
                        padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600,
                      }}>{d.severity}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: t.text, marginBottom: 12 }}>🤖 AI Recommendations Panel</div>
            <div style={{ fontSize: 11, color: t.muted, marginBottom: 12 }}>Bedrock-generated insights · JeevaSetu AI</div>
            {aiInsights.map((insight, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 10,
                padding: '10px 0', borderBottom: i < aiInsights.length - 1 ? `1px solid ${t.border}` : 'none',
              }}>
                <span style={{ fontSize: 16, flexShrink: 0 }}>{insight.icon}</span>
                <div style={{ fontSize: 13, color: t.text, lineHeight: 1.4 }}>{insight.text}</div>
              </div>
            ))}
          </div>
        </div>

        {/* India Heatmap (interactive choropleth map) */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 16 }}>🗺️</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: t.text }}>India Churn Risk Heatmap</span>
            <span style={{ fontSize: 11, color: t.muted, marginLeft: 4 }}>— State-level donor churn risk</span>
          </div>
          <IndiaMap dark={dark} />
        </div>

        {/* Emergency Risk Alerts — sorted by urgency (days left ascending) */}
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 16, marginBottom: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: t.text, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#DC2626', animation: 'pulse 1.5s infinite', display: 'inline-block' }} />
            🚨 Emergency Risk Alerts
            <span style={{ fontSize: 11, color: t.muted, fontWeight: 400 }}>
              — sorted by urgency · showing top {Math.min(emergencyAlerts.length, 10)} of {emergencyAlerts.length}
            </span>
          </div>
          {[...emergencyAlerts]
            .sort((a, b) => {
              // Active alerts first, then by daysLeft (ascending), then by urgency
              if (a.status === 'active' && b.status !== 'active') return -1;
              if (a.status !== 'active' && b.status === 'active') return 1;
              const aDays = a.daysLeft ?? 99;
              const bDays = b.daysLeft ?? 99;
              if (aDays !== bDays) return aDays - bDays;
              const urgencyOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 };
              return (urgencyOrder[a.urgency] || 99) - (urgencyOrder[b.urgency] || 99);
            })
            .slice(0, 10)
            .map((e, idx) => {
              const dist = e.distance && e.distance !== '0 km' ? e.distance : null;
              const urgencyColor = e.urgency === 'Critical' ? '#DC2626' : e.urgency === 'High' ? '#F59E0B' : e.urgency === 'Medium' ? '#3B82F6' : '#6B7280';
              const urgencyBg = e.urgency === 'Critical' ? '#FEF2F2' : e.urgency === 'High' ? '#FFFBEB' : e.urgency === 'Medium' ? '#EFF6FF' : '#F3F4F6';
            return (
              <div key={`${e.id}-${idx}`} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 0', borderBottom: idx < Math.min(emergencyAlerts.length, 10) - 1 ? `1px solid ${t.border}` : 'none',
                opacity: e.status === 'resolved' ? 0.5 : 1,
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: e.status === 'active' ? '#FEF2F2' : '#F0FDF4',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, flexShrink: 0,
                }}>
                  {e.status === 'active' ? '🔴' : '✅'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{e.patient}</div>
                  <div style={{ fontSize: 12, color: t.muted }}>
                    {e.hospital}{dist ? ` · ${dist}` : ''} · 🩸 {e.blood}
                  </div>
                </div>
                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                  {e.daysLeft !== undefined && e.status === 'active' && (
                    <span style={{
                      fontSize: 11, fontWeight: 700, color: e.daysLeft <= 1 ? '#DC2626' : e.daysLeft <= 3 ? '#F59E0B' : '#3B82F6',
                    }}>
                      {e.daysLeft} {e.daysLeft === 1 ? 'day' : 'days'} left
                    </span>
                  )}
                  <span style={{
                    fontSize: 10, fontWeight: 600,
                    background: urgencyBg,
                    color: urgencyColor,
                    padding: '2px 8px', borderRadius: 8,
                  }}>
                    {e.urgency || (e.status === 'active' ? 'Active' : 'Resolved')}
                  </span>
                  <div style={{ fontSize: 10, color: t.muted, marginTop: 1 }}>{e.time}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Donor Search */}
        <DonorSearch />

        {/* Matching Panel */}
        <MatchingPanel />
      </div>
      <ChatBot />
    </div>
  );
}

function getTheme(dark) {
  return dark ? {
    bg: '#0F172A', card: '#1E293B', cardBorder: '#334155',
    text: '#F1F5F9', muted: '#94A3B8', inputBg: '#334155',
    border: '#334155',
  } : {
    bg: '#F9FAFB', card: '#fff', cardBorder: '#E5E7EB',
    text: '#111827', muted: '#6B7280', inputBg: '#F3F4F6',
    border: '#E5E7EB',
  };
}
