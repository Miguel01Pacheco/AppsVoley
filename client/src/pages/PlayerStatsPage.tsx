import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Legend,
} from 'recharts';
import api from '../services/api';

const ACTION_LABELS: Record<string, string> = {
  serve: 'Saque',
  reception: 'Recepción',
  attack: 'Ataque',
  block: 'Bloqueo',
  defense: 'Defensa',
};

const RESULT_COLORS: Record<string, string> = {
  excellent: '#10b981',
  positive: '#3b82f6',
  neutral: '#6b7280',
  negative: '#f59e0b',
  error: '#ef4444',
};

const RESULT_LABELS: Record<string, string> = {
  excellent: 'Excelente',
  positive: 'Positivo',
  neutral: 'Neutro',
  negative: 'Negativo',
  error: 'Error',
};

const PlayerStatsPage: React.FC = () => {
  const { id } = useParams();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [id]);

  const fetchStats = async () => {
    try {
      const { data } = await api.get(`/stats/player/${id}`);
      setStats(data);
    } catch (error) {
      console.error('Error fetching player stats', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    window.open(`/api/stats/export/player/${id}`, '_blank');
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

  if (!stats) {
    return <div className="alert alert-danger">No se encontraron estadísticas.</div>;
  }

  const { player } = stats;

  // Radar chart data
  const radarData = ['serve', 'reception', 'attack', 'block', 'defense'].map(type => ({
    action: ACTION_LABELS[type],
    excelente: stats[type]?.excellent_pct || 0,
    error: stats[type]?.error_pct || 0,
    total: stats[type]?.total || 0,
  }));

  // Breakdown bar chart data
  const breakdownData = ['serve', 'reception', 'attack', 'block', 'defense'].map(type => ({
    name: ACTION_LABELS[type],
    Excelente: stats[type]?.excellent || 0,
    Positivo: stats[type]?.positive || 0,
    Neutro: stats[type]?.neutral || 0,
    Negativo: stats[type]?.negative || 0,
    Error: stats[type]?.error || 0,
  }));

  // Performance over time data
  const perfData = stats.performance_over_time || [];

  return (
    <div className="fade-in pb-5">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-start mb-4 flex-wrap gap-3">
        <div>
          <Link to={`/equipos/${player.team_id}`} className="text-secondary text-decoration-none d-inline-flex align-items-center gap-1 mb-2">
            ← Volver al equipo
          </Link>
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center rounded-3 fw-bold"
              style={{
                width: 64, height: 64,
                backgroundColor: 'rgba(99,102,241,0.15)',
                color: 'var(--primary)',
                fontSize: '1.5rem',
                border: '2px solid rgba(99,102,241,0.3)',
              }}
            >
              #{player.number}
            </div>
            <div>
              <h2 className="fw-bold m-0">{player.first_name} {player.last_name}</h2>
              <span className="text-secondary">{player.team?.name} · {player.position}</span>
            </div>
          </div>
        </div>
        <button className="btn btn-outline-info rounded-pill px-4 fw-semibold" onClick={handleExport}>
          📥 Exportar CSV
        </button>
      </div>

      {/* Quick Stats */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="card border-0 p-3 text-center">
            <div className="fs-2 fw-bold text-primary">{stats.total_actions}</div>
            <div className="text-secondary small">Acciones Totales</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 p-3 text-center">
            <div className={`fs-2 fw-bold ${stats.effectiveness >= 0 ? 'text-success' : 'text-danger'}`}>
              {stats.effectiveness}%
            </div>
            <div className="text-secondary small">Efectividad</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 p-3 text-center">
            <div className="fs-2 fw-bold text-success">
              {stats.serve.excellent + stats.attack.excellent + stats.block.excellent}
            </div>
            <div className="text-secondary small">Puntos Totales</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 p-3 text-center">
            <div className="fs-2 fw-bold text-danger">
              {['serve', 'reception', 'attack', 'block', 'defense'].reduce(
                (sum, t) => sum + (stats[t]?.error || 0), 0
              )}
            </div>
            <div className="text-secondary small">Errores Totales</div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="row g-4 mb-4">
        {/* Radar Chart */}
        <div className="col-md-6">
          <div className="card border-0 p-4 h-100">
            <h5 className="fw-bold mb-3">Perfil del Jugador</h5>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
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

        {/* Breakdown Bar Chart */}
        <div className="col-md-6">
          <div className="card border-0 p-4 h-100">
            <h5 className="fw-bold mb-3">Desglose por Acción</h5>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={breakdownData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f8fafc' }}
                />
                <Bar dataKey="Excelente" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Positivo" stackId="a" fill="#3b82f6" />
                <Bar dataKey="Neutro" stackId="a" fill="#6b7280" />
                <Bar dataKey="Negativo" stackId="a" fill="#f59e0b" />
                <Bar dataKey="Error" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Legend wrapperStyle={{ color: '#94a3b8' }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Performance Over Time */}
      {perfData.length > 1 && (
        <div className="card border-0 p-4 mb-4">
          <h5 className="fw-bold mb-3">Rendimiento por Partido</h5>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={perfData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="opponent" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f8fafc' }}
                labelFormatter={(label) => `vs ${label}`}
                formatter={(value: number) => [`${value}%`, 'Efectividad']}
              />
              <Line
                type="monotone"
                dataKey="effectiveness"
                stroke="#6366f1"
                strokeWidth={3}
                dot={{ fill: '#6366f1', r: 5 }}
                activeDot={{ r: 7, fill: '#818cf8' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Detail Table */}
      <div className="card border-0 overflow-hidden">
        <div className="p-4 pb-0">
          <h5 className="fw-bold mb-0">Detalle por Categoría</h5>
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
              <tr>
                <th className="px-4 py-3 border-0">Acción</th>
                <th className="px-4 py-3 border-0 text-center">Total</th>
                <th className="px-4 py-3 border-0 text-center">Excelente</th>
                <th className="px-4 py-3 border-0 text-center">Positivo</th>
                <th className="px-4 py-3 border-0 text-center">Neutro</th>
                <th className="px-4 py-3 border-0 text-center">Negativo</th>
                <th className="px-4 py-3 border-0 text-center">Error</th>
                <th className="px-4 py-3 border-0 text-center">% Exc.</th>
                <th className="px-4 py-3 border-0 text-center">% Err.</th>
              </tr>
            </thead>
            <tbody>
              {['serve', 'reception', 'attack', 'block', 'defense'].map(type => {
                const s = stats[type];
                if (!s || s.total === 0) return null;
                return (
                  <tr key={type} className="align-middle">
                    <td className="px-4 py-3 fw-semibold">{ACTION_LABELS[type]}</td>
                    <td className="px-4 py-3 text-center fw-bold">{s.total}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="badge bg-success rounded-pill">{s.excellent}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="badge bg-primary rounded-pill">{s.positive}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="badge bg-secondary rounded-pill">{s.neutral}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="badge bg-warning rounded-pill">{s.negative}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="badge bg-danger rounded-pill">{s.error}</span>
                    </td>
                    <td className="px-4 py-3 text-center fw-bold text-success">{s.excellent_pct}%</td>
                    <td className="px-4 py-3 text-center fw-bold text-danger">{s.error_pct}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PlayerStatsPage;
