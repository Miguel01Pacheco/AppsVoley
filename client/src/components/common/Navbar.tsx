import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { path: '/teams', label: '🏅 Equipos' },
    { path: '/players', label: '👥 Jugadores' },
    { path: '/matches', label: '🏐 Partidos' },
    { path: '/estadisticas', label: '📊 Estadísticas' },
    ...(isAdmin ? [{ path: '/usuarios', label: '⚙️ Usuarios' }] : []),
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark px-4 py-3 sticky-top">
      <div className="container-fluid">
        {/* Brand */}
        <Link className="navbar-brand fw-bold fs-4 d-flex align-items-center gap-2" to="/">
          <span style={{ fontSize: '1.5rem' }}>🏐</span> VolleyStats
        </Link>

        {/* Mobile toggler */}
        <button
          className="navbar-toggler border-0"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Links */}
        <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`} id="navbarNav">
          <ul className="navbar-nav ms-auto gap-2 align-items-center">
            {navLinks.map((link) => (
              <li className="nav-item" key={link.path}>
                <Link
                  className={`nav-link fw-semibold px-3 py-2 rounded-pill ${
                    location.pathname.startsWith(link.path)
                      ? 'bg-primary text-white active'
                      : ''
                  }`}
                  to={link.path}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}

            {/* Divider */}
            <li className="nav-item">
              <span className="navbar-divider d-none d-lg-block" />
            </li>

            {/* User info + logout */}
            {user && (
              <li className="nav-item dropdown">
                <div className="nav-user-badge">
                  <div className="nav-user-avatar">
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="nav-user-info">
                    <span className="nav-user-name">{user.username}</span>
                    <span className="nav-user-role">
                      {user.role === 'admin' ? '⭐ Admin' : '👁️ Viewer'}
                    </span>
                  </div>
                  <button
                    id="logout-btn"
                    className="btn-logout"
                    onClick={handleLogout}
                    title="Cerrar sesión"
                  >
                    🚪
                  </button>
                </div>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
