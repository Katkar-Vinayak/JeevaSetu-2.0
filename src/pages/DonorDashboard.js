import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { CURRENT_DONOR, DONATION_HISTORY, RISK_ALERTS, LEADERBOARD, MILESTONE_REWARDS, EMERGENCY_ALERTS } from '../data/mockData';
import API from '../services/api';
import ChatBot from '../components/ChatBot';

export default function DonorDashboard() {
  const { user, logout } = useAuth();
  const { dark } = useTheme();
  const navigate = useNavigate();

  const [showProfile, setShowProfile] = useState(false);
  const [showCert, setShowCert] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [confirmDonate, setConfirmDonate] = useState(false);
  const [claimedRewards, setClaimedRewards] = useState([0, 1, 2, 3]);
  const [showReliabilityDetail, setShowReliabilityDetail] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [backendHistory, setBackendHistory] = useState(null);
  const [backendLeaderboard, setBackendLeaderboard] = useState(null);
  const [backendRiskAlerts, setBackendRiskAlerts] = useState(null);
  const [rewards, setRewards] = useState(null);

  // Use backend data if available, otherwise fall back to mock data
  const activeDonationHistory = backendHistory || DONATION_HISTORY;
  const activeLeaderboard = backendLeaderboard || LEADERBOARD;
  const activeRiskAlerts = backendRiskAlerts || RISK_ALERTS;

  // Fetch data from backend on mount
  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      try {
        const [dashboard, history, lb, alerts, rw] = await Promise.all([
          API.getDonorDashboard(user.id).catch(() => null),
          API.getDonationHistory(user.id).catch(() => null),
          API.getLeaderboard().catch(() => null),
          API.getRiskAlerts().catch(() => null),
          API.getRewards(user.id).catch(() => null),
        ]);
        if (dashboard) setDashboardData(dashboard);
        if (history) setBackendHistory(history);
        if (lb) setBackendLeaderboard(lb);
        if (alerts) setBackendRiskAlerts(alerts);
        if (rw) setRewards(rw);
      } catch {
        // Fall back to mock data silently
      }
    };
    fetchData();
  }, [user]);

  const donor = dashboardData || {
    ...CURRENT_DONOR,
    name: user?.name || CURRENT_DONOR.name,
    phone: user?.phone || CURRENT_DONOR.phone,
    city: user?.city || CURRENT_DONOR.city,
  };

  const lastDonation = new Date(donor.lastDonationDate);
  const nextEligible = new Date(lastDonation);
  nextEligible.setDate(nextEligible.getDate() + 30);
  const today = new Date();
  const daysUntilEligible = Math.ceil((nextEligible - today) / (1000 * 60 * 60 * 24));
  const canDonate = daysUntilEligible <= 0;
  const cooldownPct = Math.round((Math.min(30, 30 - daysUntilEligible) / 30) * 100);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const t = getTheme(dark);

  // Reliability breakdown from the dashboard data or fallback
  const reliabilityBreakdown = dashboardData?.reliabilityBreakdown || null;

  return (
    <div style={{ minHeight: '100vh', background: t.bg, transition: 'all 0.3s' }}>
      <NavBar t={t} donor={donor} setShowProfile={setShowProfile} handleLogout={handleLogout} />

      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '24px 20px' }}>
        {showProfile && <ProfileModal donor={donor} onClose={() => setShowProfile(false)} t={t} />}
        {showReliabilityDetail && reliabilityBreakdown && donor && (
          <ReliabilityModal
            breakdown={reliabilityBreakdown}
            score={donor.reliabilityScore}
            explanation={donor.reliabilityExplanation}
            onClose={() => setShowReliabilityDetail(false)}
            t={t} dark={dark}
          />
        )}

        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: t.text, margin: 0 }}>🩸 Welcome, {donor.name}</h1>
          <p style={{ fontSize: 13, color: t.muted, marginTop: 4 }}>Donor ID: {donor.id} · {donor.bloodGroup}</p>
        </div>

        <div style={{ display: 'flex', gap: 4, marginBottom: 20, overflowX: 'auto', borderBottom: `1px solid ${t.border}`, paddingBottom: 8 }}>
          {[
            { id: 'overview', label: 'Overview', icon: '📊' },
            { id: 'history', label: 'History', icon: '📜' },
            { id: 'leaderboard', label: 'Leaderboard', icon: '🏆' },
            { id: 'rewards', label: 'Rewards', icon: '🎁' },
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
              padding: '8px 16px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13,
              fontWeight: activeTab === tab.id ? 600 : 400,
              background: activeTab === tab.id ? t.accentBg : 'transparent',
              color: activeTab === tab.id ? t.accent : t.muted, transition: 'all 0.2s', whiteSpace: 'nowrap',
            }}>
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <OverviewTab t={t} dark={dark} donor={donor} canDonate={canDonate}
            confirmDonate={confirmDonate} setConfirmDonate={setConfirmDonate}
            daysUntilEligible={daysUntilEligible} cooldownPct={cooldownPct}
            nextEligible={nextEligible} riskAlerts={activeRiskAlerts}
            setShowReliabilityDetail={setShowReliabilityDetail} />
        )}
        {activeTab === 'history' && <HistoryTab t={t} donationHistory={activeDonationHistory} />}
        {activeTab === 'leaderboard' && <LeaderboardTab t={t} dark={dark} leaderboard={activeLeaderboard} />}
        {activeTab === 'rewards' && (            <RewardsTab t={t} donor={donor} showCert={showCert} setShowCert={setShowCert}
            claimedRewards={claimedRewards} setClaimedRewards={setClaimedRewards} rewardsData={rewards} />
        )}
      </div>
      <ChatBot />
    </div>
  );
}

function OverviewTab({ t, dark, donor, canDonate, confirmDonate, setConfirmDonate, daysUntilEligible, cooldownPct, nextEligible, riskAlerts, setShowReliabilityDetail }) {
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: '🫀 Lives Impacted', value: donor.livesImpacted, color: '#16A34A' },
          { label: '🩸 Total Donations', value: donor.donationsTillDate, color: '#B91C1C' },
          { label: '⭐ Reliability Score', value: `${donor.reliabilityScore}/100`, color: '#7C3AED', onClick: () => setShowReliabilityDetail(true), cursor: 'pointer' },
        ].map(s => (
          <div key={s.label}
            onClick={s.onClick}
            style={{
              background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 16,
              textAlign: 'center', cursor: s.cursor || 'default',
              transition: 'all 0.2s',
            }}
            onMouseEnter={s.cursor ? (e) => { e.currentTarget.style.borderColor = '#7C3AED'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(124,58,237,0.15)'; } : undefined}
            onMouseLeave={s.cursor ? (e) => { e.currentTarget.style.border = `1px solid ${t.border}`; e.currentTarget.style.boxShadow = 'none'; } : undefined}
          >
            <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: t.muted, marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ background: dark ? '#2D1B69' : '#F5F3FF', border: `1px solid ${dark ? '#5B21B6' : '#DDD6FE'}`, borderRadius: 12, padding: 14, marginBottom: 16 }}>
        <div style={{ fontSize: 13, color: dark ? '#C4B5FD' : '#6D28D9', lineHeight: 1.5 }}>
          🤖 <strong>AI Insight:</strong> {donor.reliabilityExplanation}
        </div>
      </div>

      <div style={{ background: t.card, border: `1px solid ${canDonate ? '#86EFAC' : t.border}`, borderRadius: 12, padding: 18, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <span style={{ fontSize: 24 }}>{canDonate ? '🩸' : '⏳'}</span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: t.text }}>
              {canDonate ? 'Are you ready to donate blood?' : 'Donation Cooldown Active'}
            </div>
            <div style={{ fontSize: 12, color: t.muted }}>
              {canDonate ? 'A patient nearby needs your blood type' : `Next eligible: ${nextEligible.toLocaleDateString()}`}
            </div>
          </div>
        </div>

        {!canDonate && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: t.muted, marginBottom: 4 }}>
              <span>Last donation: {donor.lastDonationDate}</span>
              <span>{daysUntilEligible} days left</span>
            </div>
            <div style={{ height: 8, background: t.inputBg, borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${cooldownPct}%`, borderRadius: 4,
                background: cooldownPct >= 80 ? '#16A34A' : cooldownPct >= 50 ? '#F59E0B' : '#EF4444', transition: 'width 0.6s ease' }} />
            </div>
            <div style={{ fontSize: 11, color: t.muted, marginTop: 6 }}>💡 Stay hydrated, eat iron-rich foods. You'll be eligible soon!</div>
          </div>
        )}

        {canDonate && !confirmDonate && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setConfirmDonate(true)} style={{
              flex: 1, padding: '10px 0', borderRadius: 8, border: 'none',
              background: '#16A34A', color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer',
              transition: 'background 0.3s',
            }}>Yes, I'm Ready! 🩸</button>
            <button style={{ padding: '10px 20px', borderRadius: 8, border: `1px solid ${t.border}`, background: 'transparent', color: t.muted, fontSize: 13, cursor: 'pointer' }}>Not Now</button>
          </div>
        )}
        {confirmDonate && (
          <div style={{ background: '#F0FDF4', border: '2px solid #16A34A', borderRadius: 10, padding: 16, fontSize: 13, color: '#166534' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 24 }}>✅</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>You're all set, {donor.name}!</div>
                <div style={{ fontSize: 12, marginTop: 2, opacity: 0.8 }}>Your blood will save a life today 💪</div>
              </div>
            </div>
            <div style={{ background: '#fff', borderRadius: 8, padding: 10, marginTop: 6 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>🆕 Connected to Patient in Need:</div>
              <div style={{ fontSize: 12, lineHeight: 1.6 }}>
                🏥 <strong>Venkatesh Rao</strong> — {donor.bloodGroup} needed<br />
                📍 Apollo Hospitals, Hyderabad · 3.2 km away<br />
                🚑 Status: Coordination team notified · ETA: 30 mins
              </div>
            </div>
            <div style={{ fontSize: 11, marginTop: 8, opacity: 0.6 }}>You'll receive a call at {donor.phone} for confirmation.</div>
          </div>
        )}
      </div>

      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: t.text, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>🚨 Risk Alerts</h2>
        {riskAlerts.map(alert => (
          <div key={alert.id} style={{
            background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 14, marginBottom: 8,
            borderLeft: `4px solid ${alert.urgency === 'Critical' ? '#DC2626' : alert.urgency === 'High' ? '#F59E0B' : '#3B82F6'}`,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: t.text }}>🏥 {alert.patientName}</div>
                <div style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>{alert.hospital} · {alert.distance} away</div>
                <div style={{ fontSize: 12, color: t.muted }}>🩸 {alert.bloodGroup} needed · Deadline: {alert.deadline}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{
                  background: alert.urgency === 'Critical' ? '#FEF2F2' : alert.urgency === 'High' ? '#FFFBEB' : '#EFF6FF',
                  color: alert.urgency === 'Critical' ? '#DC2626' : alert.urgency === 'High' ? '#D97706' : '#2563EB',
                  padding: '2px 10px', borderRadius: 10, fontSize: 11, fontWeight: 600,
                }}>{alert.urgency}</span>
                <div style={{ fontSize: 11, color: t.muted, marginTop: 4 }}>Match: {alert.matchScore}/120</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function HistoryTab({ t, donationHistory }) {
  return (
    <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, overflow: 'hidden' }}>
      <div style={{ padding: '14px 16px', borderBottom: `1px solid ${t.border}`, fontSize: 14, fontWeight: 600, color: t.text }}>📜 Blood Transfusion History</div>
      {donationHistory.map((h, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderBottom: i < donationHistory.length - 1 ? `1px solid ${t.border}` : 'none' }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>🩸</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{h.patientName}</div>
            <div style={{ fontSize: 12, color: t.muted }}>{h.hospital} · {h.type}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: t.text, fontWeight: 500 }}>{h.date}</div>
            <div style={{ fontSize: 11, color: t.muted }}>{h.time}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function LeaderboardTab({ t, dark, leaderboard }) {
  const [period, setPeriod] = useState('lifetime');

  const periodData = useMemo(() => {
    // Generate different leaderboard data for each period
    const shuffleArr = (arr, seed) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = (i + seed) % (i + 1);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    if (period === 'lifetime') return leaderboard;
    if (period === 'yearly') return shuffleArr(leaderboard, 3).map((d, i) => ({ ...d, rank: i + 1, donations: Math.max(1, Math.round(d.donations * 0.7)) }));
    if (period === 'monthly') return shuffleArr(leaderboard, 7).map((d, i) => ({ ...d, rank: i + 1, donations: Math.max(1, Math.round(d.donations * 0.3)) }));
    if (period === 'weekly') return shuffleArr(leaderboard, 13).map((d, i) => ({ ...d, rank: i + 1, donations: Math.max(1, Math.round(d.donations * 0.1)) }));
    return leaderboard;
  }, [leaderboard, period]);

  return (
    <div>
      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ padding: '14px 16px', borderBottom: `1px solid ${t.border}`, fontSize: 14, fontWeight: 600, color: t.text, display: 'flex', alignItems: 'center', gap: 8 }}>
          🏆 Donor Leaderboard
          <span style={{ fontSize: 11, background: '#FFFBEB', color: '#92400E', padding: '2px 8px', borderRadius: 10, fontWeight: 500 }}>Top 10</span>
        </div>
        
        {/* Period selector */}
        <div style={{ display: 'flex', gap: 4, padding: '10px 16px', borderBottom: `1px solid ${t.border}` }}>
          {[
            { id: 'weekly', label: 'Weekly' },
            { id: 'monthly', label: 'Monthly' },
            { id: 'yearly', label: 'Yearly' },
            { id: 'lifetime', label: 'Lifetime' },
          ].map(p => (
            <button
              key={p.id}
              onClick={() => setPeriod(p.id)}
              style={{
                padding: '5px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
                fontSize: 12, fontWeight: period === p.id ? 600 : 400,
                background: period === p.id ? t.accent : (dark ? '#334155' : '#F3F4F6'),
                color: period === p.id ? '#fff' : t.text,
                transition: 'all 0.2s',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        {periodData.map((d, i) => (
          <div key={d.rank} style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px',
            borderBottom: i < periodData.length - 1 ? `1px solid ${t.border}` : 'none',
            background: i === 0 ? '#FFFBEB' : i === 1 ? '#F9FAFB' : i === 2 ? '#FEF2F2' : 'transparent',
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: i === 0 ? '#FBBF24' : i === 1 ? '#9CA3AF' : i === 2 ? '#D97706' : t.inputBg,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0,
            }}>{d.rank === 1 ? '🥇' : d.rank === 2 ? '🥈' : d.rank === 3 ? '🥉' : d.rank}</div>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#B91C1C', flexShrink: 0 }}>{d.initials}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{d.name}</div>
              <div style={{ fontSize: 11, color: t.muted }}>{d.city} · {d.bloodGroup}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: t.accent }}>{d.donations}</div>
              <div style={{ fontSize: 10, color: t.muted }}>donations</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ textAlign: 'center', marginTop: 12, fontSize: 12, color: t.muted }}>💪 You are ranked #1 in your city! Keep donating to maintain your lead.</div>
    </div>
  );
}

function RewardsTab({ t, donor, showCert, setShowCert, claimedRewards, setClaimedRewards, rewardsData }) {
  const milestones = rewardsData?.milestones || MILESTONE_REWARDS;
  return (
    <div>
      {showCert && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1001, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }} onClick={() => setShowCert(null)}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 40, maxWidth: 400, width: '100%', textAlign: 'center', position: 'relative', border: '4px solid #B91C1C' }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📜</div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#B91C1C', margin: '0 0 8px' }}>Certificate of Achievement</h2>
            <div style={{ height: 2, background: '#B91C1C', margin: '12px 0' }} />
            <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.6, margin: 0 }}>{showCert.text}</p>
            <p style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginTop: 16 }}>{donor.name}</p>
            <p style={{ fontSize: 12, color: '#6B7280', marginTop: 8 }}>BloodBridge Sentinel · Blood Warriors Foundation</p>
            <button onClick={() => setShowCert(null)} style={{ marginTop: 16, padding: '8px 24px', borderRadius: 8, border: 'none', background: '#B91C1C', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Close</button>
          </div>
        </div>
      )}

      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, marginBottom: 16, overflow: 'hidden' }}>
        <div style={{ padding: '14px 16px', borderBottom: `1px solid ${t.border}`, fontSize: 14, fontWeight: 600, color: t.text, display: 'flex', alignItems: 'center', gap: 8 }}>
          🎁 Milestone Rewards
          <span style={{ fontSize: 11, background: '#F0FDF4', color: '#16A34A', padding: '2px 8px', borderRadius: 10, fontWeight: 500 }}>{donor.donationsTillDate} donations</span>
        </div>
        {milestones.map((r, i) => {
          const unlocked = (rewardsData?.donations || donor.donationsTillDate) >= r.donations;
          const claimed = claimedRewards.includes(i);
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',            borderBottom: i < milestones.length - 1 ? `1px solid ${t.border}` : 'none', opacity: unlocked ? 1 : 0.5 }}>
              <div style={{ fontSize: 28 }}>{unlocked ? r.icon : '🔒'}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{r.title}</div>
                {r.partner && <div style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>{r.partnerLogo} {r.partner}</div>}
                <div style={{ fontSize: 11, color: t.muted, marginTop: 2 }}>{unlocked ? '✅ Unlocked' : `${r.donations} donations needed`}</div>
              </div>
              {unlocked && (
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => setShowCert({ text: `For completing ${r.donations} donation${r.donations > 1 ? 's' : ''}!\n"Every drop saves a life."` })} style={{ padding: '5px 12px', borderRadius: 8, border: 'none', background: '#FEF2F2', color: '#B91C1C', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>📜 View</button>
                  {r.partner && !claimed && <button onClick={() => setClaimedRewards(prev => [...prev, i])} style={{ padding: '5px 12px', borderRadius: 8, border: 'none', background: '#B91C1C', color: '#fff', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>🎁 Redeem</button>}
                  {claimed && r.partner && <span style={{ padding: '5px 12px', borderRadius: 8, background: '#F0FDF4', color: '#16A34A', fontSize: 11, fontWeight: 600 }}>Claimed ✓</span>}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: t.text, marginBottom: 10 }}>📈 Next Milestone Progress</div>
        {(() => {
          const next = milestones.find(r => (rewardsData?.donations || donor.donationsTillDate) < r.donations);
          const target = next?.donations || 25;
          const progress = Math.min(100, Math.round(((rewardsData?.donations || donor.donationsTillDate) / target) * 100));
          return (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: t.muted, marginBottom: 4 }}>
                <span>{rewardsData?.donations || donor.donationsTillDate} donations</span>
                <span>{target} donations needed for {next?.title || 'max'}</span>
              </div>
              <div style={{ height: 10, background: t.inputBg, borderRadius: 5, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg, #B91C1C, #EF4444)', borderRadius: 5, transition: 'width 0.6s ease' }} />
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

function NavBar({ t, donor, setShowProfile, handleLogout }) {
  const { dark, toggleTheme } = useTheme();
  return (
    <nav style={{ background: t.card, borderBottom: `1px solid ${t.border}`, padding: '0 24px', display: 'flex', alignItems: 'center', height: 56, position: 'sticky', top: 0, zIndex: 100, transition: 'all 0.3s' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 22 }}>🩸</span>
        <span style={{ fontWeight: 700, fontSize: 16, color: t.accent }}>BloodBridge</span>
      </div>
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={toggleTheme} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: t.muted, padding: 4 }} title="Toggle theme">{dark ? '☀️' : '🌙'}</button>
        <button onClick={() => setShowProfile(true)} style={{ width: 36, height: 36, borderRadius: '50%', background: '#FEF2F2', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#B91C1C' }} title="Profile">{donor.initials}</button>
        <button onClick={handleLogout} style={{ padding: '6px 14px', borderRadius: 8, border: `1px solid ${t.border}`, background: 'transparent', color: t.muted, fontSize: 12, cursor: 'pointer' }}>Logout</button>
      </div>
    </nav>
  );
}

function ProfileModal({ donor, onClose, t }) {
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 1001, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: 28, maxWidth: 400, width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: '#B91C1C', margin: '0 auto 12px' }}>{donor.initials}</div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: t.text, margin: 0 }}>{donor.name}</h2>
          <p style={{ fontSize: 13, color: t.muted, marginTop: 4 }}>Donor ID: {donor.id}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: 'Blood Group', value: donor.bloodGroup },
            { label: 'Phone', value: donor.phone },
            { label: 'City', value: donor.city },
            { label: 'Age', value: donor.age },
            { label: 'Gender', value: donor.gender },
            { label: 'Donor Type', value: donor.donorType },
            { label: 'Govt. Document', value: donor.govtDoc || 'Not uploaded' },
            { label: 'Registered Since', value: donor.registrationDate },
          ].map(f => (
            <div key={f.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${t.border}`, fontSize: 13 }}>
              <span style={{ color: t.muted }}>{f.label}</span>
              <span style={{ color: t.text, fontWeight: 500 }}>{f.value}</span>
            </div>
          ))}
        </div>
        <button onClick={onClose} style={{ width: '100%', padding: '10px 0', marginTop: 16, borderRadius: 8, border: 'none', background: t.accent, color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Close</button>
      </div>
    </div>
  );
}

function ReliabilityModal({ breakdown, score, explanation, onClose, t, dark }) {
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 1001, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: 28, maxWidth: 480, width: '100%', maxHeight: '90vh', overflow: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: t.text }}>⭐ Reliability Score Breakdown</div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 20, color: t.muted }}>✕</button>
        </div>

        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto', borderRadius: '50%', background: `conic-gradient(#7C3AED ${score}%, ${t.inputBg} ${score}%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 76, height: 76, borderRadius: '50%', background: t.card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: 22, fontWeight: 700, color: '#7C3AED' }}>{score}</span>
              <span style={{ fontSize: 10, color: t.muted }}>/ 100</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: 13, color: t.text, marginBottom: 16, fontStyle: 'italic', textAlign: 'center', lineHeight: 1.5 }}>
          {explanation}
        </div>

        <div style={{ border: `1px solid ${t.border}`, borderRadius: 10, overflow: 'hidden' }}>
          <div style={{ background: dark ? '#334155' : '#F9FAFB', padding: '10px 14px', borderBottom: `1px solid ${t.border}`, fontSize: 12, fontWeight: 600, color: t.text }}>Component Breakdown</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: dark ? '#1E293B' : '#F3F4F6' }}>
                <th style={{ textAlign: 'left', padding: '8px 14px', fontSize: 11, color: t.muted, fontWeight: 500, borderBottom: `1px solid ${t.border}` }}>Factor</th>
                <th style={{ textAlign: 'center', padding: '8px 14px', fontSize: 11, color: t.muted, fontWeight: 500, borderBottom: `1px solid ${t.border}` }}>Weight</th>
                <th style={{ textAlign: 'center', padding: '8px 14px', fontSize: 11, color: t.muted, fontWeight: 500, borderBottom: `1px solid ${t.border}` }}>Raw</th>
                <th style={{ textAlign: 'center', padding: '8px 14px', fontSize: 11, color: t.muted, fontWeight: 500, borderBottom: `1px solid ${t.border}` }}>Weighted</th>
              </tr>
            </thead>
            <tbody>
              {breakdown.map((comp, i) => (
                <tr key={i} style={{ borderBottom: i < breakdown.length - 1 ? `1px solid ${t.border}` : 'none' }}>
                  <td style={{ padding: '9px 14px', fontWeight: 500, color: t.text }}>{comp.name}</td>
                  <td style={{ padding: '9px 14px', textAlign: 'center', color: t.muted }}>{Math.round(comp.weight * 100)}%</td>
                  <td style={{ padding: '9px 14px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                      <div style={{ width: 40, height: 4, background: t.inputBg, borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${comp.raw}%`, background: comp.raw >= 80 ? '#16A34A' : comp.raw >= 60 ? '#D97706' : '#DC2626', borderRadius: 2 }} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600, color: t.text, minWidth: 30 }}>{Math.round(comp.raw)}</span>
                    </div>
                  </td>
                  <td style={{ padding: '9px 14px', textAlign: 'center', fontWeight: 600, color: '#7C3AED' }}>{comp.weighted.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ background: dark ? '#2D1B69' : '#F5F3FF' }}>
                <td style={{ padding: '10px 14px', fontWeight: 700, color: '#7C3AED' }}>Total Score</td>
                <td style={{ padding: '10px 14px', textAlign: 'center' }}></td>
                <td style={{ padding: '10px 14px', textAlign: 'center' }}></td>
                <td style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700, fontSize: 16, color: '#7C3AED' }}>{score}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div style={{ background: dark ? '#1E293B' : '#F9FAFB', borderRadius: 10, padding: 12, marginTop: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: t.text, marginBottom: 6 }}>📊 How It's Calculated</div>
          <div style={{ fontSize: 11, color: t.muted, lineHeight: 1.6 }}>
            • <strong>Frequency</strong>: More lifetime donations → higher score (up to 50)<br />
            • <strong>Recency</strong>: Recent donations weighted higher; decays exponentially over 6 months<br />
            • <strong>Response Ratio</strong>: Low call-to-donation ratio = reliable when contacted<br />
            • <strong>Consistency</strong>: Regular donation intervals score higher<br />
            • <strong>Eligibility</strong>: Maintaining active eligibility status earns a bonus<br />
            • <strong>Time Decay</strong>: Inactive donors lose points over time
          </div>
        </div>

        <button onClick={onClose} style={{ width: '100%', padding: '10px 0', marginTop: 16, borderRadius: 8, border: 'none', background: '#7C3AED', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Close</button>
      </div>
    </div>
  );
}

function getTheme(dark) {
  return dark ? {
    bg: '#0F172A', card: '#1E293B', cardBorder: '#334155',
    text: '#F1F5F9', muted: '#94A3B8', inputBg: '#334155',
    border: '#334155', accent: '#EF4444', accentHover: '#DC2626',
    accentBg: '#3B1A1A',
  } : {
    bg: '#F9FAFB', card: '#fff', cardBorder: '#E5E7EB',
    text: '#111827', muted: '#6B7280', inputBg: '#F3F4F6',
    border: '#E5E7EB', accent: '#B91C1C', accentHover: '#991B1B',
    accentBg: '#FEF2F2',
  };
}
