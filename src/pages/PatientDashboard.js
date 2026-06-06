import React, { useState } from 'react';

const panel = [
  { initials: 'RS', name: 'Rajesh Sharma', type: 'Bridge Donor', location: 'Hyderabad', donations: 10, risk: 'LOW', score: 110, avClass: 'av-green' },
  { initials: 'KP', name: 'Kiran Patel', type: 'Bridge Donor', location: 'Hyderabad', donations: 8, risk: 'LOW', score: 105, avClass: 'av-green' },
  { initials: 'MR', name: 'Mahesh Reddy', type: 'Regular Donor', location: 'Hyderabad', donations: 7, risk: 'LOW', score: 105, avClass: 'av-green' },
  { initials: 'VK', name: 'Vijay Kumar', type: 'Guest Donor', location: 'Secunderabad', donations: 3, risk: 'MED', score: 88, avClass: 'av-amber' },
  { initials: 'SP', name: 'Suresh Prasad', type: 'Emergency Donor', location: 'LB Nagar', donations: 1, risk: 'HIGH', score: 60, avClass: 'av-red' },
];

const history = [
  { date: '2025-04-12', donor: 'Rajesh Sharma', hospital: 'Kamineni Hospital', units: 2, status: 'Completed' },
  { date: '2025-01-08', donor: 'Kiran Patel', hospital: 'Kamineni Hospital', units: 2, status: 'Completed' },
  { date: '2024-10-15', donor: 'Mahesh Reddy', hospital: 'Kamineni Hospital', units: 2, status: 'Completed' },
  { date: '2024-07-20', donor: 'Rajesh Sharma', hospital: 'Kamineni Hospital', units: 2, status: 'Completed' },
];

export default function PatientDashboard() {
  const [emergency, setEmergency] = useState(false);
  const [requested, setRequested] = useState(false);

  const daysUntil = () => {
    const next = new Date('2025-07-18');
    const today = new Date();
    return Math.max(0, Math.ceil((next - today) / (1000 * 60 * 60 * 24)));
  };

  const panelHealth = Math.round(
    panel.filter(d => d.risk === 'LOW').length / panel.length * 100
  );

  return (
    <div>
      <div className="metrics">
        {[
          { val: `${daysUntil()}`, lbl: 'Days to next transfusion', sub: '2025-07-18', subCls: daysUntil() <= 7 ? 'badge-red' : 'badge-amber' },
          { val: `${panelHealth}%`, lbl: 'Panel health score', sub: '5 assigned donors', subCls: 'badge-green' },
          { val: '28', lbl: 'Total transfusions', sub: 'Since 2022', subCls: 'badge-blue' },
          { val: '21', lbl: 'Transfusion cycle (days)', sub: 'Next: Jul 18', subCls: 'badge-amber' },
        ].map((m, i) => (
          <div className="metric-card" key={i}>
            <div className="metric-val">{m.val}</div>
            <div className="metric-lbl">{m.lbl}</div>
            <div className="metric-sub"><span className={`badge ${m.subCls}`}>{m.sub}</span></div>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div className="panel-card">
          <div className="panel-title">
            <span>My profile</span>
            <span className="badge badge-blue">B Patient</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
            <div className="avatar av-blue" style={{
              width: 52, height: 52, fontSize: 18,
              background: '#bee3f8', color: '#2a69ac'
            }}>RS</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>Riya Sharma</div>
              <div style={{ fontSize: 13, color: '#718096' }}>Thalassemia Patient · Hyderabad</div>
              <div style={{ fontSize: 12, color: '#718096', marginTop: 2 }}>ID: patient-001 · Since 2022</div>
            </div>
          </div>
          {[
            { lbl: 'Blood group required', val: 'O Positive' },
            { lbl: 'Units per transfusion', val: '2 units' },
            { lbl: 'Transfusion frequency', val: 'Every 21 days' },
            { lbl: 'Estimated lifetime transfusions', val: '~600' },
            { lbl: 'Hospital', val: 'Kamineni Hospital' },
            { lbl: 'Care coordinator', val: 'Blood Warriors HYD' },
          ].map((s, i) => (
            <div className="stat-row" key={i}>
              <span style={{ color: '#718096' }}>{s.lbl}</span>
              <span style={{ fontWeight: 600 }}>{s.val}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="panel-card">
            <div className="panel-title">
              <span>Next transfusion</span>
              <span className={`badge ${daysUntil() <= 7 ? 'badge-red' : 'badge-amber'}`}>
                {daysUntil()} days away
              </span>
            </div>
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <div style={{ fontSize: 52, fontWeight: 700, color: daysUntil() <= 7 ? '#e24b4a' : '#ed8936' }}>
                {daysUntil()}
              </div>
              <div style={{ fontSize: 13, color: '#718096' }}>days until July 18, 2025</div>
              <div style={{ fontSize: 12, color: '#276749', marginTop: 4 }}>
                Donors alerted 7 days in advance ✓
              </div>
            </div>
            <div style={{ marginTop: 8 }}>
              {!requested ? (
                <button className="demo-btn demo-btn-primary"
                  style={{ marginBottom: 0 }}
                  onClick={() => setRequested(true)}>
                  ♥ Request emergency donor
                </button>
              ) : (
                <div style={{ background: '#f0fff4', borderRadius: 8, padding: 12, textAlign: 'center' }}>
                  <div style={{ color: '#276749', fontWeight: 600, fontSize: 13 }}>✓ Emergency request sent!</div>
                  <div style={{ color: '#718096', fontSize: 12, marginTop: 4 }}>
                    SENTINEL Escalation Agent notified · response within 30 min
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="panel-card">
            <div className="panel-title">
              <span>Panel health</span>
              <span className="badge badge-green">{panelHealth}% healthy</span>
            </div>
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                <span style={{ color: '#718096' }}>Overall health</span>
                <span style={{ fontWeight: 600, color: '#276749' }}>{panelHealth}%</span>
              </div>
              <div className="churn-bar-bg" style={{ height: 10 }}>
                <div style={{ height: '100%', width: `${panelHealth}%`, background: '#48bb78', borderRadius: 4 }} />
              </div>
            </div>
            {[
              { lbl: 'LOW risk donors', val: `${panel.filter(d => d.risk === 'LOW').length}`, green: true },
              { lbl: 'MED risk donors', val: `${panel.filter(d => d.risk === 'MED').length}`, amber: true },
              { lbl: 'HIGH risk donors', val: `${panel.filter(d => d.risk === 'HIGH').length}`, red: true },
            ].map((s, i) => (
              <div className="stat-row" key={i}>
                <span style={{ color: '#718096' }}>{s.lbl}</span>
                <span style={{ fontWeight: 600, color: s.green ? '#276749' : s.amber ? '#c05621' : '#c53030' }}>{s.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel-card" style={{ marginBottom: 14 }}>
        <div className="panel-title">
          <span>My donor panel</span>
          <span className="badge badge-blue">{panel.length} donors assigned</span>
        </div>
        {panel.map((d, i) => (
          <div key={i} className="donor-row">
            <div className={`avatar ${d.avClass}`}>{d.initials}</div>
            <div className="donor-info">
              <div className="donor-name">{d.name} · {d.type}</div>
              <div className="donor-sub">{d.location} · {d.donations} donations</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className={`badge ${d.risk === 'LOW' ? 'badge-green' : d.risk === 'MED' ? 'badge-amber' : 'badge-red'}`}>
                {d.risk} risk
              </span>
              <div className="score-bar-bg" style={{ marginTop: 4 }}>
                <div className="score-bar-fill" style={{
                  width: `${Math.round(d.score / 110 * 100)}%`,
                  background: d.score >= 100 ? '#48bb78' : d.score >= 80 ? '#ed8936' : '#e24b4a'
                }} />
              </div>
              <div style={{ fontSize: 10, color: '#718096', marginTop: 2 }}>{d.score}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="panel-card">
        <div className="panel-title">
          <span>Transfusion history</span>
          <span className="badge badge-blue">Last 4</span>
        </div>
        {history.map((h, i) => (
          <div key={i} className="donor-row">
            <div className="avatar av-green" style={{ fontSize: 11 }}>✓</div>
            <div className="donor-info">
              <div className="donor-name">{h.donor} · {h.hospital}</div>
              <div className="donor-sub">{h.date} · {h.units} units received</div>
            </div>
            <span className="badge badge-green">{h.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}