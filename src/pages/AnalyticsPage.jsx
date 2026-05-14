import { useState, useEffect } from 'react';
import api from '../services/api';

import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, CartesianGrid, Legend, ReferenceLine, Cell
} from 'recharts';


const AnalyticsPage = () => {
const [trajectory, setTrajectory]   = useState([]);
const [research, setResearch]       = useState(null);
const [skills, setSkills]           = useState([]);
const [benchmark, setBenchmark]     = useState(null);
const [loading, setLoading]         = useState(true);

useEffect(() => {
  Promise.all([
    api.get('/stats/trajectory'),
    api.get('/stats/research'),
    api.get('/stats/skills'),
    api.get('/stats/benchmark')
  ]).then(([t, r, s, b]) => {
    // Trajectory data
    setTrajectory(t.data.map((d, i) => ({
      index:   i + 1,
      theta:   parseFloat(d.thetaAfter?.toFixed(3)  || 0),
      mastery: parseFloat(((d.masteryAfter || 0) * 100).toFixed(1)),
      correct: d.isCorrect
    })));

    setResearch(r.data);
    setSkills(s.data.slice(0, 8));
    setBenchmark(b.data);
    setLoading(false);
  }).catch((err) => {
    console.error('Analytics fetch error:', err);
    setLoading(false);
  });
}, []);


  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <div className="spinner" />
    </div>
  );

  const { confusionMatrix: cm, metrics, featureCorrelations: fc, paperComparison: pc } = research || {};

const corrData = fc ? [
  { name: 'Attempt Count',  value: Math.abs(parseFloat((fc.attemptCount    * 100).toFixed(1))), fill: '#6c63ff' },
  { name: 'Mastery P(L)',   value: Math.abs(parseFloat((fc.mastery         * 100).toFixed(1))), fill: '#22c55e' },
  { name: 'Ability θ',      value: Math.abs(parseFloat((fc.theta           * 100).toFixed(1))), fill: '#3b82f6' },
  { name: 'Response Time',  value: Math.abs(parseFloat((fc.logResponseTime * 100).toFixed(1))), fill: '#eab308' },
] : [];

  return (
    <div className="container fade-in" style={{ padding: '32px 24px' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Analytics & Validation</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '28px' }}>
        Live validation of the Chimera model against your paper's reported metrics.
      </p>

      {trajectory.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>📈</div>
          <p style={{ color: 'var(--text-muted)' }}>Complete at least one session to see analytics.</p>
        </div>
      ) : (
        <>
          {/* Ability trajectory */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px' }}>
              Ability Trajectory (θ over time)
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={trajectory}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="index" stroke="var(--text-muted)" fontSize={12} label={{ value: 'Question #', position: 'insideBottom', offset: -2, fill: 'var(--text-muted)', fontSize: 12 }} />
                <YAxis stroke="var(--text-muted)" fontSize={12} domain={['auto', 'auto']} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                <ReferenceLine y={0} stroke="var(--border-light)" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="theta" stroke="var(--accent)" strokeWidth={2} dot={{ fill: 'var(--accent)', r: 3 }} name="θ (Ability)" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Mastery trajectory */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px' }}>
              BKT Mastery Probability P(L) over time
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trajectory}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="index" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} domain={['auto', 'auto']} unit="%" />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                <Line type="monotone" dataKey="mastery" stroke="var(--success)" strokeWidth={2} dot={{ fill: 'var(--success)', r: 3 }} name="P(L) Mastery %" />
              </LineChart>
            </ResponsiveContainer>
          </div>

{/* Feature correlations */}
<div className="card" style={{ marginBottom: '24px' }}>
  <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>
    Feature Correlation with Correctness
  </h2>
  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
    Validates paper's finding: attempt_count is most predictive of student success.
    Negative correlation means more attempts / slower time → lower correctness.
  </p>

  {/* Paper feature importance weights — always shown */}
  <div style={{ marginBottom: '20px' }}>
    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
      📄 Paper Feature Importance Weights (from Gradient Boosting)
    </div>
    {[
      { name: 'Attempt Count',  weight: 55, color: '#6c63ff' },
      { name: 'Mastery P(L)',   weight: 20, color: '#22c55e' },
      { name: 'Ability θ',      weight: 15, color: '#3b82f6' },
      { name: 'Response Time',  weight: 10, color: '#eab308' },
    ].map(({ name, weight, color }) => (
      <div key={name} style={{ marginBottom: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{name}</span>
          <span className="mono" style={{ fontSize: '13px', color, fontWeight: 600 }}>{weight}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${weight}%`, background: color }} />
        </div>
      </div>
    ))}
  </div>

  {/* Live correlation from sessions */}
  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
    📊 Live Correlation from Your Sessions (absolute value)
  </div>
  {corrData.every(d => d.value === 0) ? (
    <div style={{
      background: 'var(--bg-secondary)', borderRadius: 'var(--radius)',
      padding: '16px', fontSize: '13px', color: 'var(--text-muted)',
      border: '1px solid var(--border)'
    }}>
      ℹ️ Correlation requires variance in features. Answer some questions incorrectly
      and with varying response times to see live correlations populate.
      All your answers so far used attempt_count = 1, creating zero variance.
    </div>
  ) : (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={corrData} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis type="number" stroke="var(--text-muted)" fontSize={12} unit="%" domain={[0, 'auto']} />
        <YAxis type="category" dataKey="name" stroke="var(--text-muted)" fontSize={12} width={120} />
        <Tooltip
          contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }}
          formatter={(value) => [`${value}%`, 'Correlation']}
        />
        <Bar dataKey="value" name="Correlation %" radius={[0, 4, 4, 0]}>
          {corrData.map((entry, i) => (
            <Cell key={i} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )}
</div>

          {/* Research metrics vs paper */}
          {metrics && (
            <div className="card" style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px' }}>
                Live Model vs Paper Results
              </h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
  <thead>
    <tr>
      {['Metric', 'Live (Your Sessions)', 'Benchmark (ASSISTments)', 'Paper (Reported)'].map(h => (
        <th key={h} style={{
          padding: '10px 16px', textAlign: 'left',
          borderBottom: '1px solid var(--border)',
          color: 'var(--text-muted)', fontSize: '12px',
          textTransform: 'uppercase', letterSpacing: '0.5px'
        }}>{h}</th>
      ))}
    </tr>
  </thead>
  <tbody>
    {[
      { metric: 'Accuracy',    live: `${research?.modelAccuracy}%`,      bench: benchmark ? `${(benchmark.accuracy*100).toFixed(2)}%`    : '—', paper: '86.67%' },
      { metric: 'Precision',   live: `${metrics?.precision}%`,           bench: benchmark ? `${(benchmark.precision*100).toFixed(2)}%`   : '—', paper: '85.21%' },
      { metric: 'Sensitivity', live: `${metrics?.sensitivity}%`,         bench: benchmark ? `${(benchmark.sensitivity*100).toFixed(2)}%` : '—', paper: '95.45%' },
      { metric: 'Specificity', live: `${metrics?.specificity}%`,         bench: benchmark ? `${(benchmark.specificity*100).toFixed(2)}%` : '—', paper: '71.66%' },
      { metric: 'F1-Score',    live: `${metrics?.f1Score}%`,             bench: benchmark ? `${(benchmark.f1Score*100).toFixed(2)}%`     : '—', paper: '90.04%' },
    ].map(({ metric, live, bench, paper }) => (
      <tr key={metric} style={{ borderBottom: '1px solid var(--border)' }}>
        <td style={{ padding: '12px 16px', fontWeight: 500 }}>{metric}</td>
        <td className="mono" style={{ padding: '12px 16px', color: 'var(--accent)' }}>{live}</td>
        <td className="mono" style={{ padding: '12px 16px', color: 'var(--success)' }}>{bench}</td>
        <td className="mono" style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{paper}</td>
      </tr>
    ))}
  </tbody>
</table>
              </div>
            </div>
          )}

          {/* Confusion matrix */}
          {cm && (
            <div className="card">
              <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px' }}>
                Confusion Matrix — IRT Predictions
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', maxWidth: '360px' }}>
                {[
                  { label: 'True Positive',  value: cm.tp, color: 'var(--success)', desc: 'Predicted correct → was correct' },
                  { label: 'False Positive', value: cm.fp, color: 'var(--warning)', desc: 'Predicted correct → was wrong' },
                  { label: 'False Negative', value: cm.fn, color: 'var(--warning)', desc: 'Predicted wrong → was correct' },
                  { label: 'True Negative',  value: cm.tn, color: 'var(--success)', desc: 'Predicted wrong → was wrong' },
                ].map(({ label, value, color, desc }) => (
                  <div key={label} style={{
                    background: 'var(--bg-secondary)', borderRadius: 'var(--radius)',
                    padding: '16px', border: `1px solid var(--border)`
                  }}>
                    <div className="mono" style={{ fontSize: '28px', fontWeight: 700, color, marginBottom: '4px' }}>{value}</div>
                    <div style={{ fontSize: '12px', fontWeight: 600, marginBottom: '2px' }}>{label}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AnalyticsPage;