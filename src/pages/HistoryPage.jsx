import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const HistoryPage = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading]   = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/sessions').then(res => {
      setSessions(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div className="container fade-in" style={{ padding: '32px 24px' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Session History</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '28px' }}>
        All your completed quiz sessions and performance metrics.
      </p>

      {sessions.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>📭</div>
          <p style={{ color: 'var(--text-muted)' }}>No completed sessions yet. Go start one!</p>
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')}
            style={{ marginTop: '16px' }}>
            Go to Dashboard
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {sessions.map((session) => {
            const thetaDelta = ((session.thetaEnd || 0) - (session.thetaStart || 0)).toFixed(3);
            const deltaColor = thetaDelta > 0 ? 'var(--success)' : thetaDelta < 0 ? 'var(--danger)' : 'var(--text-muted)';
            return (
              <div key={session._id} className="card"
                onClick={() => navigate(`/session/${session._id}`)}
                style={{ cursor: 'pointer', transition: 'border-color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: '4px' }}>
                      {session.skillFilter || 'All Skills'} —{' '}
                      <span style={{ color: 'var(--accent)', textTransform: 'capitalize' }}>{session.mode}</span>
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                      {new Date(session.completedAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '20px', textAlign: 'center' }}>
                    {[
                      { label: 'Score',    value: `${session.score}/${session.totalAnswered}` },
                      { label: 'Accuracy', value: `${((session.accuracy || 0) * 100).toFixed(0)}%` },
                      { label: 'Δθ',       value: `${thetaDelta > 0 ? '+' : ''}${thetaDelta}`, color: deltaColor },
                    ].map(({ label, value, color }) => (
                      <div key={label}>
                        <div className="mono" style={{ fontSize: '18px', fontWeight: 700, color: color || 'var(--text-primary)' }}>
                          {value}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                          {label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;