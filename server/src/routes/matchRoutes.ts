import { Router } from 'express';
import { getMatches, getMatchById, createMatch, updateMatchStatus, deleteMatch } from '../controllers/matchController';

const router = Router();

router.get('/', getMatches);
router.get('/:id', getMatchById);
router.post('/', createMatch);
router.patch('/:id/status', updateMatchStatus);
router.delete('/:id', deleteMatch);

export default router;
