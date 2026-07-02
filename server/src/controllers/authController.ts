import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db/database';

const JWT_SECRET = process.env.JWT_SECRET || 'volleystats_secret_key_2024';
const JWT_EXPIRES_IN = '7d';

interface UserRow {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  role: 'admin' | 'viewer';
  active: number;
}

/**
 * POST /api/auth/login
 * Autentica un usuario y devuelve un JWT.
 */
export async function login(req: Request, res: Response): Promise<void> {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ error: 'Usuario y contraseña son requeridos.' });
    return;
  }

  try {
    const user = db.prepare(`
      SELECT id, username, email, password_hash, role, active
      FROM users
      WHERE username = ?
    `).get(username) as UserRow | undefined;

    if (!user) {
      res.status(401).json({ error: 'Credenciales incorrectas.' });
      return;
    }

    if (!user.active) {
      res.status(403).json({ error: 'Tu cuenta está deshabilitada. Contactá al administrador.' });
      return;
    }

    const passwordValid = await bcrypt.compare(password, user.password_hash);
    if (!passwordValid) {
      res.status(401).json({ error: 'Credenciales incorrectas.' });
      return;
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
}

/**
 * POST /api/auth/register
 * Registro público. El primer usuario registrado obtiene rol 'admin'.
 * Los siguientes obtienen 'viewer' por defecto.
 */
export async function register(req: Request, res: Response): Promise<void> {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    res.status(400).json({ error: 'Usuario, email y contraseña son requeridos.' });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
    return;
  }

  try {
    // Verificar si ya existe el username o email
    const existing = db.prepare(`
      SELECT id FROM users WHERE username = ? OR email = ?
    `).get(username, email);

    if (existing) {
      res.status(409).json({ error: 'El usuario o email ya está registrado.' });
      return;
    }

    // El primer usuario registrado es admin
    const userCount = (db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number }).count;
    const role = userCount === 0 ? 'admin' : 'viewer';

    const password_hash = await bcrypt.hash(password, 10);

    const result = db.prepare(`
      INSERT INTO users (username, email, password_hash, role)
      VALUES (?, ?, ?, ?)
    `).run(username, email, password_hash, role);

    const token = jwt.sign(
      { id: result.lastInsertRowid, username, role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.status(201).json({
      token,
      user: {
        id: result.lastInsertRowid,
        username,
        email,
        role,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
}

/**
 * GET /api/auth/me
 * Devuelve los datos del usuario autenticado.
 * Requiere: authenticate middleware.
 */
export function me(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ error: 'No autenticado.' });
    return;
  }

  const user = db.prepare(`
    SELECT id, username, email, role, active, created_at
    FROM users
    WHERE id = ?
  `).get(req.user.id) as UserRow | undefined;

  if (!user) {
    res.status(404).json({ error: 'Usuario no encontrado.' });
    return;
  }

  res.json({
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    active: user.active,
  });
}
