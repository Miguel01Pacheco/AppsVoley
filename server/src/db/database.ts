import Database from 'better-sqlite3';
import type BetterSqlite3 from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Ruta de la base de datos
const DATA_DIR = path.resolve(__dirname, '..', '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'volleyball.db');

// Crear el directorio data si no existe
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Crear e inicializar la conexión a la base de datos
const db: BetterSqlite3.Database = new Database(DB_PATH);

// Habilitar modo WAL para mejor rendimiento en concurrencia
db.pragma('journal_mode = WAL');

// Habilitar claves foráneas
db.pragma('foreign_keys = ON');

console.log(`[DB] Base de datos conectada en: ${DB_PATH}`);

export default db;
