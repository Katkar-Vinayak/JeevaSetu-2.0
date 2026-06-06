import React, { useState } from 'react';

const requests = [
  { id: 1, patient: 'Riya Sharma', blood: 'O Positive', hospital: 'Kamineni Hospital', date: '2025-07-18', urgency: 'HIGH', distance: '2.3 km' },
  { id: 2, patient: 'Arjun Mehta', blood: 'O Positive', hospital: 'NIMS Hyderabad', date: '2025-07-25', urgency: 'MED', distance: '5.1 km' },
  { id: 3, patient: 'Priya Reddy', blood: 'O Positive', hospital: 'Apollo Hospital', date: '2025-08-02', urgency: 'LOW', distance: '8.7 km' },
];

const history = [
  { date: '2025-04-12', patient: 'Riya Sharma', hospital: 'Kamineni Hospital', units: 1 },
  { date: '2025-01-08', patient: 'Arjun Mehta', hospital: 'NIMS Hyderabad', units: 1 },
  { date: '2024-10-15', patient: 'Priya Reddy', hospital: 'Apollo Hospital', units: 1 },
  { date: '2024-07-20', patient: 'Riya Sharma', hospital: 'Kamineni Hospital', units: 1 },
];

export default function DonorDashboard() {
  const [accepted, setAccepted] = useState([]);
  const [declined, setDeclined] = useState([]);

  const accept = (id) => {
    setAccepted(prev => [...prev, id]);
    setDeclined(prev => prev.filter(d => d !== id));
  };

  const decline = (id) => {
    setDeclined(prev => [...prev, id]);
    setAccepted(prev => prev.filter(a => a !== id));
  };

  return (
    <div>
      <div className="metrics">
        {[
          { val: '10', lbl: 'Total donations', sub: 'Regular Donor', subCls: 'badge-green' },
          { val: '4', lbl: 'Patients helped', sub: 'Lifetime impact', subCls: 'badge-blue' },
          { val: '2025-07-18', lbl: 'Next eligible date', sub: 'O Positive', subCls: 'badge-amber' },
          { val: '3', lbl: 'Pending requests', sub: 'Action needed', subCls: 'badge-red' },
        ].map((m, i) => (
          <div className="metric-card" key={i}>
            <div className="metric-val" style={{ fontSize: i === 2 ? 18 : 28 }}>{m.val}</div>
            <div className="metric-lbl">{m.lbl}</div>
            <div className="metric-sub"><span className={`badge ${m.subCls}`}>{m.sub}</span></div>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div className="panel-card">
          <div className="panel-title">
            <span>Donor profile</span>
            <span className="badge badge-green">Active</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
            <div className="avatar av-green" style={{ width: 52, height: 52, fontSize: 18 }}>RS</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>Rajesh Sharma</div>
              <div style={{ fontSize: 13, color: '#718096' }}>Bridge Donor · Hyderabad</div>
              <div style={{ fontSize: 12, color: '#718096', marginTop: 2 }}>ID: donor-A1 · Joined 2022</div>
            </div>
          </div>
          {[
            { lbl: 'Blood group', val: 'O Positive' },
            { lbl: 'Donor type', val: 'Regular Donor' },
            { lbl: 'Calls to donations ratio', val: '1.00 (Excellent)' },
            { lbl: 'Eligibility status', val: 'Eligible', green: true },
            { lbl: 'Churn risk', val: 'LOW', green: true },
            { lbl: 'Panel assignments', val: '3 active patients' },
          ].map((s, i) => (
            <div className="stat-row" key={i}>
              <span style={{ color: '#718096' }}>{s.lbl}</span>
              <span style={{ fontWeight: 600, color: s.green ? '#276749' : '#1a202c' }}>{s.val}</span>
            </div>
          ))}
        </div>

        <div className="panel-card">
          <div className="panel-title">
            <span>My impact</span>
            <span className="badge badge-blue">Lifetime</span>
          </div>
          <div style={{ textAlign: 'center', padding: '16px 0', borderBottom: '0.5px solid #f0f0f0', marginBottom: 12 }}>
            <div style={{ fontSize: 48, fontWeight: 700, color: '#e24b4a' }}>10</div>
            <div style={{ fontSize: 13, color: '#718096' }}>Total donations made</div>
            <div style={{ fontSize: 12, color: '#276749', marginTop: 4 }}>≈ 10 lives impacted</div>
          </div>
          {[
            { lbl: 'Thalassemia patients supported', val: '4' },
            { lbl: 'Units of blood donated', val: '10' },
            { lbl: 'Years as active donor', val: '3 years' },
            { lbl: 'Transfusions enabled', val: '10' },
            { lbl: 'Donor reliability score', val: '98/100', green: true },
          ].map((s, i) => (
            <div className="stat-row" key={i}>
              <span style={{ color: '#718096' }}>{s.lbl}</span>
              <span style={{ fontWeight: 600, color: s.green ? '#276749' : '#1a202c' }}>{s.val}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel-card" style={{ marginBottom: 14 }}>
        <div className="panel-title">
          <span>Pending donation requests</span>
          <span className="badge badge-red">3 pending</span>
        </div>
        {requests.map(r => (
          <div key={r.id} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '10px 8px', borderBottom: '0.5px solid #f0f0f0',
            background: accepted.includes(r.id) ? '#f0fff4' : declined.includes(r.id) ? '#fff5f5' : 'white',
            borderRadius: 8
          }}>
            <div className="avatar" style={{
              background: r.urgency === 'HIGH' ? '#fed7d7' : r.urgency === 'MED' ? '#fefcbf' : '#c6f6d5',
              color: r.urgency === 'HIGH' ? '#9b2c2c' : r.urgency === 'MED' ? '#744210' : '#276749',
              width: 32, height: 32, fontSize: 11
            }}>
              {r.urgency}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{r.patient} · {r.blood}</div>
              <div style={{ fontSize: 12, color: '#718096' }}>{r.hospital} · {r.date} · {r.distance}</div>
            </div>
            {accepted.includes(r.id) ? (
              <span className="badge badge-green">Accepted ✓</span>
            ) : declined.includes(r.id) ? (
              <span className="badge badge-red">Declined</span>
            ) : (
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="demo-btn demo-btn-primary"
                  style={{ width: 'auto', padding: '6px 14px', marginBottom: 0, fontSize: 12 }}
                  onClick={() => accept(r.id)}>Accept</button>
                <button className="demo-btn"
                  style={{ width: 'auto', padding: '6px 14px', marginBottom: 0, fontSize: 12 }}
                  onClick={() => decline(r.id)}>Decline</button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="panel-card">
        <div className="panel-title">
          <span>Donation history</span>
          <span className="badge badge-blue">Last 4 donations</span>
        </div>
        {history.map((h, i) => (
          <div key={i} className="donor-row">
            <div className="avatar av-green" style={{ width: 32, height: 32, fontSize: 11 }}>✓</div>
            <div className="donor-info">
              <div className="donor-name">{h.patient} · {h.hospital}</div>
              <div className="donor-sub">{h.date} · {h.units} unit donated</div>
            </div>
            <span className="badge badge-green">Completed</span>
          </div>
        ))}
      </div>
    </div>
  );
}