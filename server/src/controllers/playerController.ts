import { Request, Response } from 'express';
import db from '../db/database';

export const getPlayers = (req: Request, res: Response) => {
  try {
    const players = db.prepare('SELECT * FROM players').all();
    res.json(players);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching players' });
  }
};

export const getPlayersByTeam = (req: Request, res: Response) => {
  try {
    const players = db.prepare('SELECT * FROM players WHERE team_id = ?').all(req.params.teamId);
    res.json(players);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching players' });
  }
};

export const createPlayer = (req: Request, res: Response) => {
  const { first_name, last_name, number, position, team_id, active } = req.body;
  try {
    const stmt = db.prepare('INSERT INTO players (first_name, last_name, number, position, team_id, active) VALUES (?, ?, ?, ?, ?, ?)');
    const info = stmt.run(first_name, last_name, number, position, team_id, active ?? 1);
    res.status(201).json({ id: info.lastInsertRowid, first_name, last_name, number, position, team_id, active });
  } catch (error) {
    res.status(500).json({ error: 'Error creating player' });
  }
};

export const updatePlayer = (req: Request, res: Response) => {
  const { first_name, last_name, number, position, team_id, active } = req.body;
  try {
    const stmt = db.prepare('UPDATE players SET first_name = ?, last_name = ?, number = ?, position = ?, team_id = ?, active = ? WHERE id = ?');
    stmt.run(first_name, last_name, number, position, team_id, active ?? 1, req.params.id);
    res.json({ id: req.params.id, first_name, last_name, number, position, team_id, active });
  } catch (error) {
    res.status(500).json({ error: 'Error updating player' });
  }
};

export const deletePlayer = (req: Request, res: Response) => {
  try {
    db.prepare('DELETE FROM players WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting player' });
  }
};
