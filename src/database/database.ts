
import * as SQLite from "expo-sqlite";

export const db = SQLite.openDatabaseSync("playmark.db");

export async function initializeDatabase() {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      subtype TEXT,
      description TEXT,
      is_custom INTEGER DEFAULT 0,
      is_favorite INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      match_name TEXT NOT NULL,
      game_name TEXT NOT NULL,
      game_type TEXT,
      mode TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      duration INTEGER DEFAULT 0,
      started_at TEXT DEFAULT CURRENT_TIMESTAMP,
      ended_at TEXT
    );

    CREATE TABLE IF NOT EXISTS match_participants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      match_id INTEGER NOT NULL,
      player_id INTEGER,
      participant_name TEXT NOT NULL,
      team_name TEXT,
      FOREIGN KEY (match_id)
        REFERENCES matches(id)
        ON DELETE CASCADE,
      FOREIGN KEY (player_id)
        REFERENCES players(id)
        ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS match_participant_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      participant_id INTEGER NOT NULL,
      member_name TEXT NOT NULL,
      member_order INTEGER DEFAULT 0,
      FOREIGN KEY (participant_id)
        REFERENCES match_participants(id)
        ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS match_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      match_id INTEGER NOT NULL,
      participant_id INTEGER NOT NULL,
      score INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (match_id)
        REFERENCES matches(id)
        ON DELETE CASCADE,
      FOREIGN KEY (participant_id)
        REFERENCES match_participants(id)
        ON DELETE CASCADE
    );
  `);

  // Migrasi: menambahkan external_id untuk identitas unik pertandingan
  const columns = await db.getAllAsync<{ name: string }>(
    "PRAGMA table_info(matches)"
  );

  if (!columns.some((column) => column.name === "external_id")) {
    await db.execAsync(
      "ALTER TABLE matches ADD COLUMN external_id TEXT"
    );
  }

  // Mencegah external_id duplikat
  await db.execAsync(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_matches_external_id
    ON matches(external_id);
  `);

  // Memeriksa tabel database
  const tables = await db.getAllAsync<{ name: string }>(
    `SELECT name
     FROM sqlite_master
     WHERE type = 'table'
     AND name NOT LIKE 'sqlite_%'
     ORDER BY name;`
  );

  console.log("PLAYMARK DATABASE TABLES:", tables);
  console.log("PLAYMARK SQLite berhasil diinisialisasi.");
}
