import { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import API from '../services/api';

const BLOOD_GROUPS = [
  'O Positive', 'O Negative', 'A Positive', 'A Negative',
  'B Positive', 'B Negative', 'AB Positive', 'AB Negative',
];

const URGENCY_COLORS = { Critical: '#DC2626', High: '#D97706', Medium: '#2563EB', Low: '#16A34A' };
const URGENCY_BGS = { Critical: '#FEF2F2', High: '#FFFBEB', Medium: '#EFF6FF', Low: '#F0FDF4' };

export default function MatchingPanel() {
  const { dark } = useTheme();
  const t = getTheme(dark);

  const [selectedBG, setSelectedBG] = useState('');
  const [maxDonors, setMaxDonors] = useState(8);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [error, setError] = useState('');

  async function handleRunMatch() {
    setRunning(true);
    setError('');
    setResult(null);
    setShowDetails(false);

    try {
      const data = await API.runMatching(selectedBG, maxDonors);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to run matching. Is the backend running?');
    } finally {
      setRunning(false);
    }
  }

  return (
    <div style={{
      background: t.card,
      border: `1px solid ${t.border}`,
      borderRadius: 12,
      padding: 20,
      marginBottom: 20,
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 16,
      }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: t.text }}>
            🤖 Auto-Match · Donor-Patient Panel Builder
          </div>
          <div style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>
            AI-driven urgency-based matching — sorts patients by days until transfusion, assigns best-fit donors
          </div>
        </div>
        {result && (
          <button onClick={() => { setResult(null); setError(''); }}
            style={{
              background: 'transparent', border: `1px solid ${t.border}`, borderRadius: 8,
              padding: '5px 12px', fontSize: 12, color: t.muted, cursor: 'pointer',
            }}>
            ✕ Clear
          </button>
        )}
      </div>

      {/* Controls */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 12,
        alignItems: 'flex-end', marginBottom: 16,
      }}>
        {/* Blood group selector */}
        <div>
          <div style={{ fontSize: 12, fontWeight: 500, color: t.text, marginBottom: 6 }}>
            Blood Group
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            <button onClick={() => setSelectedBG('')} style={{
              padding: '5px 10px', borderRadius: 8, fontSize: 12, fontWeight: 500,
              cursor: 'pointer', transition: 'all 0.15s',
              background: !selectedBG ? '#B91C1C' : dark ? '#334155' : '#F9FAFB',
              color: !selectedBG ? '#fff' : t.text,
              border: !selectedBG ? '1px solid #B91C1C' : `1px solid ${t.border}`,
            }}>All Groups</button>
            {BLOOD_GROUPS.map(bg => (
              <button key={bg} onClick={() => setSelectedBG(bg)} style={{
                padding: '5px 10px', borderRadius: 8, fontSize: 11, fontWeight: 500,
                cursor: 'pointer', transition: 'all 0.15s',
                background: selectedBG === bg ? '#B91C1C' : dark ? '#334155' : '#F9FAFB',
                color: selectedBG === bg ? '#fff' : t.text,
                border: selectedBG === bg ? '1px solid #B91C1C' : `1px solid ${t.border}`,
              }}>
                {bg.replace(' Positive', '+').replace(' Negative', '-')}
              </button>
            ))}
          </div>
        </div>

        {/* Max donors */}
        <div>
          <div style={{ fontSize: 12, fontWeight: 500, color: t.text, marginBottom: 6 }}>
            Max Donors: <strong>{maxDonors}</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="range" min={1} max={20} value={maxDonors}
              onChange={e => setMaxDonors(Number(e.target.value))}
              style={{ width: 100, accentColor: '#B91C1C' }}
            />
            <div style={{
              background: dark ? '#334155' : '#F3F4F6', borderRadius: 6,
              padding: '2px 10px', fontSize: 13, fontWeight: 600,
              color: t.text, minWidth: 24, textAlign: 'center',
            }}>
              {maxDonors}
            </div>
          </div>
        </div>

        {/* Run button */}
        <button onClick={handleRunMatch} disabled={running}
          style={{
            padding: '10px 28px', borderRadius: 8, fontSize: 13, fontWeight: 600,
            cursor: running ? 'not-allowed' : 'pointer',
            background: running ? (dark ? '#374151' : '#9CA3AF') : '#B91C1C',
            color: '#fff', border: 'none', transition: 'all 0.2s',
            whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 8,
          }}>
          {running ? (
            <>
              <span style={{
                width: 14, height: 14, borderRadius: '50%',
                border: '2px solid rgba(255,255,255,0.3)',
                borderTopColor: '#fff', animation: 'spin 0.8s linear infinite',
                display: 'inline-block',
              }} />
              Matching...
            </>
          ) : (
            <>
              ⚡ {selectedBG ? `Match ${selectedBG.replace(' Positive', '+').replace(' Negative', '-')}` : 'Match All Groups'}
            </>
          )}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 8,
          padding: '10px 14px', fontSize: 13, color: '#991B1B', marginBottom: 12,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Loading animation */}
      {running && (
        <div style={{
          background: dark ? '#1E293B' : '#F9FAFB', borderRadius: 10,
          padding: 24, textAlign: 'center', color: t.muted, fontSize: 13,
          marginBottom: 12,
        }}>
          <div style={{ fontSize: 28, marginBottom: 8 }}>🧬</div>
          <div style={{ fontWeight: 600, marginBottom: 4, color: t.text }}>
            {selectedBG
              ? `Analyzing patients needing ${selectedBG.replace(' Positive', '+').replace(' Negative', '-')}...`
              : 'Scanning all blood groups across India...'}
          </div>
          <div style={{ fontSize: 12, color: t.muted }}>
            Sorting by urgency · Finding best-fit donors · Building panels
          </div>
          <div style={{
            height: 4, background: dark ? '#334155' : '#E5E7EB', borderRadius: 2,
            margin: '14px auto 0', maxWidth: 200, overflow: 'hidden',
          }}>
            <div style={{
              height: '100%', width: '60%', background: '#B91C1C',
              borderRadius: 2, animation: 'pulse 1s infinite',
            }} />
          </div>
        </div>
      )}

      {/* Results */}
      {result && !running && (
        <div style={{ animation: 'fadeIn 0.4s ease' }}>
          {/* Summary cards */}
          {result.totalPatientsProcessed !== undefined ? (
            <FullMatchSummary result={result} t={t} dark={dark} showDetails={showDetails} setShowDetails={setShowDetails} />
          ) : (
            <SingleGroupSummary result={result} t={t} dark={dark} maxDonors={maxDonors} showDetails={showDetails} setShowDetails={setShowDetails} />
          )}
        </div>
      )}
    </div>
  );
}

function SingleGroupSummary({ result, t, dark, maxDonors, showDetails, setShowDetails }) {
  return (
    <>
      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 14 }}>
        {[
          { label: 'Patients Matched', value: result.patientsProcessed, color: '#2563EB', bg: '#EFF6FF', sub: 'needing this blood type' },
          { label: 'Donors Assigned', value: result.donorsAssigned, color: '#16A34A', bg: '#F0FDF4', sub: `${result.compatibleDonorBGs?.join(', ') || ''} donors` },
          { label: 'Panels Created', value: result.panelsCreated, color: '#7C3AED', bg: '#F5F3FF', sub: `${maxDonors} donors max per panel` },
          { label: 'Donors Remaining', value: result.donorsRemaining, color: '#D97706', bg: '#FFFBEB', sub: 'still available in pool' },
        ].map(c => (
          <div key={c.label} style={{ background: c.bg, borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ fontSize: 11, color: '#6B7280', marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: c.color }}>{c.value?.toLocaleString()}</div>
            <div style={{ fontSize: 10, color: '#9CA3AF', marginTop: 2 }}>{c.sub}</div>
          </div>
        ))}
      </div>

      {/* Insight bar */}
      <div style={{
        background: result.patientsProcessed > 0 ? '#F0FDF4' : '#FEF2F2',
        border: `1px solid ${result.patientsProcessed > 0 ? '#BBF7D0' : '#FECACA'}`,
        borderRadius: 10, padding: '12px 16px', marginBottom: 14,
        display: 'flex', alignItems: 'center', gap: 10, fontSize: 13,
      }}>
        <span style={{ fontSize: 18 }}>{result.patientsProcessed > 0 ? '✅' : '⚠️'}</span>
        <div style={{ color: t.text }}>
          {result.message}
        </div>
      </div>

      {/* Panel details */}
      {result.panels?.length > 0 && (
        <div>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10,
          }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: t.text }}>
              📋 {result.panels.length} Patient Panels Generated
            </div>
            <button onClick={() => setShowDetails(v => !v)} style={{
              background: 'transparent', border: `1px solid ${t.border}`, borderRadius: 8,
              padding: '4px 12px', fontSize: 12, cursor: 'pointer', color: t.muted,
            }}>
              {showDetails ? '▲ Hide details' : '▼ Show details'}
            </button>
          </div>

          {showDetails && (
            <div style={{ animation: 'fadeIn 0.3s ease' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: dark ? '#1E293B' : '#F9FAFB' }}>
                    {['#', 'Patient', 'Hospital', 'Days Left', 'Urgency', 'Donors'].map(h => (
                      <th key={h} style={{
                        textAlign: 'left', padding: '8px 10px',
                        fontSize: 11, color: t.muted, fontWeight: 500,
                        borderBottom: `1px solid ${t.border}`,
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.panels.map((p, i) => (
                    <tr key={p.id} style={{
                      borderBottom: `1px solid ${t.border}`,
                      background: i % 2 === 0 ? 'transparent' : (dark ? '#1E293B' : '#FAFAFA'),
                    }}>
                      <td style={{ padding: '9px 10px', color: t.muted, fontWeight: 600 }}>{i + 1}</td>
                      <td style={{ padding: '9px 10px', fontWeight: 600, color: t.text }}>{p.patientName}</td>
                      <td style={{ padding: '9px 10px', color: t.muted }}>{p.hospital}</td>
                      <td style={{ padding: '9px 10px', fontWeight: 600, color: t.text }}>{p.daysUntilNext}d</td>
                      <td style={{ padding: '9px 10px' }}>
                        <span style={{
                          background: URGENCY_BGS[p.urgency] || '#F3F4F6',
                          color: URGENCY_COLORS[p.urgency] || '#6B7280',
                          padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600,
                        }}>{p.urgency}</span>
                      </td>
                      <td style={{ padding: '9px 10px' }}>
                        <span style={{
                          background: '#F0FDF4', color: '#16A34A',
                          padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600,
                        }}>{p.donorCount} donors</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </>
  );
}

function FullMatchSummary({ result, t, dark, showDetails, setShowDetails }) {
  return (
    <>
      {/* Summary metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 14 }}>
        {[
          { label: 'Total Patients', value: result.totalPatientsProcessed, color: '#2563EB', bg: '#EFF6FF', sub: 'matched across all groups' },
          { label: 'Total Donors', value: result.totalDonorsAssigned, color: '#16A34A', bg: '#F0FDF4', sub: 'assigned to panels' },
          { label: 'Panels Created', value: result.totalPanelsCreated, color: '#7C3AED', bg: '#F5F3FF', sub: 'patient-donor groups' },
          { label: 'Blood Groups', value: result.results?.filter(r => r.patientsProcessed > 0).length || 0, color: '#D97706', bg: '#FFFBEB', sub: 'with active matches' },
        ].map(c => (
          <div key={c.label} style={{ background: c.bg, borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ fontSize: 11, color: '#6B7280', marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: c.color }}>{c.value?.toLocaleString()}</div>
            <div style={{ fontSize: 10, color: '#9CA3AF', marginTop: 2 }}>{c.sub}</div>
          </div>
        ))}
      </div>

      {/* Message bar */}
      <div style={{
        background: '#F0FDF4', border: '1px solid #BBF7D0',
        borderRadius: 10, padding: '12px 16px', marginBottom: 14,
        display: 'flex', alignItems: 'center', gap: 10, fontSize: 13,
      }}>
        <span style={{ fontSize: 18 }}>✅</span>
        <div style={{ color: t.text }}>{result.message}</div>
      </div>

      {/* Per-group breakdown */}
      <div>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10,
        }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: t.text }}>
            📊 Per-Group Breakdown
          </div>
          <button onClick={() => setShowDetails(v => !v)} style={{
            background: 'transparent', border: `1px solid ${t.border}`, borderRadius: 8,
            padding: '4px 12px', fontSize: 12, cursor: 'pointer', color: t.muted,
          }}>
            {showDetails ? '▲ Hide' : '▼ Show groups'}
          </button>
        </div>

        {showDetails && (
          <div style={{ display: 'grid', gap: 8, animation: 'fadeIn 0.3s ease' }}>
            {result.results?.filter(r => r.patientsProcessed > 0 || r.donorsAssigned > 0).map((bgResult, i) => (
              <div key={i} style={{
                background: dark ? '#1E293B' : '#F9FAFB',
                borderRadius: 8, padding: '12px 14px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 16, fontWeight: 700, color: t.text }}>
                    {bgResult.bloodGroup?.replace(' Positive', '+').replace(' Negative', '-')}
                  </span>
                  <span style={{ fontSize: 12, color: t.muted }}>
                    {bgResult.compatibleDonorBGs?.join(', ')}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
                  <span><strong style={{ color: '#2563EB' }}>{bgResult.patientsProcessed}</strong> <span style={{ color: t.muted }}>patients</span></span>
                  <span><strong style={{ color: '#16A34A' }}>{bgResult.donorsAssigned}</strong> <span style={{ color: t.muted }}>donors</span></span>
                  <span><strong style={{ color: '#7C3AED' }}>{bgResult.panelsCreated}</strong> <span style={{ color: t.muted }}>panels</span></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function getTheme(dark) {
  return dark ? {
    card: '#1E293B', border: '#334155',
    text: '#F1F5F9', muted: '#94A3B8', inputBg: '#334155',
  } : {
    card: '#fff', border: '#E5E7EB',
    text: '#111827', muted: '#6B7280', inputBg: '#F3F4F6',
  };
}
