import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal, Button, Form } from 'react-bootstrap';
import api from '../services/api';

const POSITIONS: Record<string, { label: string; color: string }> = {
  armador: { label: 'Armador', color: '#3b82f6' },
  opuesto: { label: 'Opuesto', color: '#ef4444' },
  punta: { label: 'Punta', color: '#22c55e' },
  central: { label: 'Central', color: '#f97316' },
  libero: { label: 'Líbero', color: '#eab308' },
};

const PlayersPage: React.FC = () => {
  const [players, setPlayers] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterTeam, setFilterTeam] = useState<string>('');
  const [formData, setFormData] = useState({ first_name: '', last_name: '', number: '', position: 'punta', team_id: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [playersRes, teamsRes] = await Promise.all([
        api.get('/players'),
        api.get('/teams')
      ]);
      setPlayers(playersRes.data);
      setTeams(teamsRes.data);
      if (teamsRes.data.length > 0) {
        setFormData(prev => ({ ...prev, team_id: teamsRes.data[0].id.toString() }));
      }
    } catch (error) {
      console.error('Error fetching data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/players', formData);
      setShowModal(false);
      setFormData({ ...formData, first_name: '', last_name: '', number: '' });
      const { data } = await api.get('/players');
      setPlayers(data);
    } catch (error) {
      console.error('Error creating player', error);
    }
  };

  const handleDelete = async (playerId: number) => {
    if (!window.confirm('¿Estás seguro de eliminar este jugador?')) return;
    try {
      await api.delete(`/players/${playerId}`);
      const { data } = await api.get('/players');
      setPlayers(data);
    } catch (error) {
      console.error('Error deleting player', error);
    }
  };

  const filteredPlayers = filterTeam
    ? players.filter(p => p.team_id.toString() === filterTeam)
    : players;

  const getTeamName = (teamId: number) => {
    const team = teams.find(t => t.id === teamId);
    return team?.name || 'Sin equipo';
  };

  return (
    <div className="fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <h2 className="fw-bold m-0">Jugadores</h2>
        <div className="d-flex gap-2 align-items-center">
          <select
            className="form-select form-select-sm bg-transparent text-white border-secondary rounded-pill"
            style={{ width: 'auto', minWidth: 150 }}
            value={filterTeam}
            onChange={e => setFilterTeam(e.target.value)}
          >
            <option value="" className="text-dark">Todos los equipos</option>
            {teams.map(t => <option key={t.id} value={t.id} className="text-dark">{t.name}</option>)}
          </select>
          <button 
            className="btn btn-primary rounded-pill px-4 fw-semibold"
            onClick={() => setShowModal(true)}
            disabled={teams.length === 0}
          >
            + Nuevo Jugador
          </button>
        </div>
      </div>
      
      {teams.length === 0 && (
        <div className="alert alert-warning">Debes crear un equipo antes de agregar jugadores.</div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      ) : (
        <div className="card border-0 overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                <tr>
                  <th className="px-4 py-3 border-0">Número</th>
                  <th className="px-4 py-3 border-0">Nombre</th>
                  <th className="px-4 py-3 border-0">Posición</th>
                  <th className="px-4 py-3 border-0">Equipo</th>
                  <th className="px-4 py-3 border-0">Estado</th>
                  <th className="px-4 py-3 border-0 text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredPlayers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-5 text-secondary">
                      No hay jugadores registrados.
                    </td>
                  </tr>
                ) : (
                  filteredPlayers.map((player) => {
                    const pos = POSITIONS[player.position] || { label: player.position, color: '#6b7280' };
                    return (
                      <tr key={player.id} className="align-middle">
                        <td className="px-4 py-3 fw-bold">#{player.number}</td>
                        <td className="px-4 py-3">{player.first_name} {player.last_name}</td>
                        <td className="px-4 py-3">
                          <span
                            className="badge rounded-pill"
                            style={{ backgroundColor: `${pos.color}33`, color: pos.color }}
                          >
                            {pos.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-secondary">{getTeamName(player.team_id)}</td>
                        <td className="px-4 py-3">
                          <span className={`badge rounded-pill ${player.active ? 'bg-success' : 'bg-secondary'}`}>
                            {player.active ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-end">
                          <div className="d-flex gap-2 justify-content-end">
                            <Link to={`/jugador/${player.id}/stats`} className="btn btn-sm btn-outline-info rounded-pill">
                              📊 Stats
                            </Link>
                            <button
                              className="btn btn-sm btn-outline-danger rounded-pill"
                              onClick={() => handleDelete(player.id)}
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Player Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered contentClassName="bg-dark text-white border-secondary">
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton className="border-secondary" closeVariant="white">
            <Modal.Title>Crear Jugador</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Equipo</Form.Label>
              <Form.Select 
                className="bg-transparent text-white border-secondary"
                value={formData.team_id}
                onChange={e => setFormData({...formData, team_id: e.target.value})}
              >
                {teams.map(t => <option key={t.id} value={t.id} className="text-dark">{t.name}</option>)}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Nombre</Form.Label>
              <Form.Control 
                type="text" 
                required 
                className="bg-transparent text-white border-secondary"
                value={formData.first_name}
                onChange={e => setFormData({...formData, first_name: e.target.value})}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Apellido</Form.Label>
              <Form.Control 
                type="text" 
                required 
                className="bg-transparent text-white border-secondary"
                value={formData.last_name}
                onChange={e => setFormData({...formData, last_name: e.target.value})}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Número de Camiseta</Form.Label>
              <Form.Control 
                type="number" 
                required 
                className="bg-transparent text-white border-secondary"
                value={formData.number}
                onChange={e => setFormData({...formData, number: e.target.value})}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Posición</Form.Label>
              <Form.Select 
                className="bg-transparent text-white border-secondary"
                value={formData.position}
                onChange={e => setFormData({...formData, position: e.target.value})}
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

export default PlayersPage;
