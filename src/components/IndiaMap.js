import { useState, useEffect, useMemo } from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from 'react-simple-maps';
import { scaleQuantize } from 'd3-scale';
import { STATE_HEATMAP_DATA, BLOOD_BANK_LOCATIONS, CITY_CHURN_DATA } from '../data/mockData';
import API from '../services/api';

const INDIA_TOPOJSON = 'https://gramener.com/cartogram/maps/india-states.json';
const TOPO_OBJECT_KEY = 'india-states-edited-2';
const STATE_PROPERTY = 'NAME_1';

// Fallback data for states not in our dataset (will show neutral)
const defaultState = { churn: 0, donors: 0, alerts: 0 };

// Build a lookup map: state name -> data
const buildDataMapFrom = (data) => {
  const map = {};
  data.forEach(d => {
    map[d.state.toLowerCase()] = d;
  });
  return map;
};

const COLOR_RANGE = [
  '#16A34A', // green-600
  '#22C55E', // green-500
  '#4ADE80', // green-400
  '#86EFAC', // green-300
  '#FDE047', // yellow-300
  '#FACC15', // yellow-400
  '#F97316', // orange-500
  '#EA580C', // orange-600
  '#DC2626', // red-600
  '#B91C1C', // red-700
];

const METRICS = [
  { key: 'churn', label: 'Churn Risk', unit: '/90', domain: [0, 90], color: '#3B82F6', desc: 'Donor churn risk score' },
  { key: 'donors', label: 'Donor Count', unit: '', domain: [0, 800], color: '#8B5CF6', desc: 'Number of registered donors' },
  { key: 'alerts', label: 'Active Alerts', unit: '', domain: [0, 10], color: '#EF4444', desc: 'Active emergency alert count' },
];

function getColorScale(domain) {
  return scaleQuantize().domain(domain).range(COLOR_RANGE);
}

function getStateName(geo) {
  return geo.properties?.[STATE_PROPERTY] || '';
}

export default function IndiaMap({ dark }) {
  const [tooltip, setTooltip] = useState(null);
  const [hoveredMarker, setHoveredMarker] = useState(null);
  const [heatmapData, setHeatmapData] = useState(STATE_HEATMAP_DATA);
  const [dataSource, setDataSource] = useState('mock');
  const [metric, setMetric] = useState('churn');
  const [selectedState, setSelectedState] = useState(null);
  const dataMap = useMemo(() => buildDataMapFrom(heatmapData), [heatmapData]);

  const activeMetric = METRICS.find(m => m.key === metric) || METRICS[0];
  const colorScale = useMemo(() => getColorScale(activeMetric.domain), [activeMetric.domain]);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Cities filtered for selected state
  const stateCities = useMemo(() => {
    if (!selectedState) return [];
    return CITY_CHURN_DATA.filter(c => c.state.toLowerCase() === selectedState.toLowerCase());
  }, [selectedState]);

  // Fetch live state heatmap data from backend API
  useEffect(() => {
    const fetchHeatmap = async () => {
      try {
        const data = await API.getStateHeatmap();
        if (data && data.length > 0) {
          setHeatmapData(data);
          setDataSource('api');
        }
      } catch {
        // API unavailable — keep using mock data
      }
    };
    fetchHeatmap();
  }, []);

  const t = dark ? {
    card: '#1E293B', cardBorder: '#334155',
    text: '#F1F5F9', muted: '#94A3B8', border: '#334155', inputBg: '#334155',
  } : {
    card: '#fff', cardBorder: '#E5E7EB',
    text: '#111827', muted: '#6B7280', border: '#E5E7EB', inputBg: '#F3F4F6',
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* Metric Selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: t.muted }}>View:</span>
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            onBlur={() => setTimeout(() => setDropdownOpen(false), 150)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '7px 14px', borderRadius: 8,
              background: t.inputBg, border: `1px solid ${t.border}`,
              color: t.text, fontSize: 13, fontWeight: 600,
              cursor: 'pointer', whiteSpace: 'nowrap',
            }}
          >
            <span style={{
              width: 8, height: 8, borderRadius: '50%',
              background: activeMetric.color, display: 'inline-block',
            }} />
            {activeMetric.label}
            <span style={{ fontSize: 9, color: t.muted, marginLeft: 2 }}>▼</span>
          </button>
          {dropdownOpen && (
            <div
              style={{
                position: 'absolute', top: '100%', left: 0, marginTop: 4,
                background: t.card, border: `1px solid ${t.border}`,
                borderRadius: 10, padding: 4, zIndex: 50,
                boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                minWidth: 180,
              }}
            >
              {METRICS.map(m => (
                <button
                  key={m.key}
                  onClick={() => { setMetric(m.key); setDropdownOpen(false); }}
                  style={{
                    display: 'block', width: '100%',
                    padding: '8px 12px', borderRadius: 8,
                    border: 'none', background: metric === m.key ? (dark ? '#334155' : '#F3F4F6') : 'transparent',
                    color: t.text, fontSize: 12, textAlign: 'left', cursor: 'pointer',
                  }}
                  onMouseEnter={e => e.target.style.background = dark ? '#334155' : '#F3F4F6'}
                  onMouseLeave={e => { if (metric !== m.key) e.target.style.background = 'transparent'; }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{
                      width: 6, height: 6, borderRadius: '50%',
                      background: m.color, display: 'inline-block', flexShrink: 0,
                    }} />
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{m.label}</div>
                      <div style={{ fontSize: 10, color: t.muted }}>{m.desc}</div>
                    </div>
                    {metric === m.key && (
                      <span style={{ marginLeft: 'auto', fontSize: 11, color: m.color }}>✓</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
        <span style={{ fontSize: 11, color: t.muted }}>
          States colored by {activeMetric.label.toLowerCase()}
        </span>
      </div>

      {/* Map Container */}
      <div
        style={{
          width: '100%',
          height: 500,
          background: dark ? '#0F172A' : '#F8FAFC',
          borderRadius: 12,
          overflow: 'hidden',
          border: `1px solid ${t.border}`,
        }}
      >
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{
            scale: 850,
            center: [78.9629, 22.5937], // center of India
          }}
          style={{ width: '100%', height: '100%' }}
        >
          <ZoomableGroup
            zoom={1}
            minZoom={0.8}
            maxZoom={6}
            translateExtent={[
              [-200, -200],
              [1200, 1200],
            ]}
          >
            {/* Layer 1: India national outline (thick, non-interactive) */}
            <Geographies geography={INDIA_TOPOJSON}>
              {({ geographies }) =>
                geographies.map(geo => (
                  <Geography
                    key={`outline-${geo.rsmKey}`}
                    geography={geo}
                    style={{
                      default: {
                        fill: 'transparent',
                        stroke: dark ? '#94A3B8' : '#1E293B',
                        strokeWidth: 2.5,
                        outline: 'none',
                      },
                      hover: { fill: 'transparent', stroke: dark ? '#94A3B8' : '#1E293B', strokeWidth: 2.5, outline: 'none' },
                      pressed: { fill: 'transparent', stroke: dark ? '#94A3B8' : '#1E293B', strokeWidth: 2.5, outline: 'none' },
                    }}
                    pointerEvents="none"
                  />
                ))
              }
            </Geographies>

            {/* Layer 2: State heatmap fills (interactive) */}
            <Geographies geography={INDIA_TOPOJSON}>
              {({ geographies }) =>
                geographies.map(geo => {
                  const stateName = getStateName(geo);
                  const stateData = dataMap[stateName.toLowerCase()] || defaultState;
                  const metricValue = stateData[metric] || 0;
                  const hasData = metricValue > 0;
                  const fillColor = hasData ? colorScale(metricValue) : (dark ? '#1E293B' : '#F0F0F0');

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      style={{
                        default: {
                          fill: fillColor,
                          stroke: dark ? '#475569' : '#94A3B8',
                          strokeWidth: 0.7,
                          outline: 'none',
                          transition: 'all 0.15s ease',
                        },
                        hover: {
                          fill: fillColor,
                          stroke: dark ? '#E2E8F0' : '#1E293B',
                          strokeWidth: 1.5,
                          outline: 'none',
                          cursor: 'pointer',
                        },
                        pressed: {
                          fill: fillColor,
                          stroke: dark ? '#F1F5F9' : '#000000',
                          strokeWidth: 2,
                          outline: 'none',
                        },
                      }}
                      onClick={() => {
                        setSelectedState(prev => prev === stateName ? null : stateName);
                      }}
                      onMouseEnter={(evt) => {
                        setHoveredMarker(null);
                        setTooltip({
                          type: 'state',
                          state: stateName,
                          churn: stateData.churn || 0,
                          donors: stateData.donors || 0,
                          alerts: stateData.alerts || 0,
                          metric,
                          metricValue,
                          metricLabel: activeMetric.label,
                          x: evt.clientX,
                          y: evt.clientY,
                        });
                      }}
                      onMouseMove={(evt) => {
                        setTooltip(prev => prev && prev.type === 'state' ? {
                          ...prev,
                          x: evt.clientX,
                          y: evt.clientY,
                        } : null);
                      }}
                      onMouseLeave={() => {
                        if (!hoveredMarker) {
                          setTooltip(null);
                        }
                      }}
                    />
                  );
                })
              }
            </Geographies>

            {/* Blood Bank Markers */}
            {BLOOD_BANK_LOCATIONS.map(bb => {
              const markerSize = Math.min(Math.max(bb.units / 10, 4), 10);
              const markerColor =
                bb.status === 'critical' ? '#DC2626' :
                bb.status === 'moderate' ? '#F59E0B' :
                '#16A34A';

              return (
                <Marker key={bb.id} coordinates={[bb.lon, bb.lat]}>
                  <circle
                    r={markerSize}
                    fill={markerColor}
                    stroke={dark ? '#1E293B' : '#FFFFFF'}
                    strokeWidth={1.5}
                    style={{
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(evt) => {
                      setHoveredMarker(bb.id);
                      setTooltip({
                        type: 'bloodbank',
                        id: bb.id,
                        name: bb.name,
                        city: bb.city,
                        units: bb.units,
                        status: bb.status,
                        phone: bb.phone,
                        x: evt.clientX,
                        y: evt.clientY,
                      });
                    }}
                    onMouseMove={(evt) => {
                      setTooltip(prev => prev && prev.type === 'bloodbank' ? {
                        ...prev,
                        x: evt.clientX,
                        y: evt.clientY,
                      } : null);
                    }}
                    onMouseLeave={() => {
                      setHoveredMarker(null);
                      setTooltip(null);
                    }}
                  />
                </Marker>
              );
            })}
          </ZoomableGroup>
        </ComposableMap>
      </div>

      {/* Legend */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          marginTop: 14,
          padding: '10px 16px',
          background: t.card,
          border: `1px solid ${t.border}`,
          borderRadius: 10,
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 600, color: activeMetric.color, marginRight: 4 }}>
          {activeMetric.label}
        </span>
        <span style={{ fontSize: 11, color: t.muted }}>Low</span>
        <div style={{ display: 'flex', height: 14, borderRadius: 3, overflow: 'hidden' }}>
          {COLOR_RANGE.map((color, i) => (
            <div
              key={i}
              style={{
                width: 22,
                height: '100%',
                background: color,
              }}
            />
          ))}
        </div>
        <span style={{ fontSize: 11, color: t.muted }}>High</span>

        <div style={{ width: 1, height: 20, background: t.border, margin: '0 4px' }} />

        <span style={{ fontSize: 12, fontWeight: 600, color: t.text, marginRight: 4 }}>
          Blood Banks
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: t.muted }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#DC2626', display: 'inline-block' }} />
          <span>Critical</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: t.muted }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#F59E0B', display: 'inline-block' }} />
          <span>Moderate</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: t.muted }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#16A34A', display: 'inline-block' }} />
          <span>Stable</span>
        </div>

        <div style={{ flex: 1 }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 11, color: t.muted }}>
          <span>🖱️ Scroll to zoom · Drag to pan</span>
          <span>|</span>
          <span>
            <span style={{ color: '#16A34A', fontWeight: 600 }}>{heatmapData.reduce((s, d) => s + d.donors, 0).toLocaleString()}</span> donors
          </span>
          <span>|</span>
          <span>
            <span style={{ color: '#3B82F6', fontWeight: 600 }}>{BLOOD_BANK_LOCATIONS.length}</span> blood banks
          </span>
          <span>|</span>
          <span style={{ fontSize: 11, color: dataSource === 'api' ? '#16A34A' : '#F59E0B', fontWeight: 600 }}>
            {dataSource === 'api' ? '🟢 Live' : '🟡 Mock'}
          </span>
        </div>
      </div>

      {/* City-level drill-down panel */}
      {selectedState && (
        <div style={{
          marginTop: 12,
          background: t.card,
          border: `1px solid ${t.border}`,
          borderRadius: 12,
          padding: 16,
          animation: 'fadeIn 0.3s ease',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: t.text }}>
              🏙️ City-level detail: <span style={{ color: activeMetric.color }}>{selectedState}</span>
              {stateCities.length === 0 && (
                <span style={{ fontSize: 12, color: t.muted, fontWeight: 400, marginLeft: 8 }}>
                  (no city-level data available)
                </span>
              )}
            </div>
            <button
              onClick={() => setSelectedState(null)}
              style={{
                background: 'transparent', border: `1px solid ${t.border}`, borderRadius: 8,
                padding: '4px 12px', fontSize: 12, color: t.muted, cursor: 'pointer',
              }}
            >
              ✕ Close
            </button>
          </div>
          {stateCities.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {stateCities.map((city, i) => {
                const cityMetricValue = metric === 'churn' ? city.value : metric === 'donors' ? (city.alerts * 100) : city.alerts;
                const maxVal = Math.max(...stateCities.map(c => metric === 'churn' ? c.value : metric === 'donors' ? (c.alerts * 100) : c.alerts), 1);
                const barPct = (cityMetricValue / maxVal) * 100;
                return (
                  <div key={city.city} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '6px 8px', borderRadius: 8,
                    background: i % 2 === 0 ? 'transparent' : (dark ? '#0F172A' : '#F8FAFC'),
                  }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: t.text, minWidth: 100 }}>{city.city}</span>
                    <div style={{ flex: 1, height: 8, background: t.inputBg, borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${barPct}%`,
                        background: colorScale(Math.max(cityMetricValue, 1)),
                        borderRadius: 4, transition: 'width 0.5s ease',
                      }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: activeMetric.color, minWidth: 40, textAlign: 'right' }}>
                      {cityMetricValue}{metric === 'churn' ? '' : ''}
                    </span>
                    <span style={{ fontSize: 11, color: t.muted, minWidth: 30, textAlign: 'right' }}>
                      🔴{city.alerts}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tooltip */}
      {tooltip && (
        <div
          style={{
            position: 'fixed',
            left: tooltip.x + 12,
            top: tooltip.y - 10,
            transform: 'translateY(-100%)',
            background: dark ? '#1E293B' : '#FFFFFF',
            border: `1px solid ${dark ? '#475569' : '#E5E7EB'}`,
            borderRadius: 10,
            padding: '10px 14px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            zIndex: 9999,
            pointerEvents: 'none',
            minWidth: 180,
            maxWidth: 260,
          }}
        >
          {tooltip.type === 'state' ? (
            <>
              <div style={{ fontSize: 13, fontWeight: 700, color: t.text, marginBottom: 4 }}>
                {tooltip.state}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {/* Highlighted active metric */}
                <div style={{
                  display: 'flex', justifyContent: 'space-between', gap: 16,
                  fontSize: 12, color: t.muted,
                  background: dark ? '#0F172A' : '#F8FAFC',
                  padding: '4px 8px', borderRadius: 6, margin: '2px -8px',
                }}>
                  <span style={{ fontWeight: 600, color: activeMetric.color }}>{tooltip.metricLabel}</span>
                  <span style={{ fontWeight: 700, color: colorScale(tooltip.metricValue || 1) }}>
                    {tooltip.metricValue}{tooltip.metric === 'churn' ? '/90' : ''}
                  </span>
                </div>
                {/* Other metrics shown without color scale to avoid domain mismatch */}
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontSize: 12, color: t.muted }}>
                  <span>Churn Risk</span>
                  <span style={{ fontWeight: 600, color: t.text }}>{tooltip.churn}/90</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontSize: 12, color: t.muted }}>
                  <span>Donors</span>
                  <span style={{ fontWeight: 600, color: t.text }}>{tooltip.donors.toLocaleString()}</span>
                </div>
                {tooltip.alerts > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontSize: 12, color: t.muted }}>
                    <span>Active Alerts</span>
                    <span style={{ fontWeight: 600, color: '#DC2626' }}>🔴 {tooltip.alerts}</span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 13, fontWeight: 700, color: t.text, marginBottom: 2, lineHeight: 1.3 }}>
                🏥 {tooltip.name}
              </div>
              <div style={{ fontSize: 11, color: t.muted, marginBottom: 6 }}>
                {tooltip.city}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontSize: 12, color: t.muted }}>
                  <span>Blood Units</span>
                  <span style={{ fontWeight: 600, color: t.text }}>{tooltip.units}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontSize: 12, color: t.muted }}>
                  <span>Status</span>
                  <span style={{
                    fontWeight: 600,
                    color: tooltip.status === 'critical' ? '#DC2626' :
                           tooltip.status === 'moderate' ? '#F59E0B' : '#16A34A',
                  }}>
                    {tooltip.status === 'critical' ? '🔴 Critical' :
                     tooltip.status === 'moderate' ? '🟡 Moderate' : '🟢 Stable'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontSize: 12, color: t.muted }}>
                  <span>Phone</span>
                  <span style={{ fontWeight: 600, color: t.text, fontSize: 11 }}>{tooltip.phone}</span>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
