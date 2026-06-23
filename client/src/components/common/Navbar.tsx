import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar: React.FC = () => {
  const location = useLocation();

  const navLinks = [
    { path: '/teams', label: '🏅 Equipos' },
    { path: '/players', label: '👥 Jugadores' },
    { path: '/matches', label: '🏐 Partidos' },
    { path: '/estadisticas', label: '📊 Estadísticas' },
  ];

  return (
    <nav className="navbar navbar-expand-lg navbar-dark px-4 py-3 sticky-top">
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold fs-4 d-flex align-items-center gap-2" to="/">
          <span style={{ fontSize: '1.5rem' }}>🏐</span> VolleyStats
        </Link>
        <button 
          className="navbar-toggler border-0" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto gap-2">
            {navLinks.map((link) => (
              <li className="nav-item" key={link.path}>
                <Link 
                  className={`nav-link fw-semibold px-3 py-2 rounded-pill ${
                    location.pathname.startsWith(link.path) 
                      ? 'bg-primary text-white active' 
                      : ''
                  }`} 
                  to={link.path}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
