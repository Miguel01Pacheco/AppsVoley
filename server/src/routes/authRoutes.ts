import { Router } from 'express';
import { login, register, me } from '../controllers/authController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

// Rutas públicas
router.post('/login', login);
router.post('/register', register);

// Ruta protegida: devuelve el usuario autenticado
router.get('/me', authenticate, me);

export default router;
