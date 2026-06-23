import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Modal, Button, Form } from 'react-bootstrap';
import api from '../services/api';

const POSITIONS: Record<string, { label: string; color: string }> = {
  armador: { label: 'Armador', color: '#3b82f6' },
  opuesto: { label: 'Opuesto', color: '#ef4444' },
  punta: { label: 'Punta', color: '#22c55e' },
  central: { label: 'Central', color: '#f97316' },
  libero: { label: 'Líbero', color: '#eab308' },
};

const TeamDetailPage: React.FC = () => {
  const { id } = useParams();
  const [team, setTeam] = useState<any>(null);
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<any>(null);
  const [formData, setFormData] = useState({
    first_name: '', last_name: '', number: '', position: 'punta', team_id: id || '',
  });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [teamRes, playersRes] = await Promise.all([
        api.get(`/teams/${id}`),
        api.get(`/players/team/${id}`),
      ]);
      setTeam(teamRes.data);
      setPlayers(playersRes.data);
    } catch (error) {
      console.error('Error fetching team data', error);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingPlayer(null);
    setFormData({ first_name: '', last_name: '', number: '', position: 'punta', team_id: id || '' });
    setShowModal(true);
  };

  const openEditModal = (player: any) => {
    setEditingPlayer(player);
    setFormData({
      first_name: player.first_name,
      last_name: player.last_name,
      number: player.number.toString(),
      position: player.position,
      team_id: id || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingPlayer) {
        await api.put(`/players/${editingPlayer.id}`, { ...formData, active: editingPlayer.active });
      } else {
        await api.post('/players', formData);
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      console.error('Error saving player', error);
    }
  };

  const handleDelete = async (playerId: number) => {
    if (!window.confirm('¿Estás seguro de eliminar este jugador?')) return;
    try {
      await api.delete(`/players/${playerId}`);
      fetchData();
    } catch (error) {
      console.error('Error deleting player', error);
    }
  };

  const handleToggleActive = async (player: any) => {
    try {
      await api.put(`/players/${player.id}`, {
        ...player,
        active: player.active ? 0 : 1,
      });
      fetchData();
    } catch (error) {
      console.error('Error toggling player status', error);
    }
  };

  const handleExport = () => {
    window.open(`/api/stats/export/team/${id}`, '_blank');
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

  if (!team) {
    return <div className="alert alert-danger">Equipo no encontrado</div>;
  }

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-start mb-4 flex-wrap gap-3">
        <div>
          <Link to="/teams" className="text-secondary text-decoration-none d-inline-flex align-items-center gap-1 mb-2">
            ← Volver a Equipos
          </Link>
          <h2 className="fw-bold m-0 d-flex align-items-center gap-3">
            {team.name}
            <span className="badge bg-primary fs-6 fw-normal rounded-pill">{team.short_name}</span>
          </h2>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <button className="btn btn-outline-info rounded-pill px-3 fw-semibold" onClick={handleExport}>
            📥 Exportar CSV
          </button>
          <Link to={`/estadisticas?team=${id}`} className="btn btn-outline-light rounded-pill px-3 fw-semibold">
            📊 Ver Estadísticas
          </Link>
          <button className="btn btn-primary rounded-pill px-4 fw-semibold" onClick={openCreateModal}>
            + Agregar Jugador
          </button>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="card border-0 text-center p-3">
            <div className="fs-2 fw-bold text-primary">{players.length}</div>
            <div className="text-secondary small">Jugadores</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 text-center p-3">
            <div className="fs-2 fw-bold text-success">{players.filter(p => p.active).length}</div>
            <div className="text-secondary small">Activos</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 text-center p-3">
            <div className="fs-2 fw-bold text-warning">
              {[...new Set(players.map(p => p.position))].length}
            </div>
            <div className="text-secondary small">Posiciones</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 text-center p-3">
            <div className="fs-2 fw-bold text-danger">{players.filter(p => !p.active).length}</div>
            <div className="text-secondary small">Inactivos</div>
          </div>
        </div>
      </div>

      {/* Players Grid */}
      {players.length === 0 ? (
        <div className="card border-0 p-5 text-center">
          <p className="text-secondary fs-5 mb-3">No hay jugadores en este equipo.</p>
          <button className="btn btn-primary rounded-pill px-4 mx-auto" onClick={openCreateModal}>
            + Agregar primer jugador
          </button>
        </div>
      ) : (
        <div className="row g-3">
          {players.map((player) => {
            const pos = POSITIONS[player.position] || { label: player.position, color: '#6b7280' };
            return (
              <div className="col-12 col-sm-6 col-lg-4" key={player.id}>
                <div className={`card border-0 h-100 ${!player.active ? 'opacity-50' : ''}`}>
                  <div className="card-body p-4">
                    <div className="d-flex align-items-start justify-content-between mb-3">
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="d-flex align-items-center justify-content-center rounded-3 fw-bold fs-4"
                          style={{
                            width: 56, height: 56,
                            backgroundColor: `${pos.color}22`,
                            color: pos.color,
                            border: `2px solid ${pos.color}44`,
                          }}
                        >
                          #{player.number}
                        </div>
                        <div>
                          <h5 className="fw-bold mb-0">{player.first_name} {player.last_name}</h5>
                          <span
                            className="badge rounded-pill mt-1"
                            style={{ backgroundColor: `${pos.color}33`, color: pos.color }}
                          >
                            {pos.label}
                          </span>
                        </div>
                      </div>
                      <span className={`badge rounded-pill ${player.active ? 'bg-success' : 'bg-secondary'}`}>
                        {player.active ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                    <div className="d-flex gap-2 mt-3 pt-3 border-top" style={{ borderColor: 'var(--border-color) !important' }}>
                      <Link
                        to={`/jugador/${player.id}/stats`}
                        className="btn btn-sm btn-outline-info rounded-pill flex-fill"
                      >
                        📊 Stats
                      </Link>
                      <button
                        className="btn btn-sm btn-outline-light rounded-pill flex-fill"
                        onClick={() => openEditModal(player)}
                      >
                        ✏️ Editar
                      </button>
                      <button
                        className="btn btn-sm btn-outline-warning rounded-pill"
                        onClick={() => handleToggleActive(player)}
                        title={player.active ? 'Desactivar' : 'Activar'}
                      >
                        {player.active ? '🔒' : '🔓'}
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger rounded-pill"
                        onClick={() => handleDelete(player.id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Player Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered contentClassName="bg-dark text-white border-secondary">
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton className="border-secondary" closeVariant="white">
            <Modal.Title>{editingPlayer ? 'Editar Jugador' : 'Agregar Jugador'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                type="text"
                required
                className="bg-transparent text-white border-secondary"
                value={formData.first_name}
                onChange={e => setFormData({ ...formData, first_name: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Apellido</Form.Label>
              <Form.Control
                type="text"
                required
                className="bg-transparent text-white border-secondary"
                value={formData.last_name}
                onChange={e => setFormData({ ...formData, last_name: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Número de Camiseta</Form.Label>
              <Form.Control
                type="number"
                required
                className="bg-transparent text-white border-secondary"
                value={formData.number}
                onChange={e => setFormData({ ...formData, number: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Posición</Form.Label>
              <Form.Select
                className="bg-transparent text-white border-secondary"
                value={formData.position}
                onChange={e => setFormData({ ...formData, position: e.target.value })}
              >
                <option value="armador" className="text-dark">Armador</option>
                <option value="opuesto" className="text-dark">Opuesto</option>
                <option value="punta" className="text-dark">Punta Receptor</option>
                <option value="central" className="text-dark">Central</option>
                <option value="libero" className="text-dark">Líbero</option>
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-secondary">
            <Button variant="outline-light" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button variant="primary" type="submit">Guardar</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default TeamDetailPage;
