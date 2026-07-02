import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Navbar from './components/common/Navbar';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TeamsPage from './pages/TeamsPage';
import TeamDetailPage from './pages/TeamDetailPage';
import PlayersPage from './pages/PlayersPage';
import PlayerStatsPage from './pages/PlayerStatsPage';
import MatchesPage from './pages/MatchesPage';
import MatchTrackerPage from './pages/MatchTrackerPage';
import StatsPage from './pages/StatsPage';
import UsersPage from './pages/UsersPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Rutas públicas (sin navbar) */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Rutas protegidas (con navbar) */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <div className="app-container">
                  <Navbar />
                  <main className="main-content container mt-4">
                    <Routes>
                      <Route path="/" element={<Navigate to="/estadisticas" replace />} />
                      <Route path="/teams" element={<TeamsPage />} />
                      <Route path="/equipos/:id" element={<TeamDetailPage />} />
                      <Route path="/players" element={<PlayersPage />} />
                      <Route path="/jugador/:id/stats" element={<PlayerStatsPage />} />
                      <Route path="/matches" element={<MatchesPage />} />
                      <Route path="/tracker/:matchId" element={<MatchTrackerPage />} />
                      <Route path="/estadisticas" element={<StatsPage />} />
                      <Route
                        path="/usuarios"
                        element={
                          <ProtectedRoute requireAdmin>
                            <UsersPage />
                          </ProtectedRoute>
                        }
                      />
                    </Routes>
                  </main>
                </div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
