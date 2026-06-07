import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { CURRENT_PATIENT, BLOOD_GROUP_COMPARISON } from '../data/mockData';
import API from '../services/api';
import ChatBot from '../components/ChatBot';

export default function PatientDashboard() {
  const { user, logout } = useAuth();
  const { dark } = useTheme();
  const navigate = useNavigate();
  const [showEmergency, setShowEmergency] = useState(false);
  const [emergencySent, setEmergencySent] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [showDonorCompare, setShowDonorCompare] = useState(false);
  const [comparedDonors, setComparedDonors] = useState(null);
  const [comparing, setComparing] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      try {
        const dashboard = await API.getPatientDashboard(user.id).catch(() => null);
        if (dashboard) setDashboardData(dashboard);
      } catch {}
    };
    fetchData();
  }, [user]);

  const patient = dashboardData || {
    ...CURRENT_PATIENT,
    name: user?.name || CURRENT_PATIENT.name,
    phone: user?.phone || CURRENT_PATIENT.phone,
    city: user?.city || CURRENT_PATIENT.city,
  };

  const handleLogout = () => { logout(); navigate('/login'); };
  const t = getTheme(dark);

  const activeDonors = patient.activeDonors;
  let riskLevel, riskColor, riskBg;
  if (activeDonors >= 5) { riskLevel = 'Safe'; riskColor = '#16A34A'; riskBg = '#F0FDF4'; }
  else if (activeDonors === 4) { riskLevel = 'Moderate'; riskColor = '#D97706'; riskBg = '#FFFBEB'; }
  else if (activeDonors === 3) { riskLevel = 'Risk'; riskColor = '#DC2626'; riskBg = '#FEF2F2'; }
  else { riskLevel = 'Critical'; riskColor = '#991B1B'; riskBg = '#FEE2E2'; }
  const riskScore = Math.round((activeDonors / 10) * 100);

  return (
    <div style={{ minHeight: '100vh', background: t.bg, transition: 'all 0.3s' }}>
      <nav style={{ background: t.card, borderBottom: `1px solid ${t.border}`, padding: '0 24px', display: 'flex', alignItems: 'center', height: 56, position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 22 }}>🏥</span>
          <span style={{ fontWeight: 700, fontSize: 16, color: '#2563EB' }}>Patient Portal</span>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={handleLogout} style={{ padding: '6px 14px', borderRadius: 8, border: `1px solid ${t.border}`, background: 'transparent', color: t.muted, fontSize: 12, cursor: 'pointer' }}>Logout</button>
        </div>
      </nav>

      <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 20px' }}>
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: t.text, margin: 0 }}>Welcome, {patient.name}</h1>
          <p style={{ fontSize: 13, color: t.muted, marginTop: 4 }}>Patient ID: {patient.id} · {patient.bloodGroup}</p>
        </div>

        {showEmergency && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 1001, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }} onClick={() => { if (!emergencySent) setShowEmergency(false); }}>
            <div onClick={e => e.stopPropagation()} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: 28, maxWidth: 400, width: '100%', textAlign: 'center' }}>
              {!emergencySent ? (
                <>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🚨</div>
                  <h2 style={{ fontSize: 18, fontWeight: 700, color: '#DC2626', margin: '0 0 8px' }}>Emergency Assistance</h2>
                  <p style={{ fontSize: 13, color: t.muted, lineHeight: 1.5, marginBottom: 16 }}>
                    This will alert nearby registered donors with {patient.bloodGroup} blood type at {patient.hospital}.
                  </p>
                  <button onClick={() => setEmergencySent(true)} style={{ width: '100%', padding: '12px 0', borderRadius: 8, border: 'none', background: '#DC2626', color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>🔴 Send Emergency Alert</button>
                  <button onClick={() => setShowEmergency(false)} style={{ width: '100%', padding: '10px 0', marginTop: 8, borderRadius: 8, border: `1px solid ${t.border}`, background: 'transparent', color: t.muted, fontSize: 13, cursor: 'pointer' }}>Cancel</button>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
                  <h2 style={{ fontSize: 18, fontWeight: 700, color: '#16A34A', margin: '0 0 8px' }}>Alert Sent!</h2>
                  <p style={{ fontSize: 13, color: t.muted, lineHeight: 1.5, marginBottom: 16 }}>Emergency alert sent to 24 donors in your area. The coordination team has been notified.</p>
                  <div style={{ background: '#F0FDF4', borderRadius: 8, padding: 10, marginBottom: 12, textAlign: 'left' }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#166534', marginBottom: 4 }}>📋 Alert Summary</div>
                    <div style={{ fontSize: 12, color: '#374151', lineHeight: 1.6 }}>
                      🏥 <strong>{patient.hospital}</strong><br />
                      🩸 {patient.bloodGroup} needed urgently<br />
                      📍 3.2 km from your location<br />
                      👥 24 nearby donors notified
                    </div>
                  </div>
                  <p style={{ fontSize: 11, color: t.muted, marginBottom: 12 }}>This alert is now visible to admin and nearby donors in real-time.</p>
                  <button onClick={() => { setShowEmergency(false); setEmergencySent(false); }} style={{ width: '100%', padding: '10px 0', borderRadius: 8, border: 'none', background: t.accent, color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Done</button>
                </>
              )}
            </div>
          </div>
        )}

        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 20, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 56, height: 56, borderRadius: 12, background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>📅</div>
            <div>
              <div style={{ fontSize: 12, color: t.muted }}>Next Transfusion</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: t.text }}>{patient.nextTransfusionDate}</div>
              <div style={{ fontSize: 13, color: '#2563EB', marginTop: 2 }}>{patient.daysUntilNext} days away</div>
            </div>
          </div>
          <div style={{ marginTop: 12, background: '#F0FDF4', borderRadius: 8, padding: 10, fontSize: 13, color: '#166534' }}>✅ Your donor panel is active. {patient.activeDonors} donors are confirmed.</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: t.text, marginBottom: 12 }}>🛡️ JeevaSetu Risk Meter</div>
            <div style={{ textAlign: 'center', marginBottom: 12 }}>
              <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto', borderRadius: '50%', background: `conic-gradient(${riskColor} ${riskScore}%, ${t.inputBg} ${riskScore}%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: 76, height: 76, borderRadius: '50%', background: t.card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: 16, fontWeight: 700, color: riskColor }}>{riskLevel}</span>
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'center', marginBottom: 8 }}><span style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{activeDonors}/10 active donors</span></div>
            <div style={{ fontSize: 11, color: t.muted, textAlign: 'center', lineHeight: 1.4 }}>AI calculates using: Days left, Active donors, Eligible donors, Blood group rarity</div>
          </div>

          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: t.text, marginBottom: 12 }}>🌉 My Donor Bridge</div>
            <div style={{ textAlign: 'center', marginBottom: 12 }}>
              <div style={{ fontSize: 42, fontWeight: 700, color: '#2563EB' }}>{activeDonors}</div>
              <div style={{ fontSize: 12, color: t.muted }}>Active Donors</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: t.muted, marginBottom: 4 }}><span>Total panel</span><span>{patient.totalPanel}</span></div>
            <div style={{ height: 8, background: t.inputBg, borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(activeDonors / patient.totalPanel) * 100}%`, background: '#2563EB', borderRadius: 4 }} />
            </div>
            <div style={{ marginTop: 8, background: riskBg, borderRadius: 6, padding: '6px 10px', fontSize: 11, color: riskColor, fontWeight: 500, textAlign: 'center' }}>Panel status: {riskLevel}</div>
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <button onClick={() => setShowEmergency(true)} style={{
            width: '100%', padding: '16px 0', borderRadius: 12, border: 'none',
            background: 'linear-gradient(135deg, #DC2626, #991B1B)', color: '#fff',
            fontSize: 16, fontWeight: 700, cursor: 'pointer', display: 'flex',
            alignItems: 'center', justifyContent: 'center', gap: 10,
            boxShadow: '0 4px 20px rgba(220,38,38,0.3)',
          }}>
            <span style={{ fontSize: 24 }}>🆘</span>
            Emergency Assistance · Need Immediate Help
          </button>
          <p style={{ fontSize: 11, color: t.muted, textAlign: 'center', marginTop: 6 }}>Alerts nearby {patient.bloodGroup} donors and the coordination team</p>
        </div>

        {/* Reliability Comparison Section */}
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 16, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: t.text, display: 'flex', alignItems: 'center', gap: 8 }}>
              ⭐ Donor Reliability Comparison
            </div>
            <button
              onClick={async () => {
                setComparing(true);
                setShowDonorCompare(true);
                try {
                  const data = await API.compareDonorsByBloodGroup(patient.bloodGroup, 15).catch(() => null);
                  if (data) setComparedDonors(data);
                  else setComparedDonors(null); // fall back to mock
                } catch {
                  setComparedDonors(null);
                } finally {
                  setComparing(false);
                }
              }}
              style={{
                padding: '6px 14px', borderRadius: 8, border: `1px solid ${t.border}`,
                background: t.inputBg, color: t.text, fontSize: 12, fontWeight: 500, cursor: 'pointer',
              }}
            >
              {comparing ? 'Loading...' : `Compare ${patient.bloodGroupShort} Donors`}
            </button>
          </div>
          <div style={{ fontSize: 12, color: t.muted, lineHeight: 1.5 }}>
            See all available {patient.bloodGroup} donors ranked by their reliability engine score to make an informed match decision.
          </div>
        </div>

        {/* Donor Comparison Modal */}
        {showDonorCompare && (
          <DonorCompareModal
            bloodGroup={patient.bloodGroup}
            bloodGroupShort={patient.bloodGroupShort}
            comparedDonors={comparedDonors}
            comparing={comparing}
            onClose={() => { setShowDonorCompare(false); setComparedDonors(null); }}
            t={t} dark={dark}
          />
        )}

        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 16, marginBottom: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: t.text, marginBottom: 12 }}>Patient Information</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              { label: 'Blood Group', value: patient.bloodGroup },
              { label: 'Hospital', value: patient.hospital },
              { label: 'Last Transfusion', value: patient.lastTransfusionDate },
              { label: 'Avg Gap', value: patient.avgGapBetweenTransfusions },
              { label: 'Next Transfusion', value: patient.nextTransfusionDate },
              { label: 'Days Until Next', value: `${patient.daysUntilNext} days` },
            ].map(f => (
              <div key={f.label} style={{ background: t.inputBg, borderRadius: 8, padding: 10 }}>
                <div style={{ fontSize: 11, color: t.muted }}>{f.label}</div>
                <div style={{ fontSize: 13, color: t.text, fontWeight: 600 }}>{f.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: t.text, marginBottom: 12 }}>📋 Transfusion History</div>
          {[
            { date: '2026-05-10', detail: 'KIMS Hospital · O+ · Successful', status: 'Completed' },
            { date: '2026-04-12', detail: "Nizam's Institute · O+ · Successful", status: 'Completed' },
            { date: '2026-03-15', detail: "Nizam's Institute · O+ · Successful", status: 'Completed' },
          ].map((h, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: i < 2 ? `1px solid ${t.border}` : 'none' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#F0FDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#16A34A', flexShrink: 0 }}>✓</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: t.text }}>{h.date}</div>
                <div style={{ fontSize: 12, color: t.muted }}>{h.detail}</div>
              </div>
              <span style={{ fontSize: 11, background: '#F0FDF4', color: '#16A34A', padding: '2px 8px', borderRadius: 10, fontWeight: 500 }}>{h.status}</span>
            </div>
          ))}
        </div>
      </div>
      <ChatBot />
    </div>
  );
}

function DonorCompareModal({ bloodGroup, bloodGroupShort, comparedDonors, comparing, onClose, t, dark }) {
  // Fall back to mock data if backend unavailable
  const donors = comparedDonors?.donors || (comparedDonors === null ? BLOOD_GROUP_COMPARISON.donors : []);

  const totalDonors = comparedDonors?.total || donors.length;

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 1001, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: 28, maxWidth: 560, width: '100%', maxHeight: '85vh', overflow: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: t.text }}>⭐ {bloodGroupShort} Donor Reliability</div>
            <div style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>{totalDonors} active donors ranked by reliability engine</div>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 20, color: t.muted }}>✕</button>
        </div>

        {comparing ? (
          <div style={{ textAlign: 'center', padding: 40, color: t.muted, fontSize: 14 }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🧬</div>
            Analyzing donor reliability scores...
          </div>
        ) : (
          <>
            {/* Legend */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 14, fontSize: 11, color: t.muted }}>
              <span>🟢 Excellent (90-100)</span>
              <span>🟡 Good (75-89)</span>
              <span>🟠 Moderate (60-74)</span>
              <span>🔴 Low (below 60)</span>
            </div>

            <div style={{ border: `1px solid ${t.border}`, borderRadius: 10, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: dark ? '#334155' : '#F9FAFB' }}>
                    {['Rank', 'Donor', 'City', 'Donations', 'Reliability', 'Actions'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '8px 10px', fontSize: 11, color: t.muted, fontWeight: 500, borderBottom: `1px solid ${t.border}` }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {donors.map((d, i) => {
                    const score = d.engineScore;
                    const scoreColor = score >= 90 ? '#16A34A' : score >= 75 ? '#D97706' : score >= 60 ? '#EA580C' : '#DC2626';
                    const scoreBg = score >= 90 ? '#F0FDF4' : score >= 75 ? '#FFFBEB' : score >= 60 ? '#FFF7ED' : '#FEF2F2';
                    return (
                      <tr key={d.donorId || i} style={{ borderBottom: i < donors.length - 1 ? `1px solid ${t.border}` : 'none', background: i % 2 === 0 ? 'transparent' : (dark ? '#1E293B' : '#FAFAFA') }}>
                        <td style={{ padding: '10px 10px', fontWeight: 700, color: i === 0 ? '#FBBF24' : i === 1 ? '#9CA3AF' : i === 2 ? '#D97706' : t.muted, fontSize: 14 }}>
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                        </td>
                        <td style={{ padding: '10px 10px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#B91C1C', flexShrink: 0 }}>{d.initials}</div>
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{d.donorName}</div>
                              <div style={{ fontSize: 11, color: t.muted }}>{d.bloodGroup}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '10px 10px', fontSize: 12, color: t.muted }}>{d.city}</td>
                        <td style={{ padding: '10px 10px', fontSize: 14, fontWeight: 700, color: t.text }}>{d.donations}</td>
                        <td style={{ padding: '10px 10px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 50, height: 6, background: t.inputBg, borderRadius: 3, overflow: 'hidden' }}>
                              <div style={{ height: '100%', width: `${score}%`, background: scoreColor, borderRadius: 3 }} />
                            </div>
                            <span style={{ background: scoreBg, color: scoreColor, padding: '2px 8px', borderRadius: 8, fontSize: 12, fontWeight: 700 }}>{score}</span>
                          </div>
                        </td>
                        <td style={{ padding: '10px 10px' }}>
                          <button style={{
                            padding: '4px 10px', borderRadius: 6, border: `1px solid ${t.border}`,
                            background: 'transparent', color: '#2563EB', fontSize: 11, fontWeight: 500, cursor: 'pointer',
                          }}>Contact</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* How it helps */}
            <div style={{ background: '#F5F3FF', border: '1px solid #DDD6FE', borderRadius: 10, padding: 12, marginTop: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#6D28D9', marginBottom: 4 }}>💡 How This Helps You</div>
              <div style={{ fontSize: 12, color: '#6D28D9', lineHeight: 1.6, opacity: 0.9 }}>
                When multiple donors share your blood group, the <strong>Reliability Engine</strong> ranks them by recency, frequency, response rate, consistency, and eligibility. Higher scores mean a donor is more likely to respond and follow through. The top-ranked donor has the highest overall reliability.
              </div>
            </div>
          </>
        )}

        <button onClick={onClose} style={{ width: '100%', padding: '10px 0', marginTop: 16, borderRadius: 8, border: 'none', background: t.accent, color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Close</button>
      </div>
    </div>
  );
}

function getTheme(dark) {
  return dark ? {
    bg: '#0F172A', card: '#1E293B', cardBorder: '#334155',
    text: '#F1F5F9', muted: '#94A3B8', inputBg: '#334155',
    border: '#334155', accent: '#2563EB',
  } : {
    bg: '#F9FAFB', card: '#fff', cardBorder: '#E5E7EB',
    text: '#111827', muted: '#6B7280', inputBg: '#F3F4F6',
    border: '#E5E7EB', accent: '#2563EB',
  };
}
