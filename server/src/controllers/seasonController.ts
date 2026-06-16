import { Request, Response } from 'express';
import db from '../db/database';

export const getSeasons = (req: Request, res: Response) => {
  try {
    const seasons = db.prepare('SELECT * FROM seasons ORDER BY year DESC').all();
    res.json(seasons);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching seasons' });
  }
};

export const createSeason = (req: Request, res: Response) => {
  const { name, year } = req.body;
  try {
    const stmt = db.prepare('INSERT INTO seasons (name, year) VALUES (?, ?)');
    const info = stmt.run(name, year);
    res.status(201).json({ id: info.lastInsertRowid, name, year });
  } catch (error) {
    res.status(500).json({ error: 'Error creating season' });
  }
};
