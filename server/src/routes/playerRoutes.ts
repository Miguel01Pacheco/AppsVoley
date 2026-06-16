import { Router } from 'express';
import { getPlayers, getPlayersByTeam, createPlayer, updatePlayer, deletePlayer } from '../controllers/playerController';

const router = Router();

router.get('/', getPlayers);
router.get('/team/:teamId', getPlayersByTeam);
router.post('/', createPlayer);
router.put('/:id', updatePlayer);
router.delete('/:id', deletePlayer);

export default router;
