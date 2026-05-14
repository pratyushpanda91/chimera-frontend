import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const location         = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };

  const isActive = (path) => location.pathname === path
    ? { color: 'var(--accent)', borderBottom: '2px solid var(--accent)' }
    : {};

  return (
    <nav style={{
      background:   'var(--bg-secondary)',
      borderBottom: '1px solid var(--border)',
      padding:      '0 24px',
      position:     'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div style={{
        maxWidth:       '1200px',
        margin:         '0 auto',
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'space-between',
        height:         '60px'
      }}>
        {/* Logo */}
        <Link to="/dashboard" style={{ textDecoration: 'none' }}>
          <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--accent)' }}>
            ⚗️ Chimera
          </span>
        </Link>

        {/* Nav links */}
        {user && (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {[
              { to: '/dashboard',  label: 'Dashboard' },
              { to: '/history',    label: 'History'   },
              { to: '/analytics',  label: 'Analytics' },
            ].map(({ to, label }) => (
              <Link key={to} to={to} style={{
                textDecoration: 'none',
                color:          'var(--text-secondary)',
                fontSize:       '14px',
                fontWeight:     500,
                padding:        '4px 12px',
                ...isActive(to)
              }}>
                {label}
              </Link>
            ))}
          </div>
        )}

        {/* User + logout */}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              θ = <span className="mono" style={{ color: 'var(--accent)' }}>
                {user.currentTheta?.toFixed(3) || '0.000'}
              </span>
            </span>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              {user.name}
            </span>
            <button className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: '13px' }}
              onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;