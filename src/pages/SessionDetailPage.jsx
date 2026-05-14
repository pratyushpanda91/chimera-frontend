import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';

const SessionDetailPage = () => {
  const { sessionId } = useParams();
  const navigate      = useNavigate();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/sessions/${sessionId}`)
      .then(res => { setData(res.data); setLoading(false); })
      .catch(() => { navigate('/history'); });
  }, [sessionId]);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <div className="spinner" />
    </div>
  );

  const { session, interactions } = data;
  const thetaData = interactions.map((i, idx) => ({
    index:      idx + 1,
    theta:      parseFloat(i.thetaAfter?.toFixed(3)),
    mastery:    parseFloat((i.masteryAfter * 100)?.toFixed(1)),
    predicted:  parseFloat((i.predictedProbability * 100)?.toFixed(1)),
    correct:    i.isCorrect
  }));

  return (
    <div className="container fade-in" style={{ padding: '32px 24px', maxWidth: '960px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px' }}>
        <button className="btn btn-ghost" onClick={() => navigate('/history')}
          style={{ padding: '8px 14px' }}>
          ← Back
        </button>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 700 }}>
            Session Detail — {session.skillFilter || 'All Skills'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            {new Date(session.completedAt).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'long', year: 'numeric',
              hour: '2-digit', minute: '2-digit'
            })} · {session.mode} mode
          </p>
        </div>
      </div>

      {/* Summary stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px', marginBottom: '24px' }}>
        {[
          { label: 'Score',      value: `${session.score}/${session.totalAnswered}` },
          { label: 'Accuracy',   value: `${((session.accuracy || 0) * 100).toFixed(0)}%` },
          { label: 'θ Start',    value: session.thetaStart?.toFixed(3), color: 'var(--text-muted)' },
          { label: 'θ End',      value: session.thetaEnd?.toFixed(3),   color: 'var(--accent)' },
          { label: 'Δθ',         value: `${((session.thetaEnd || 0) - (session.thetaStart || 0)) > 0 ? '+' : ''}${((session.thetaEnd || 0) - (session.thetaStart || 0)).toFixed(3)}`,
            color: (session.thetaEnd || 0) > (session.thetaStart || 0) ? 'var(--success)' : 'var(--danger)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card" style={{ textAlign: 'center', padding: '16px' }}>
            <div className="mono" style={{ fontSize: '22px', fontWeight: 700, color: color || 'var(--text-primary)', marginBottom: '4px' }}>
              {value}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Theta trajectory for this session */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>
          Ability θ Trajectory — This Session
        </h2>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={thetaData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="index" stroke="var(--text-muted)" fontSize={12} />
            <YAxis stroke="var(--text-muted)" fontSize={12} domain={[-4, 4]} />
            <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }} />
            <ReferenceLine y={0} stroke="var(--border-light)" strokeDasharray="4 4" />
            <Line type="monotone" dataKey="theta" stroke="var(--accent)" strokeWidth={2}
              dot={({ cx, cy, payload }) => (
                <circle key={cx} cx={cx} cy={cy} r={5}
                  fill={payload.correct ? 'var(--success)' : 'var(--danger)'}
                  stroke="none" />
              )}
              name="θ Ability"
            />
          </LineChart>
        </ResponsiveContainer>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
          🟢 Green dot = correct answer · 🔴 Red dot = incorrect answer
        </p>
      </div>

      {/* Interaction table */}
      <div className="card">
        <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>
          Question-by-Question Breakdown
        </h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr>
                {['#', 'Skill', 'Difficulty', 'Predicted %', 'Result', 'θ After', 'P(L) After', 'Time (s)'].map(h => (
                  <th key={h} style={{
                    padding: '10px 12px', textAlign: 'left',
                    borderBottom: '1px solid var(--border)',
                    color: 'var(--text-muted)', fontSize: '11px',
                    textTransform: 'uppercase', letterSpacing: '0.5px'
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {interactions.map((interaction, idx) => (
                <tr key={interaction._id}
                  style={{ borderBottom: '1px solid var(--border)', background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                  <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{idx + 1}</td>
                  <td style={{ padding: '10px 12px', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {interaction.skill_name}
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{
                      padding: '2px 8px', borderRadius: '20px', fontSize: '11px', fontWeight: 600,
                      background: interaction.difficulty <= 0.3 ? 'rgba(34,197,94,0.15)' : interaction.difficulty <= 0.6 ? 'rgba(234,179,8,0.15)' : 'rgba(239,68,68,0.15)',
                      color: interaction.difficulty <= 0.3 ? 'var(--success)' : interaction.difficulty <= 0.6 ? 'var(--warning)' : 'var(--danger)'
                    }}>
                      {interaction.difficulty?.toFixed(3)}
                    </span>
                  </td>
                  <td className="mono" style={{ padding: '10px 12px', color: 'var(--text-secondary)' }}>
                    {((interaction.predictedProbability || 0) * 100).toFixed(1)}%
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ fontSize: '16px' }}>{interaction.isCorrect ? '✅' : '❌'}</span>
                  </td>
                  <td className="mono" style={{ padding: '10px 12px', color: 'var(--accent)' }}>
                    {interaction.thetaAfter?.toFixed(3)}
                  </td>
                  <td className="mono" style={{ padding: '10px 12px', color: 'var(--success)' }}>
                    {((interaction.masteryAfter || 0) * 100).toFixed(0)}%
                  </td>
                  <td className="mono" style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>
                    {((interaction.responseTimeMs || 0) / 1000).toFixed(1)}s
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SessionDetailPage;