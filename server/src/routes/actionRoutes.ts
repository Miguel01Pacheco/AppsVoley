import { Router } from 'express';
import { getActionsByMatch, createAction, deleteAction } from '../controllers/actionController';

const router = Router();

router.get('/match/:matchId', getActionsByMatch);
router.post('/', createAction);
router.delete('/:id', deleteAction);

export default router;
