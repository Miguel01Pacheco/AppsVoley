import { Router } from 'express';
import {
  getPlayerStats,
  getTeamStats,
  getDashboard,
  exportPlayerStats,
  exportTeamStats,
  exportMatchStats,
} from '../controllers/statsController';

const router = Router();

// Stats endpoints
router.get('/dashboard', getDashboard);
router.get('/player/:playerId', getPlayerStats);
router.get('/team/:teamId', getTeamStats);

// Export endpoints (V2)
router.get('/export/player/:playerId', exportPlayerStats);
router.get('/export/team/:teamId', exportTeamStats);
router.get('/export/match/:matchId', exportMatchStats);

export default router;
