import { Request, Response } from 'express';
import db from '../db/database';

export const getMatches = (req: Request, res: Response) => {
  try {
    const matches = db.prepare('SELECT * FROM matches ORDER BY date DESC').all();
    res.json(matches);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching matches' });
  }
};

export const getMatchById = (req: Request, res: Response) => {
  try {
    const match = db.prepare('SELECT * FROM matches WHERE id = ?').get(req.params.id);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    res.json(match);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching match' });
  }
};

export const createMatch = (req: Request, res: Response) => {
  const { team_id, opponent_name, date, location, season_id } = req.body;
  try {
    let finalSeasonId = season_id;
    if (!finalSeasonId) {
      // Check if any season exists
      const season: any = db.prepare('SELECT id FROM seasons ORDER BY id ASC LIMIT 1').get();
      if (season) {
        finalSeasonId = season.id;
      } else {
        // Create a default season
        const currentYear = new Date().getFullYear();
        const info = db.prepare('INSERT INTO seasons (name, year) VALUES (?, ?)').run(`Temporada ${currentYear}`, currentYear);
        finalSeasonId = info.lastInsertRowid;
      }
    }

    const stmt = db.prepare('INSERT INTO matches (team_id, opponent_name, date, location, season_id, status) VALUES (?, ?, ?, ?, ?, ?)');
    const info = stmt.run(team_id, opponent_name, date, location || '', finalSeasonId, 'scheduled');
    res.status(201).json({ id: info.lastInsertRowid, team_id, opponent_name, date, location, season_id: finalSeasonId, status: 'scheduled' });
  } catch (error) {
    console.error('Error creating match:', error);
    res.status(500).json({ error: 'Error creating match' });
  }
};

export const updateMatchStatus = (req: Request, res: Response) => {
  const { status, sets_won, sets_lost, result } = req.body;
  try {
    const stmt = db.prepare('UPDATE matches SET status = ?, sets_won = ?, sets_lost = ?, result = ? WHERE id = ?');
    stmt.run(status, sets_won ?? 0, sets_lost ?? 0, result ?? null, req.params.id);
    res.json({ id: req.params.id, status, sets_won, sets_lost, result });
  } catch (error) {
    res.status(500).json({ error: 'Error updating match' });
  }
};

export const deleteMatch = (req: Request, res: Response) => {
  try {
    db.prepare('DELETE FROM matches WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting match' });
  }
};
