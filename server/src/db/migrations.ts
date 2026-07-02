import db from './database';
import bcrypt from 'bcryptjs';

/**
 * Ejecuta todas las migraciones de la base de datos.
 * Crea las tablas e índices si no existen.
 */
export function runMigrations(): void {
  console.log('[Migraciones] Ejecutando migraciones...');

  // Ejecutar todas las migraciones dentro de una transacción
  const migrate = db.transaction(() => {
    // -----------------------------------------------
    // Tabla: seasons (Temporadas)
    // -----------------------------------------------
    db.exec(`
      CREATE TABLE IF NOT EXISTS seasons (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        year INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);

    // -----------------------------------------------
    // Tabla: teams (Equipos)
    // -----------------------------------------------
    db.exec(`
      CREATE TABLE IF NOT EXISTS teams (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        short_name TEXT NOT NULL,
        season_id INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (season_id) REFERENCES seasons(id) ON DELETE CASCADE
      )
    `);

    // -----------------------------------------------
    // Tabla: players (Jugadores)
    // -----------------------------------------------
    db.exec(`
      CREATE TABLE IF NOT EXISTS players (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        number INTEGER NOT NULL,
        position TEXT NOT NULL CHECK(position IN ('armador', 'opuesto', 'punta', 'central', 'libero')),
        team_id INTEGER NOT NULL,
        active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0, 1)),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
      )
    `);

    // -----------------------------------------------
    // Tabla: matches (Partidos)
    // -----------------------------------------------
    db.exec(`
      CREATE TABLE IF NOT EXISTS matches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        team_id INTEGER NOT NULL,
        opponent_name TEXT NOT NULL,
        date TEXT NOT NULL,
        location TEXT NOT NULL DEFAULT '',
        season_id INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'scheduled' CHECK(status IN ('scheduled', 'live', 'finished')),
        sets_won INTEGER NOT NULL DEFAULT 0,
        sets_lost INTEGER NOT NULL DEFAULT 0,
        result TEXT DEFAULT NULL CHECK(result IN ('win', 'loss', NULL)),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
        FOREIGN KEY (season_id) REFERENCES seasons(id) ON DELETE CASCADE
      )
    `);

    // -----------------------------------------------
    // Tabla: sets (Sets de un partido)
    // -----------------------------------------------
    db.exec(`
      CREATE TABLE IF NOT EXISTS sets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        match_id INTEGER NOT NULL,
        set_number INTEGER NOT NULL CHECK(set_number BETWEEN 1 AND 5),
        team_score INTEGER NOT NULL DEFAULT 0,
        opponent_score INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
        UNIQUE(match_id, set_number)
      )
    `);

    // -----------------------------------------------
    // Tabla: match_players (Jugadores en un partido)
    // -----------------------------------------------
    db.exec(`
      CREATE TABLE IF NOT EXISTS match_players (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        match_id INTEGER NOT NULL,
        player_id INTEGER NOT NULL,
        FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
        FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
        UNIQUE(match_id, player_id)
      )
    `);

    // -----------------------------------------------
    // Tabla: actions (Acciones/jugadas)
    // -----------------------------------------------
    db.exec(`
      CREATE TABLE IF NOT EXISTS actions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        match_id INTEGER NOT NULL,
        player_id INTEGER NOT NULL,
        set_number INTEGER NOT NULL CHECK(set_number BETWEEN 1 AND 5),
        action_type TEXT NOT NULL CHECK(action_type IN ('serve', 'reception', 'attack', 'block', 'defense')),
        result TEXT NOT NULL CHECK(result IN ('excellent', 'positive', 'neutral', 'negative', 'error')),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
        FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
      )
    `);

    // -----------------------------------------------
    // Índices para mejorar el rendimiento de consultas
    // -----------------------------------------------
    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_teams_season_id ON teams(season_id);
      CREATE INDEX IF NOT EXISTS idx_players_team_id ON players(team_id);
      CREATE INDEX IF NOT EXISTS idx_matches_team_id ON matches(team_id);
      CREATE INDEX IF NOT EXISTS idx_matches_season_id ON matches(season_id);
      CREATE INDEX IF NOT EXISTS idx_matches_status ON matches(status);
      CREATE INDEX IF NOT EXISTS idx_sets_match_id ON sets(match_id);
      CREATE INDEX IF NOT EXISTS idx_match_players_match_id ON match_players(match_id);
      CREATE INDEX IF NOT EXISTS idx_match_players_player_id ON match_players(player_id);
      CREATE INDEX IF NOT EXISTS idx_actions_match_id ON actions(match_id);
      CREATE INDEX IF NOT EXISTS idx_actions_player_id ON actions(player_id);
      CREATE INDEX IF NOT EXISTS idx_actions_match_player ON actions(match_id, player_id);
      CREATE INDEX IF NOT EXISTS idx_actions_type ON actions(action_type);
    `);

    // -----------------------------------------------
    // Tabla: users (Usuarios del sistema)
    // -----------------------------------------------
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'viewer' CHECK(role IN ('admin', 'viewer')),
        active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0, 1)),
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);

    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    `);
  });

  migrate();

  // Seed: crear usuario admin por defecto si no hay usuarios
  const userCount = (db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number }).count;
  if (userCount === 0) {
    const password_hash = bcrypt.hashSync('admin123', 10);
    db.prepare(`
      INSERT INTO users (username, email, password_hash, role)
      VALUES ('admin', 'admin@volleystats.com', ?, 'admin')
    `).run(password_hash);
    console.log('[Migraciones] Usuario admin creado: admin / admin123');
  }

  console.log('[Migraciones] Migraciones completadas exitosamente.');
}

