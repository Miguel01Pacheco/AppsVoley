import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import api from '../services/api';

const ACTION_LABELS: Record<string, string> = {
  serve: 'Saque',
  reception: 'Recepción',
  attack: 'Ataque',
  block: 'Bloqueo',
  defense: 'Defensa',
};

const ACTION_COLORS: Record<string, string> = {
  serve: '#6366f1',
  reception: '#06b6d4',
  attack: '#ef4444',
  block: '#f97316',
  defense: '#22c55e',
};

const PIE_COLORS = ['#6366f1', '#06b6d4', '#ef4444', '#f97316', '#22c55e'];

const StatsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const teamIdParam = searchParams.get('team');

  const [teams, setTeams] = useState<any[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<string>(teamIdParam || '');
  const [teamStats, setTeamStats] = useState<any>(null);
  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'dashboard' | 'team'>('dashboard');

  useEffect(() => {
    fetchTeams();
    fetchDashboard();
  }, []);

  useEffect(() => {
    if (teamIdParam) {
      setSelectedTeam(teamIdParam);
      setView('team');
    }
  }, [teamIdParam]);

  useEffect(() => {
    if (selectedTeam) {
      fetchTeamStats(selectedTeam);
    }
  }, [selectedTeam]);

  const fetchTeams = async () => {
    try {
      const { data } = await api.get('/teams');
      setTeams(data);
    } catch (error) {
      console.error('Error fetching teams', error);
    }
  };

  const fetchDashboard = async () => {
    try {
      const { data } = await api.get('/stats/dashboard');
      setDashboard(data);
    } catch (error) {
      console.error('Error fetching dashboard', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeamStats = async (teamId: string) => {
    try {
      const { data } = await api.get(`/stats/team/${teamId}`);
      setTeamStats(data);
    } catch (error) {
      console.error('Error fetching team stats', error);
    }
  };

  const handleExportTeam = () => {
    if (selectedTeam) {
      window.open(`/api/stats/export/team/${selectedTeam}`, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  // Tooltip style for all charts
  const tooltipStyle = {
    backgroundColor: '#1e293b',
    border: '1px solid #334155',
    borderRadius: 8,
    color: '#f8fafc',
  };

  return (
    <div className="fade-in pb-5">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <h2 className="fw-bold m-0">📊 Estadísticas</h2>
        <div className="d-flex gap-2">
          <div className="btn-group">
            <button
              className={`btn ${view === 'dashboard' ? 'btn-primary' : 'btn-outline-secondary'} rounded-pill rounded-end-0`}
              onClick={() => setView('dashboard')}
            >
              Dashboard
            </button>
            <button
              className={`btn ${view === 'team' ? 'btn-primary' : 'btn-outline-secondary'} rounded-pill rounded-start-0`}
              onClick={() => setView('team')}
            >
              Por Equipo
            </button>
          </div>
        </div>
      </div>

      {view === 'dashboard' ? (
        /* ==================== DASHBOARD VIEW ==================== */
        <div>
          {/* Summary Cards */}
          <div className="row g-3 mb-4">
            <div className="col-6 col-md-3">
              <div className="card border-0 p-3 text-center">
                <div className="fs-2 fw-bold text-primary">{dashboard?.total_teams || 0}</div>
                <div className="text-secondary small">Equipos</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card border-0 p-3 text-center">
                <div className="fs-2 fw-bold text-success">{dashboard?.total_players || 0}</div>
                <div className="text-secondary small">Jugadores</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card border-0 p-3 text-center">
                <div className="fs-2 fw-bold text-warning">{dashboard?.total_matches || 0}</div>
                <div className="text-secondary small">Partidos</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card border-0 p-3 text-center">
                <div className="fs-2 fw-bold text-info">
                  {(dashboard?.points_by_player || []).reduce((s: number, p: any) => s + p.points, 0)}
                </div>
                <div className="text-secondary small">Puntos Totales</div>
              </div>
            </div>
          </div>

          <div className="row g-4 mb-4">
            {/* Points by Player */}
            <div className="col-lg-6">
              <div className="card border-0 p-4 h-100">
                <h5 className="fw-bold mb-3">🏆 Puntos por Jugador</h5>
                {(dashboard?.points_by_player?.length || 0) > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={dashboard.points_by_player} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis type="number" tick={{ fill: '#94a3b8' }} />
                      <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} width={120} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="points" fill="#6366f1" radius={[0, 6, 6, 0]} name="Puntos">
                        {(dashboard.points_by_player || []).map((_: any, i: number) => (
                          <Cell key={i} fill={i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : i === 2 ? '#cd7f32' : '#6366f1'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center text-secondary py-5">Sin datos de puntos aún</div>
                )}
              </div>
            </div>

            {/* Action Distribution */}
            <div className="col-lg-6">
              <div className="card border-0 p-4 h-100">
                <h5 className="fw-bold mb-3">📊 Distribución de Acciones</h5>
                {(dashboard?.action_distribution?.length || 0) > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={(dashboard.action_distribution || []).map((d: any) => ({
                          ...d,
                          name: ACTION_LABELS[d.name] || d.name,
                        }))}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={110}
                        paddingAngle={3}
                        dataKey="value"
                        label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {(dashboard.action_distribution || []).map((_: any, i: number) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center text-secondary py-5">Sin datos de acciones aún</div>
                )}
              </div>
            </div>
          </div>

          <div className="row g-4 mb-4">
            {/* Performance Over Time */}
            <div className="col-lg-8">
              <div className="card border-0 p-4 h-100">
                <h5 className="fw-bold mb-3">📈 Efectividad por Partido</h5>
                {(dashboard?.performance_over_time?.length || 0) > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={dashboard.performance_over_time}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="match" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <YAxis tick={{ fill: '#94a3b8' }} />
                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(value: number) => [`${value}%`, 'Efectividad']}
                      />
                      <Line
                        type="monotone"
                        dataKey="effectiveness"
                        stroke="#6366f1"
                        strokeWidth={3}
                        dot={{ fill: '#6366f1', r: 5 }}
                        activeDot={{ r: 7, fill: '#818cf8' }}
                        name="Efectividad"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center text-secondary py-5">Sin datos de rendimiento aún</div>
                )}
              </div>
            </div>

            {/* Errors by Player */}
            <div className="col-lg-4">
              <div className="card border-0 p-4 h-100">
                <h5 className="fw-bold mb-3">⚠️ Errores por Jugador</h5>
                {(dashboard?.errors_by_player?.length || 0) > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={dashboard.errors_by_player} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis type="number" tick={{ fill: '#94a3b8' }} />
                      <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} width={100} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="errors" fill="#ef4444" radius={[0, 6, 6, 0]} name="Errores" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center text-secondary py-5">Sin datos de errores</div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Matches */}
          <div className="card border-0 overflow-hidden">
            <div className="p-4 pb-0">
              <h5 className="fw-bold">🏐 Últimos Partidos</h5>
            </div>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                  <tr>
                    <th className="px-4 py-3 border-0">Fecha</th>
                    <th className="px-4 py-3 border-0">Equipo</th>
                    <th className="px-4 py-3 border-0">Rival</th>
                    <th className="px-4 py-3 border-0 text-center">Sets</th>
                    <th className="px-4 py-3 border-0 text-center">Estado</th>
                    <th className="px-4 py-3 border-0 text-end">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {(dashboard?.recent_matches || []).length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center text-secondary py-4">Sin partidos registrados</td>
                    </tr>
                  ) : (
                    (dashboard.recent_matches || []).map((m: any) => (
                      <tr key={m.id} className="align-middle">
                        <td className="px-4 py-3">{new Date(m.date).toLocaleDateString()}</td>
                        <td className="px-4 py-3 fw-semibold">{m.team_name || 'Mi Equipo'}</td>
                        <td className="px-4 py-3">{m.opponent_name}</td>
                        <td className="px-4 py-3 text-center fw-bold">
                          <span className={m.result === 'win' ? 'text-success' : m.result === 'loss' ? 'text-danger' : ''}>
                            {m.sets_won} - {m.sets_lost}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`badge rounded-pill ${
                            m.status === 'live' ? 'bg-danger' : m.status === 'finished' ? 'bg-secondary' : 'bg-primary'
                          }`}>
                            {m.status === 'live' ? 'EN VIVO' : m.status === 'finished' ? 'FINALIZADO' : 'PROGRAMADO'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-end">
                          <button
                            className="btn btn-sm btn-outline-info rounded-pill"
                            onClick={() => window.open(`/api/stats/export/match/${m.id}`, '_blank')}
                          >
                            📥 Exportar
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== TEAM VIEW ==================== */
        <div>
          {/* Team Selector */}
          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <select
                className="form-select bg-transparent text-white border-secondary"
                value={selectedTeam}
                onChange={e => setSelectedTeam(e.target.value)}
              >
                <option value="" className="text-dark">Seleccionar equipo...</option>
                {teams.map(t => (
                  <option key={t.id} value={t.id} className="text-dark">{t.name}</option>
                ))}
              </select>
            </div>
            {selectedTeam && (
              <div className="col-md-6 text-end">
                <button className="btn btn-outline-info rounded-pill px-4 fw-semibold" onClick={handleExportTeam}>
                  📥 Exportar Equipo CSV
                </button>
              </div>
            )}
          </div>

          {!selectedTeam ? (
            <div className="card border-0 p-5 text-center text-secondary">
              <p className="fs-5">Seleccioná un equipo para ver sus estadísticas</p>
            </div>
          ) : teamStats ? (
            <div>
              {/* Team Summary */}
              <div className="row g-3 mb-4">
                <div className="col-6 col-md-2">
                  <div className="card border-0 p-3 text-center">
                    <div className="fs-3 fw-bold text-primary">{teamStats.matches_played}</div>
                    <div className="text-secondary small">Partidos</div>
                  </div>
                </div>
                <div className="col-6 col-md-2">
                  <div className="card border-0 p-3 text-center">
                    <div className="fs-3 fw-bold text-success">{teamStats.matches_won}</div>
                    <div className="text-secondary small">Victorias</div>
                  </div>
                </div>
                <div className="col-6 col-md-2">
                  <div className="card border-0 p-3 text-center">
                    <div className="fs-3 fw-bold text-danger">{teamStats.matches_lost}</div>
                    <div className="text-secondary small">Derrotas</div>
                  </div>
                </div>
                <div className="col-6 col-md-2">
                  <div className="card border-0 p-3 text-center">
                    <div className="fs-3 fw-bold text-warning">{teamStats.sets_won}</div>
                    <div className="text-secondary small">Sets Ganados</div>
                  </div>
                </div>
                <div className="col-6 col-md-2">
                  <div className="card border-0 p-3 text-center">
                    <div className="fs-3 fw-bold text-info">{teamStats.total_actions}</div>
                    <div className="text-secondary small">Acciones</div>
                  </div>
                </div>
                <div className="col-6 col-md-2">
                  <div className="card border-0 p-3 text-center">
                    <div className="fs-3 fw-bold" style={{ color: '#6366f1' }}>{teamStats.sets_lost}</div>
                    <div className="text-secondary small">Sets Perdidos</div>
                  </div>
                </div>
              </div>

              {/* Team Radar */}
              <div className="row g-4 mb-4">
                <div className="col-md-6">
                  <div className="card border-0 p-4 h-100">
                    <h5 className="fw-bold mb-3">Perfil del Equipo</h5>
                    <ResponsiveContainer width="100%" height={300}>
                      <RadarChart data={['serve', 'reception', 'attack', 'block', 'defense'].map(t => ({
                        action: ACTION_LABELS[t],
                        excelente: teamStats[t]?.excellent_pct || 0,
                        error: teamStats[t]?.error_pct || 0,
                      }))}>
                        <PolarGrid stroke="#334155" />
                        <PolarAngleAxis dataKey="action" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                        <PolarRadiusAxis tick={{ fill: '#64748b', fontSize: 10 }} domain={[0, 100]} />
                        <Radar name="% Excelente" dataKey="excelente" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                        <Radar name="% Error" dataKey="error" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} />
                        <Legend wrapperStyle={{ color: '#94a3b8' }} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="card border-0 p-4 h-100">
                    <h5 className="fw-bold mb-3">Acciones del Equipo</h5>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={['serve', 'reception', 'attack', 'block', 'defense'].map(t => ({
                        name: ACTION_LABELS[t],
                        Excelente: teamStats[t]?.excellent || 0,
                        Positivo: teamStats[t]?.positive || 0,
                        Error: teamStats[t]?.error || 0,
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                        <YAxis tick={{ fill: '#94a3b8' }} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Bar dataKey="Excelente" fill="#10b981" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Positivo" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Error" fill="#ef4444" radius={[4, 4, 0, 0]} />
                        <Legend wrapperStyle={{ color: '#94a3b8' }} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Player Rankings Table */}
              <div className="card border-0 overflow-hidden">
                <div className="p-4 pb-0 d-flex justify-content-between align-items-center">
                  <h5 className="fw-bold mb-0">Ranking de Jugadores</h5>
                </div>
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                      <tr>
                        <th className="px-4 py-3 border-0">Jugador</th>
                        <th className="px-4 py-3 border-0 text-center">Acciones</th>
                        <th className="px-4 py-3 border-0 text-center">Saque %</th>
                        <th className="px-4 py-3 border-0 text-center">Recep %</th>
                        <th className="px-4 py-3 border-0 text-center">Ataque %</th>
                        <th className="px-4 py-3 border-0 text-center">Bloqueo %</th>
                        <th className="px-4 py-3 border-0 text-center">Efectividad</th>
                        <th className="px-4 py-3 border-0 text-end">Detalle</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(teamStats.player_stats || []).filter((ps: any) => ps.total_actions > 0).map((ps: any) => (
                        <tr key={ps.player.id} className="align-middle">
                          <td className="px-4 py-3">
                            <span className="fw-bold me-2">#{ps.player.number}</span>
                            {ps.player.first_name} {ps.player.last_name}
                          </td>
                          <td className="px-4 py-3 text-center">{ps.total_actions}</td>
                          <td className="px-4 py-3 text-center">
                            <span className={`fw-semibold ${ps.serve.excellent_pct >= 10 ? 'text-success' : 'text-secondary'}`}>
                              {ps.serve.excellent_pct}%
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`fw-semibold ${ps.reception.excellent_pct >= 30 ? 'text-success' : 'text-secondary'}`}>
                              {ps.reception.excellent_pct}%
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`fw-semibold ${ps.attack.excellent_pct >= 40 ? 'text-success' : 'text-secondary'}`}>
                              {ps.attack.excellent_pct}%
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`fw-semibold ${ps.block.excellent_pct >= 10 ? 'text-success' : 'text-secondary'}`}>
                              {ps.block.excellent_pct}%
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`badge rounded-pill fs-6 ${ps.effectiveness >= 0 ? 'bg-success' : 'bg-danger'}`}>
                              {ps.effectiveness}%
                            </span>
                          </td>
                          <td className="px-4 py-3 text-end">
                            <Link to={`/jugador/${ps.player.id}/stats`} className="btn btn-sm btn-outline-info rounded-pill">
                              📊 Ver
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Cargando...</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StatsPage;
