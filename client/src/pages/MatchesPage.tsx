import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal, Button, Form } from 'react-bootstrap';
import api from '../services/api';

const MatchesPage: React.FC = () => {
  const [matches, setMatches] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ team_id: '', opponent_name: '', date: new Date().toISOString().split('T')[0], location: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [matchesRes, teamsRes] = await Promise.all([
        api.get('/matches'),
        api.get('/teams')
      ]);
      setMatches(matchesRes.data);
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
      await api.post('/matches', formData);
      setShowModal(false);
      setFormData({ ...formData, opponent_name: '', location: '' });
      const { data } = await api.get('/matches');
      setMatches(data);
    } catch (error) {
      console.error('Error creating match', error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'live':
        return <span className="badge bg-danger rounded-pill px-3 py-2">EN VIVO</span>;
      case 'finished':
        return <span className="badge bg-secondary rounded-pill px-3 py-2">FINALIZADO</span>;
      default:
        return <span className="badge bg-primary rounded-pill px-3 py-2">PROGRAMADO</span>;
    }
  };

  return (
    <div className="fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold m-0">Partidos</h2>
        <button 
          className="btn btn-primary rounded-pill px-4 fw-semibold"
          onClick={() => setShowModal(true)}
          disabled={teams.length === 0}
        >
          + Nuevo Partido
        </button>
      </div>
      
      {teams.length === 0 && (
        <div className="alert alert-warning">Debes crear un equipo antes de registrar partidos.</div>
      )}

      {loading ? (
        <div className="text-center py-5 text-secondary">Cargando partidos...</div>
      ) : (
        <div className="row g-4">
          {matches.length === 0 ? (
            <div className="col-12 text-center py-5 text-secondary">
              <p className="fs-5">No hay partidos programados.</p>
            </div>
          ) : (
            matches.map((match) => (
              <div className="col-md-6" key={match.id}>
                <div className="card h-100 border-0">
                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div>
                        <small className="text-secondary fw-semibold d-block mb-1">
                          {new Date(match.date).toLocaleDateString()}
                        </small>
                        <h4 className="card-title fw-bold m-0">
                          {teams.find(t => t.id === match.team_id)?.name || 'Mi Equipo'} vs {match.opponent_name}
                        </h4>
                      </div>
                      {getStatusBadge(match.status)}
                    </div>
                    
                    <div className="d-flex justify-content-between align-items-center mt-4">
                      <div className="fs-5 fw-bold">
                        Sets: {match.sets_won} - {match.sets_lost}
                      </div>
                      <Link 
                        to={`/tracker/${match.id}`} 
                        className={`btn ${match.status === 'live' ? 'btn-danger' : 'btn-outline-light'} rounded-pill fw-semibold`}
                      >
                        {match.status === 'live' ? 'Continuar Tracker' : 'Abrir Tracker'}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Create Match Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered contentClassName="bg-dark text-white border-secondary">
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton className="border-secondary" closeVariant="white">
            <Modal.Title>Programar Partido</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Mi Equipo</Form.Label>
              <Form.Select 
                className="bg-transparent text-white border-secondary"
                value={formData.team_id}
                onChange={e => setFormData({...formData, team_id: e.target.value})}
              >
                {teams.map(t => <option key={t.id} value={t.id} className="text-dark">{t.name}</option>)}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Rival</Form.Label>
              <Form.Control 
                type="text" 
                required 
                className="bg-transparent text-white border-secondary"
                value={formData.opponent_name}
                onChange={e => setFormData({...formData, opponent_name: e.target.value})}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Fecha</Form.Label>
              <Form.Control 
                type="date" 
                required 
                className="bg-transparent text-white border-secondary"
                value={formData.date}
                onChange={e => setFormData({...formData, date: e.target.value})}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Ubicación (Opcional)</Form.Label>
              <Form.Control 
                type="text" 
                className="bg-transparent text-white border-secondary"
                value={formData.location}
                onChange={e => setFormData({...formData, location: e.target.value})}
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

export default MatchesPage;
