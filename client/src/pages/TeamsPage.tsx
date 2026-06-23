import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal, Button, Form } from 'react-bootstrap';
import api from '../services/api';

const TeamsPage: React.FC = () => {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTeam, setEditingTeam] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', short_name: '' });

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      const { data } = await api.get('/teams');
      // Fetch player count for each team
      const teamsWithCounts = await Promise.all(
        data.map(async (team: any) => {
          try {
            const playersRes = await api.get(`/players/team/${team.id}`);
            return { ...team, player_count: playersRes.data.length };
          } catch {
            return { ...team, player_count: 0 };
          }
        })
      );
      setTeams(teamsWithCounts);
    } catch (error) {
      console.error('Error fetching teams', error);
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (team: any) => {
    setEditingTeam(team);
    setFormData({ name: team.name, short_name: team.short_name });
    setShowModal(true);
  };

  const openCreateModal = () => {
    setEditingTeam(null);
    setFormData({ name: '', short_name: '' });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTeam) {
        await api.put(`/teams/${editingTeam.id}`, { ...formData, season_id: editingTeam.season_id });
      } else {
        await api.post('/teams', formData);
      }
      setShowModal(false);
      setFormData({ name: '', short_name: '' });
      setEditingTeam(null);
      fetchTeams();
    } catch (error) {
      console.error('Error saving team', error);
    }
  };

  const handleDelete = async (teamId: number) => {
    if (!window.confirm('¿Estás seguro de eliminar este equipo? Se eliminarán todos sus jugadores y partidos.')) return;
    try {
      await api.delete(`/teams/${teamId}`);
      fetchTeams();
    } catch (error) {
      console.error('Error deleting team', error);
    }
  };

  return (
    <div className="fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold m-0">Mis Equipos</h2>
        <button 
          className="btn btn-primary rounded-pill px-4 fw-semibold"
          onClick={openCreateModal}
        >
          + Nuevo Equipo
        </button>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {teams.length === 0 ? (
            <div className="col-12 text-center py-5 text-secondary">
              <p className="fs-5 mb-3">No tienes equipos creados.</p>
              <button className="btn btn-primary rounded-pill px-4" onClick={openCreateModal}>
                + Crear primer equipo
              </button>
            </div>
          ) : (
            teams.map((team) => (
              <div className="col-md-4" key={team.id}>
                <div className="card h-100 border-0">
                  <div className="card-body p-4 d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <h4 className="card-title fw-bold mb-1">{team.name}</h4>
                        <span className="badge bg-primary rounded-pill">{team.short_name}</span>
                      </div>
                      <div className="d-flex gap-1">
                        <button 
                          className="btn btn-sm btn-outline-light rounded-circle"
                          onClick={() => openEditModal(team)}
                          title="Editar"
                        >
                          ✏️
                        </button>
                        <button 
                          className="btn btn-sm btn-outline-danger rounded-circle"
                          onClick={() => handleDelete(team.id)}
                          title="Eliminar"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                    <div className="text-secondary mb-3 mt-2">
                      <span className="me-3">👥 {team.player_count || 0} jugadores</span>
                    </div>
                    <div className="mt-auto pt-3 border-top" style={{ borderColor: 'var(--border-color) !important' }}>
                      <div className="d-flex gap-2">
                        <Link to={`/equipos/${team.id}`} className="btn btn-outline-light btn-sm rounded-pill flex-fill">
                          Ver Detalles
                        </Link>
                        <Link to={`/estadisticas?team=${team.id}`} className="btn btn-outline-info btn-sm rounded-pill flex-fill">
                          📊 Stats
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Create/Edit Team Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered contentClassName="bg-dark text-white border-secondary">
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton className="border-secondary" closeVariant="white">
            <Modal.Title>{editingTeam ? 'Editar Equipo' : 'Crear Equipo'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nombre del Equipo</Form.Label>
              <Form.Control 
                type="text" 
                required 
                className="bg-transparent text-white border-secondary"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Abreviatura (Ej: ARG)</Form.Label>
              <Form.Control 
                type="text" 
                required 
                maxLength={4}
                className="bg-transparent text-white border-secondary"
                value={formData.short_name}
                onChange={e => setFormData({...formData, short_name: e.target.value})}
              />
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

export default TeamsPage;
