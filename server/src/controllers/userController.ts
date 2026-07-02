import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db/database';

interface UserRow {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  role: 'admin' | 'viewer';
  active: number;
  created_at: string;
}

/**
 * GET /api/users
 * Lista todos los usuarios (solo admin).
 */
export function getUsers(_req: Request, res: Response): void {
  try {
    const users = db.prepare(`
      SELECT id, username, email, role, active, created_at
      FROM users
      ORDER BY created_at DESC
    `).all() as UserRow[];

    res.json(users);
  } catch {
    res.status(500).json({ error: 'Error al obtener los usuarios.' });
  }
}

/**
 * POST /api/users
 * Crea un usuario (solo admin puede hacerlo directamente con rol específico).
 */
export async function createUser(req: Request, res: Response): Promise<void> {
  const { username, email, password, role } = req.body;

  if (!username || !email || !password) {
    res.status(400).json({ error: 'Usuario, email y contraseña son requeridos.' });
    return;
  }

  const validRoles = ['admin', 'viewer'];
  const assignedRole = validRoles.includes(role) ? role : 'viewer';

  try {
    const existing = db.prepare(`
      SELECT id FROM users WHERE username = ? OR email = ?
    `).get(username, email);

    if (existing) {
      res.status(409).json({ error: 'El usuario o email ya está registrado.' });
      return;
    }

    const password_hash = await bcrypt.hash(password, 10);

    const result = db.prepare(`
      INSERT INTO users (username, email, password_hash, role)
      VALUES (?, ?, ?, ?)
    `).run(username, email, password_hash, assignedRole);

    res.status(201).json({
      id: result.lastInsertRowid,
      username,
      email,
      role: assignedRole,
      active: 1,
    });
  } catch {
    res.status(500).json({ error: 'Error al crear el usuario.' });
  }
}

/**
 * PUT /api/users/:id
 * Edita un usuario (solo admin). No permite modificar la propia cuenta de admin fácilmente.
 */
export async function updateUser(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const { username, email, password, role, active } = req.body;

  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
    if (!user) {
      res.status(404).json({ error: 'Usuario no encontrado.' });
      return;
    }

    const newUsername = username ?? user.username;
    const newEmail = email ?? user.email;
    const newRole = ['admin', 'viewer'].includes(role) ? role : user.role;
    const newActive = active !== undefined ? (active ? 1 : 0) : user.active;
    const newHash = password ? await bcrypt.hash(password, 10) : user.password_hash;

    db.prepare(`
      UPDATE users
      SET username = ?, email = ?, password_hash = ?, role = ?, active = ?
      WHERE id = ?
    `).run(newUsername, newEmail, newHash, newRole, newActive, id);

    res.json({
      id: Number(id),
      username: newUsername,
      email: newEmail,
      role: newRole,
      active: newActive,
    });
  } catch {
    res.status(500).json({ error: 'Error al actualizar el usuario.' });
  }
}

/**
 * DELETE /api/users/:id
 * Elimina un usuario (solo admin). No puede eliminarse a sí mismo.
 */
export function deleteUser(req: Request, res: Response): void {
  const { id } = req.params;

  // Evitar que el admin se elimine a sí mismo
  if (req.user && req.user.id === Number(id)) {
    res.status(400).json({ error: 'No podés eliminar tu propia cuenta.' });
    return;
  }

  try {
    const result = db.prepare('DELETE FROM users WHERE id = ?').run(id);
    if (result.changes === 0) {
      res.status(404).json({ error: 'Usuario no encontrado.' });
      return;
    }
    res.json({ message: 'Usuario eliminado correctamente.' });
  } catch {
    res.status(500).json({ error: 'Error al eliminar el usuario.' });
  }
}
