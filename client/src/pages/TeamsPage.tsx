import React, { useEffect, useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import api from '../services/api';

const TeamsPage: React.FC = () => {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', short_name: '' });

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      const { data } = await api.get('/teams');
      setTeams(data);
    } catch (error) {
      console.error('Error fetching teams', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/teams', formData);
      setShowModal(false);
      setFormData({ name: '', short_name: '' });
      fetchTeams();
    } catch (error) {
      console.error('Error creating team', error);
    }
  };

  return (
    <div className="fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold m-0">Mis Equipos</h2>
        <button 
          className="btn btn-primary rounded-pill px-4 fw-semibold"
          onClick={() => setShowModal(true)}
        >
          + Nuevo Equipo
        </button>
      </div>

      {loading ? (
        <div className="text-center py-5 text-secondary">Cargando equipos...</div>
      ) : (
        <div className="row g-4">
          {teams.length === 0 ? (
            <div className="col-12 text-center py-5 text-secondary">
              <p className="fs-5">No tienes equipos creados.</p>
            </div>
          ) : (
            teams.map((team) => (
              <div className="col-md-4" key={team.id}>
                <div className="card h-100 border-0">
                  <div className="card-body p-4 d-flex flex-column">
                    <h4 className="card-title fw-bold">{team.name}</h4>
                    <h6 className="card-subtitle mb-3 text-secondary">{team.short_name}</h6>
                    <div className="mt-auto pt-3 border-top" style={{ borderColor: 'var(--border-color) !important' }}>
                      <button className="btn btn-outline-light btn-sm rounded-pill w-100">
                        Ver Detalles
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Create Team Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered contentClassName="bg-dark text-white border-secondary">
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton className="border-secondary" closeVariant="white">
            <Modal.Title>Crear Equipo</Modal.Title>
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
