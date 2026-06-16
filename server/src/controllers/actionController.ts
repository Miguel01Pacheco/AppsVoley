import { Request, Response } from 'express';
import db from '../db/database';

export const getActionsByMatch = (req: Request, res: Response) => {
  try {
    const actions = db.prepare('SELECT * FROM actions WHERE match_id = ? ORDER BY created_at ASC').all(req.params.matchId);
    res.json(actions);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching actions' });
  }
};

export const createAction = (req: Request, res: Response) => {
  const { match_id, player_id, set_number, action_type, result } = req.body;
  try {
    const stmt = db.prepare('INSERT INTO actions (match_id, player_id, set_number, action_type, result) VALUES (?, ?, ?, ?, ?)');
    const info = stmt.run(match_id, player_id, set_number, action_type, result);
    res.status(201).json({
      id: info.lastInsertRowid,
      match_id,
      player_id,
      set_number,
      action_type,
      result,
      created_at: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: 'Error creating action' });
  }
};

export const deleteAction = (req: Request, res: Response) => {
  try {
    db.prepare('DELETE FROM actions WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting action' });
  }
};
