import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const DashboardPage = () => {
  const { user }        = useAuth();
  const navigate        = useNavigate();
  const [stats, setStats]     = useState(null);
  const [skills, setSkills]   = useState([]);
  const [loading, setLoading] = useState(true);

  // Session config state
  const [skillFilter, setSkillFilter] = useState('');
  const [mode, setMode]               = useState('adaptive');
  const [totalQs, setTotalQs]         = useState(10);
  const [starting, setStarting]       = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, skillsRes] = await Promise.all([
          api.get('/stats/overview'),
          api.get('/questions/skills')
        ]);
        setStats(statsRes.data);
        setSkills(skillsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const startSession = async () => {
    setStarting(true);
    try {
      const res = await api.post('/sessions', {
        skillFilter: skillFilter || null,
        mode,
        totalQuestions: totalQs
      });
      navigate('/quiz', { state: { session: res.data } });
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to start session');
    } finally {
      setStarting(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <div className="spinner" />
    </div>
  );

  const level = stats?.user?.abilityLevel;

  return (
    <div className="container fade-in" style={{ padding: '32px 24px' }}>

      {/* Welcome header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '6px' }}>
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
          Your adaptive learning session is ready. The Chimera engine will match questions to your ability level.
        </p>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
        {[
          { label: 'Ability (θ)',   value: stats?.user?.currentTheta?.toFixed(3) || '0.000', sub: level?.label,       color: level?.color },
          { label: 'Sessions',      value: stats?.user?.totalSessions  || 0,                  sub: 'completed',         color: 'var(--info)' },
          { label: 'Questions',     value: stats?.user?.totalQuestions || 0,                  sub: 'answered',          color: 'var(--success)' },
          { label: 'Accuracy',      value: `${stats?.user?.overallAccuracy || 0}%`,           sub: 'overall',           color: 'var(--warning)' },
        ].map(({ label, value, sub, color }) => (
          <div key={label} className="card" style={{ textAlign: 'center' }}>
            <div className="mono" style={{ fontSize: '28px', fontWeight: 700, color, marginBottom: '4px' }}>
              {value}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {label}
            </div>
            {sub && <div style={{ fontSize: '11px', color, marginTop: '2px' }}>{sub}</div>}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>

        {/* Start session panel */}
        <div className="card">
          <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px' }}>
            🚀 Start New Session
          </h2>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Skill Filter <span style={{ color: 'var(--text-muted)' }}>(optional)</span>
            </label>
            <select className="select" value={skillFilter} onChange={e => setSkillFilter(e.target.value)}>
              <option value="">All Skills (recommended)</option>
              {skills.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Mode
            </label>
            <div style={{ display: 'flex', gap: '10px' }}>
              {[
                { value: 'adaptive', label: '🧠 Adaptive', desc: 'CAT — matches your level' },
                { value: 'random',   label: '🎲 Random',   desc: 'Baseline comparison' },
              ].map(({ value, label, desc }) => (
                <div key={value}
                  onClick={() => setMode(value)}
                  style={{
                    flex: 1, padding: '12px', borderRadius: 'var(--radius)', cursor: 'pointer',
                    border: `2px solid ${mode === value ? 'var(--accent)' : 'var(--border)'}`,
                    background: mode === value ? 'var(--accent-glow)' : 'var(--bg-secondary)',
                    transition: 'all 0.2s'
                  }}>
                  <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '2px' }}>{label}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Number of Questions: <span className="mono" style={{ color: 'var(--accent)' }}>{totalQs}</span>
            </label>
            <input type="range" min="5" max="20" value={totalQs}
              onChange={e => setTotalQs(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
              <span>5</span><span>20</span>
            </div>
          </div>

          <button className="btn btn-primary" onClick={startSession} disabled={starting}
            style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '15px' }}>
            {starting ? 'Starting...' : '▶ Start Session'}
          </button>
        </div>

        {/* Skill mastery panel */}
        <div className="card">
          <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px' }}>
            📊 Skill Mastery
          </h2>
          {stats?.skillMastery?.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0', fontSize: '14px' }}>
              Complete a session to see your skill mastery here.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {stats?.skillMastery?.slice(0, 6).map((skill) => {
                const pct = Math.round(skill.masteryProbability * 100);
                const color = pct > 80 ? 'var(--success)' : pct > 50 ? 'var(--warning)' : 'var(--danger)';
                return (
                  <div key={skill.skillName}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        {skill.skillName.length > 30 ? skill.skillName.slice(0, 30) + '...' : skill.skillName}
                      </span>
                      <span className="mono" style={{ fontSize: '13px', color, fontWeight: 600 }}>{pct}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;