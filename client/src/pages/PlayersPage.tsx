import React, { useEffect, useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import api from '../services/api';

const PlayersPage: React.FC = () => {
  const [players, setPlayers] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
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

  return (
    <div className="fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold m-0">Jugadores</h2>
        <button 
          className="btn btn-primary rounded-pill px-4 fw-semibold"
          onClick={() => setShowModal(true)}
          disabled={teams.length === 0}
        >
          + Nuevo Jugador
        </button>
      </div>
      
      {teams.length === 0 && (
        <div className="alert alert-warning">Debes crear un equipo antes de agregar jugadores.</div>
      )}

      {loading ? (
        <div className="text-center py-5 text-secondary">Cargando jugadores...</div>
      ) : (
        <div className="card border-0 overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                <tr>
                  <th className="px-4 py-3 border-0">Número</th>
                  <th className="px-4 py-3 border-0">Nombre</th>
                  <th className="px-4 py-3 border-0">Posición</th>
                  <th className="px-4 py-3 border-0">Estado</th>
                  <th className="px-4 py-3 border-0 text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {players.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-5 text-secondary">
                      No hay jugadores registrados.
                    </td>
                  </tr>
                ) : (
                  players.map((player) => (
                    <tr key={player.id} className="align-middle">
                      <td className="px-4 py-3 fw-bold">#{player.number}</td>
                      <td className="px-4 py-3">{player.first_name} {player.last_name}</td>
                      <td className="px-4 py-3 text-capitalize">{player.position}</td>
                      <td className="px-4 py-3">
                        <span className={`badge rounded-pill ${player.active ? 'bg-success' : 'bg-secondary'}`}>
                          {player.active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-end">
                        <button className="btn btn-sm btn-outline-light rounded-pill">Editar</button>
                      </td>
                    </tr>
                  ))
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
