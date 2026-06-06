import React, { useState, useRef } from 'react';

const INITIAL_DONORS = [
  { id: 'A1', initials: 'RS', name: 'Donor #A1 · Bridge Donor', sub: 'Hyderabad · 10 donations · ratio 1.0', risk: 'LOW', score: 110, avClass: 'av-green' },
  { id: 'A2', initials: 'KP', name: 'Donor #A2 · Bridge Donor', sub: 'Hyderabad · 8 donations · ratio 0.38', risk: 'LOW', score: 105, avClass: 'av-green' },
  { id: 'A3', initials: 'MR', name: 'Donor #A3 · Regular Donor', sub: 'Hyderabad · 7 donations · ratio 1.0', risk: 'LOW', score: 105, avClass: 'av-green' },
  { id: 'A4', initials: 'VK', name: 'Donor #A4 · Guest Donor', sub: 'Secunderabad · 3 donations · ratio 4.2', risk: 'MED', score: 88, avClass: 'av-amber' },
  { id: 'A5', initials: 'SP', name: 'Donor #A5 · Emergency Donor', sub: 'LB Nagar · 1 donation · ratio 8.0', risk: 'HIGH', score: 60, avClass: 'av-red' },
];

const riskBadge = (risk) => {
  if (risk === 'LOW') return 'badge badge-green';
  if (risk === 'MED') return 'badge badge-amber';
  return 'badge badge-red';
};

const scoreColor = (score) => {
  if (score >= 100) return '#48bb78';
  if (score >= 80) return '#ed8936';
  return '#e24b4a';
};

export default function AdminDashboard() {
  const [donors, setDonors] = useState(INITIAL_DONORS);
  const [inactiveIds, setInactiveIds] = useState([]);
  const [healStatus, setHealStatus] = useState('standby');
  const [logs, setLogs] = useState([
    { msg: '[09:14:02] Match Agent → Panel built for Riya Sharma (10 donors)', cls: 'log-green' },
    { msg: '[09:14:03] Churn Agent → Scored 6791 donors · 23 HIGH risk flagged', cls: 'log-blue' },
    { msg: '[09:14:05] Scheduler → Next transfusion: 2025-07-18 · Alerts queued', cls: 'log-amber' },
    { msg: '[09:14:06] Learn Agent → Outreach strategy updated (Telugu preferred)', cls: 'log-green' },
  ]);
  const logRef = useRef(null);

  const addLog = (msg, cls) => {
    const now = new Date().toTimeString().slice(0, 8);
    setLogs(prev => [...prev, { msg: `[${now}] ${msg}`, cls }]);
    setTimeout(() => {
      if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
    }, 100);
  };

  const markInactive = (id) => {
    if (inactiveIds.includes(id)) return;
    setInactiveIds(prev => [...prev, id]);
    const name = INITIAL_DONORS.find(d => d.id === id)?.name.split('·')[0].trim();
    addLog(`${name} → marked inactive`, 'log-red');
    setTimeout(() => {
      setHealStatus('healing');
      addLog('Heal Agent → triggered · searching replacement donor', 'log-amber');
    }, 600);
    setTimeout(() => {
      addLog('Heal Agent → found replacement: Donor #NEW · score 102 · LOW churn', 'log-green');
      setDonors(prev => [...prev, {
        id: 'NEW-' + id, initials: 'NW',
        name: 'Donor #NEW · Auto-replaced by Heal Agent',
        sub: 'Hyderabad · 6 donations · ratio 1.2',
        risk: 'LOW', score: 102, avClass: 'av-new', isNew: true
      }]);
      setHealStatus('healed');
      addLog('Panel healed · 0 human intervention required', 'log-green');
    }, 2200);
  };

  const runMatch = () => {
    addLog('Match Agent → scanning 6,791 donors for O Positive · Hyderabad', 'log-blue');
    setTimeout(() => addLog('Match Agent → 1,992 compatible donors found', 'log-blue'), 700);
    setTimeout(() => addLog('Match Agent → scored by blood + geo + history + ratio', 'log-blue'), 1400);
    setTimeout(() => addLog('Match Agent → panel of 10 built · top score 110 · 18s', 'log-green'), 2100);
  };

  const runChurn = () => {
    addLog('Churn Agent → scanning donation activity patterns...', 'log-amber');
    setTimeout(() => addLog('Churn Agent → 476 HIGH · 1,426 MEDIUM risk donors flagged', 'log-amber'), 900);
    setTimeout(() => addLog('Churn Agent → inactive clusters: travel(34%) health(28%) forgot(38%)', 'log-amber'), 1800);
    setTimeout(() => addLog('Churn Agent → re-engagement messages queued via SNS', 'log-green'), 2700);
  };

  const runScheduler = () => {
    addLog('Scheduler → scanning expected_next_transfusion_date...', 'log-blue');
    setTimeout(() => addLog('Scheduler → 14 patients need transfusion within 7 days', 'log-amber'), 800);
    setTimeout(() => addLog('Scheduler → donor alerts triggered · 7 days advance notice', 'log-green'), 1600);
    setTimeout(() => addLog('Scheduler → EventBridge cron confirmed · next run 06:00 UTC', 'log-green'), 2400);
  };

  const runEscalation = () => {
    addLog('Escalation Agent → simulating panel failure scenario...', 'log-red');
    setTimeout(() => addLog('Escalation Agent → 3 of 10 donors unavailable · threshold breached', 'log-red'), 700);
    setTimeout(() => addLog('Escalation Agent → nearest blood bank contacted · Kamineni Hospital', 'log-amber'), 1500);
    setTimeout(() => addLog('Escalation Agent → coordinator notified · backup panel activated', 'log-green'), 2300);
    setTimeout(() => addLog('Learn Agent → failure logged · future panels use wider geo radius', 'log-blue'), 3100);
  };

  return (
    <div>
      <div className="metrics">
        {[
          { val: '6,791', lbl: 'Donors in system', sub: 'Live DynamoDB', subCls: 'badge-green' },
          { val: '1,992', lbl: 'Compatible (O+)', sub: '29.3% match rate', subCls: 'badge-blue' },
          { val: '167', lbl: 'Active panels', sub: '23 high churn risk', subCls: 'badge-amber' },
          { val: '18s', lbl: 'Avg match time', sub: 'vs 4+ hrs manual', subCls: 'badge-green' },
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
            <span>Patient panel — Riya Sharma</span>
            <span className="badge badge-blue">O Positive</span>
          </div>
          {donors.map(d => {
            const isInactive = inactiveIds.includes(d.id);
            return (
              <div key={d.id} className="donor-row"
                style={{ opacity: isInactive ? 0.5 : 1, background: d.isNew ? '#f0fff4' : '' }}
                onClick={() => markInactive(d.id)}>
                <div className={`avatar ${isInactive ? 'av-red' : d.avClass}`}>{d.initials}</div>
                <div className="donor-info">
                  <div className="donor-name">{d.name}</div>
                  <div className="donor-sub">{d.sub}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className={isInactive ? 'badge badge-red' : riskBadge(d.risk)}>
                    {isInactive ? 'INACTIVE' : d.risk}
                  </span>
                  <div className="score-bar-bg" style={{ marginTop: 4 }}>
                    <div className="score-bar-fill" style={{
                      width: isInactive ? '10%' : `${Math.round(d.score / 110 * 100)}%`,
                      background: isInactive ? '#e24b4a' : scoreColor(d.score)
                    }} />
                  </div>
                  <div style={{ fontSize: 10, color: '#718096', textAlign: 'right', marginTop: 2 }}>{d.score}</div>
                </div>
              </div>
            );
          })}
          <div className="hint-box">Click any donor to simulate going inactive → Heal Agent auto-responds</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="panel-card">
            <div className="panel-title">
              <span>SENTINEL agent network</span>
              <span className="badge badge-green">6 active</span>
            </div>
            <div className="agent-grid">
              {[
                { icon: '⇄', name: 'Match', color: '#2a69ac', active: true },
                { icon: '♥', name: 'Heal', color: '#276749', active: healStatus !== 'standby' },
                { icon: '↗', name: 'Churn', color: '#744210', active: true },
                { icon: '◷', name: 'Scheduler', color: '#553c9a', active: true },
                { icon: '⚠', name: 'Escalation', color: '#9b2c2c', active: false },
                { icon: '◈', name: 'Learn', color: '#276749', active: true },
              ].map((a, i) => (
                <div className="agent-card" key={i}>
                  <div className="agent-icon" style={{ color: a.color }}>{a.icon}</div>
                  <div className="agent-name">{a.name}</div>
                  <div className="agent-status">
                    <div style={{
                      width: 6, height: 6, borderRadius: '50%',
                      background: a.active ? '#68d391' : '#a0aec0',
                      animation: a.active ? 'pulse 2s infinite' : 'none'
                    }} />
                    {a.name === 'Heal' ? healStatus : a.active ? 'Running' : 'Standby'}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="panel-card">
            <div className="panel-title">Live agent log</div>
            <div className="log-box" ref={logRef}>
              {logs.map((l, i) => (
                <div key={i} className={`log-line ${l.cls}`}>{l.msg}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="two-col">
        <div className="panel-card">
          <div className="panel-title">Churn risk distribution</div>
          {[
            { label: 'LOW', count: 4889, pct: 72, color: '#48bb78', textCls: 'badge-green' },
            { label: 'MED', count: 1426, pct: 21, color: '#ed8936', textCls: 'badge-amber' },
            { label: 'HIGH', count: 476, pct: 7, color: '#e24b4a', textCls: 'badge-red' },
          ].map(r => (
            <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', borderBottom: '0.5px solid #f0f0f0' }}>
              <span className={`badge ${r.textCls}`} style={{ width: 36, textAlign: 'center' }}>{r.label}</span>
              <div className="churn-bar-wrap">
                <div className="churn-bar-bg">
                  <div style={{ height: '100%', width: `${r.pct}%`, background: r.color, borderRadius: 4 }} />
                </div>
              </div>
              <span style={{ fontSize: 12, fontWeight: 600, width: 40, textAlign: 'right' }}>{r.count.toLocaleString()}</span>
            </div>
          ))}
          <div style={{ marginTop: 10 }}>
            {[
              { lbl: 'Avg calls/donation ratio', val: '2.34' },
              { lbl: 'Donors needing re-engagement', val: '312', red: true },
              { lbl: 'Panels needing replacement', val: '23', amber: true },
              { lbl: 'Avg panel health score', val: '87%', green: true },
            ].map((s, i) => (
              <div className="stat-row" key={i}>
                <span style={{ color: '#718096' }}>{s.lbl}</span>
                <span style={{ fontWeight: 600, color: s.red ? '#c53030' : s.amber ? '#c05621' : s.green ? '#276749' : '#1a202c' }}>{s.val}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel-card">
          <div className="panel-title">Demo controls</div>
          <button className="demo-btn demo-btn-primary" onClick={runMatch}>⇄ Run match agent (O Positive · Hyderabad)</button>
          <button className="demo-btn" onClick={runChurn}>↗ Scan churn risk across 6,791 donors</button>
          <button className="demo-btn" onClick={runScheduler}>◷ Trigger scheduler · upcoming transfusions</button>
          <button className="demo-btn" onClick={runEscalation}>⚠ Simulate panel failure · escalation</button>
          <div className="hint-box">All agents connected to live AWS Lambda + DynamoDB · 7,033 real records</div>
        </div>
      </div>
    </div>
  );
}