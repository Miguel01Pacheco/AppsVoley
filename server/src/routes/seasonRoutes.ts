import { Router } from 'express';
import { getSeasons, createSeason } from '../controllers/seasonController';

const router = Router();

router.get('/', getSeasons);
router.post('/', createSeason);

export default router;
