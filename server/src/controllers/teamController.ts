import { Request, Response } from 'express';
import db from '../db/database';

export const getTeams = (req: Request, res: Response) => {
  try {
    const teams = db.prepare('SELECT * FROM teams').all();
    res.json(teams);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching teams' });
  }
};

export const getTeamById = (req: Request, res: Response) => {
  try {
    const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(req.params.id);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    res.json(team);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching team' });
  }
};

export const createTeam = (req: Request, res: Response) => {
  const { name, short_name, season_id } = req.body;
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

    const stmt = db.prepare('INSERT INTO teams (name, short_name, season_id) VALUES (?, ?, ?)');
    const info = stmt.run(name, short_name, finalSeasonId);
    res.status(201).json({ id: info.lastInsertRowid, name, short_name, season_id: finalSeasonId });
  } catch (error) {
    console.error('Error creating team:', error);
    res.status(500).json({ error: 'Error creating team' });
  }
};

export const updateTeam = (req: Request, res: Response) => {
  const { name, short_name, season_id } = req.body;
  try {
    const stmt = db.prepare('UPDATE teams SET name = ?, short_name = ?, season_id = ? WHERE id = ?');
    stmt.run(name, short_name, season_id, req.params.id);
    res.json({ id: req.params.id, name, short_name, season_id });
  } catch (error) {
    res.status(500).json({ error: 'Error updating team' });
  }
};

export const deleteTeam = (req: Request, res: Response) => {
  try {
    db.prepare('DELETE FROM teams WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting team' });
  }
};
