import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

const MatchTrackerPage: React.FC = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  
  const [match, setMatch] = useState<any>(null);
  const [players, setPlayers] = useState<any[]>([]);
  
  const [selectedPlayer, setSelectedPlayer] = useState<number | null>(null);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  // Score state
  const [currentSet, setCurrentSet] = useState(1);
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMatchData();
  }, [matchId]);

  const fetchMatchData = async () => {
    try {
      const matchRes = await api.get(`/matches/${matchId}`);
      setMatch(matchRes.data);
      
      const playersRes = await api.get(`/players/team/${matchRes.data.team_id}`);
      // Solo mostrar jugadores activos
      setPlayers(playersRes.data.filter((p: any) => p.active === 1));
      
      // Update match status to live
      if (matchRes.data.status === 'scheduled') {
        await api.patch(`/matches/${matchId}/status`, { status: 'live' });
      }
    } catch (error) {
      console.error('Error fetching match data:', error);
    } finally {
      setLoading(false);
    }
  };

  const actions = [
    { id: 'serve', label: 'Saque' },
    { id: 'reception', label: 'Recepción' },
    { id: 'attack', label: 'Ataque' },
    { id: 'block', label: 'Bloqueo' },
    { id: 'defense', label: 'Defensa' },
  ];

  const resultsByAction: Record<string, { id: string, label: string, color: string }[]> = {
    serve: [
      { id: 'excellent', label: 'Ace', color: 'success' },
      { id: 'positive', label: 'Positivo', color: 'primary' },
      { id: 'error', label: 'Error', color: 'danger' },
    ],
    reception: [
      { id: 'excellent', label: 'Excelente', color: 'success' },
      { id: 'positive', label: 'Positiva', color: 'primary' },
      { id: 'neutral', label: 'Regular', color: 'warning' },
      { id: 'error', label: 'Error', color: 'danger' },
    ],
    attack: [
      { id: 'excellent', label: 'Punto', color: 'success' },
      { id: 'neutral', label: 'Continúa', color: 'primary' },
      { id: 'error', label: 'Error', color: 'danger' },
    ],
    block: [
      { id: 'excellent', label: 'Punto', color: 'success' },
      { id: 'positive', label: 'Toque', color: 'primary' },
      { id: 'error', label: 'Error', color: 'danger' },
    ],
    defense: [
      { id: 'positive', label: 'Positiva', color: 'success' },
      { id: 'negative', label: 'Negativa', color: 'danger' },
    ],
  };

  const handleResultSelect = async (resultId: string) => {
    if (!selectedPlayer || !selectedAction) return;
    
    try {
      await api.post('/actions', {
        match_id: matchId,
        player_id: selectedPlayer,
        set_number: currentSet,
        action_type: selectedAction,
        result: resultId
      });
      
      // Auto score rules logic
      if ((selectedAction === 'attack' || selectedAction === 'block' || selectedAction === 'serve') && resultId === 'excellent') {
        setHomeScore(prev => prev + 1);
      } else if (resultId === 'error') {
        setAwayScore(prev => prev + 1);
      }

    } catch (error) {
      console.error('Error saving action:', error);
    }

    // Reset selection after registering
    setSelectedPlayer(null);
    setSelectedAction(null);
  };

  const handleEndSet = () => {
    if (window.confirm(`¿Terminar Set ${currentSet}?`)) {
      setCurrentSet(prev => prev + 1);
      setHomeScore(0);
      setAwayScore(0);
    }
  };

  const handleEndMatch = async () => {
    if (window.confirm('¿Finalizar partido?')) {
      await api.patch(`/matches/${matchId}/status`, { status: 'finished' });
      navigate('/matches');
    }
  };

  if (loading) return <div className="text-center py-5">Cargando Tracker...</div>;

  return (
    <div className="fade-in pb-5">
      {/* Tracker Header */}
      <div className="card border-0 mb-4 bg-dark text-white shadow-lg">
        <div className="card-body p-3">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <button className="btn btn-outline-light rounded-pill px-4" onClick={() => navigate('/matches')}>
              &larr; Volver
            </button>
            <h4 className="m-0 fw-bold">Mi Equipo vs {match?.opponent_name}</h4>
            <button className="btn btn-danger rounded-pill px-4 fw-bold" onClick={handleEndMatch}>
              Terminar Partido
            </button>
          </div>
          
          <div className="row align-items-center text-center px-4">
            <div className="col-4 d-flex flex-column align-items-center gap-2">
              <span className="text-secondary fw-bold text-uppercase">Mi Equipo</span>
              <div className="d-flex align-items-center gap-3">
                <button className="btn btn-outline-light rounded-circle" onClick={() => setHomeScore(s => Math.max(0, s-1))}>-</button>
                <span className="fs-1 fw-bold font-monospace" style={{ minWidth: '60px' }}>{homeScore}</span>
                <button className="btn btn-outline-light rounded-circle" onClick={() => setHomeScore(s => s+1)}>+</button>
              </div>
            </div>
            <div className="col-4">
              <div className="d-flex flex-column gap-2">
                <span className="badge bg-primary fs-5 py-2 mx-auto rounded-pill" style={{width: '120px'}}>SET {currentSet}</span>
                <button className="btn btn-sm btn-outline-warning mt-2 mx-auto rounded-pill" onClick={handleEndSet}>
                  Terminar Set
                </button>
              </div>
            </div>
            <div className="col-4 d-flex flex-column align-items-center gap-2">
              <span className="text-secondary fw-bold text-uppercase">{match?.opponent_name}</span>
              <div className="d-flex align-items-center gap-3">
                <button className="btn btn-outline-light rounded-circle" onClick={() => setAwayScore(s => Math.max(0, s-1))}>-</button>
                <span className="fs-1 fw-bold font-monospace" style={{ minWidth: '60px' }}>{awayScore}</span>
                <button className="btn btn-outline-light rounded-circle" onClick={() => setAwayScore(s => s+1)}>+</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Step 1: Players */}
        <div className="col-md-3">
          <h4 className="fw-bold mb-3 text-secondary">1. Jugador</h4>
          <div className="d-flex flex-column gap-2" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
            {players.length === 0 ? (
              <div className="alert alert-warning">No hay jugadores activos en este equipo.</div>
            ) : (
              players.map(p => (
                <button 
                  key={p.id}
                  className={`btn tracker-btn d-flex align-items-center justify-content-start px-4 ${
                    selectedPlayer === p.id ? 'btn-primary text-white shadow-lg' : 'btn-outline-secondary'
                  }`}
                  onClick={() => setSelectedPlayer(p.id)}
                >
                  <span className="fs-3 fw-bold me-3">#{p.number}</span>
                  <span className="fs-5 text-truncate">{p.first_name} {p.last_name}</span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Step 2: Actions */}
        <div className="col-md-4">
          <h4 className={`fw-bold mb-3 ${selectedPlayer ? 'text-white' : 'text-secondary'}`}>2. Acción</h4>
          <div className="d-flex flex-column gap-2">
            {actions.map(a => (
              <button 
                key={a.id}
                disabled={!selectedPlayer}
                className={`btn tracker-btn ${
                  selectedAction === a.id ? 'btn-primary text-white shadow-lg' : 'btn-outline-secondary'
                }`}
                onClick={() => setSelectedAction(a.id)}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: Results */}
        <div className="col-md-5">
          <h4 className={`fw-bold mb-3 ${selectedAction ? 'text-white' : 'text-secondary'}`}>3. Resultado</h4>
          <div className="d-flex flex-column gap-3">
            {!selectedAction ? (
              <div className="card border-0 bg-transparent text-center text-secondary p-5 border border-secondary border-dashed rounded-4" style={{borderStyle: 'dashed'}}>
                Selecciona una acción primero para ver los resultados posibles
              </div>
            ) : (
              resultsByAction[selectedAction].map(res => (
                <button 
                  key={res.id}
                  className={`btn btn-${res.color} tracker-btn shadow`}
                  onClick={() => handleResultSelect(res.id)}
                >
                  {res.label}
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MatchTrackerPage;
