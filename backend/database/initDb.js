const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '../health_wallet.db');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

function initDatabase() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('Error opening database:', err.message);
        reject(err);
        return;
      }
      console.log('Connected to SQLite database.');
    });

    // Create Users table
    db.serialize(() => {
      // Users table
      db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT NOT NULL,
        phone TEXT,
        role TEXT DEFAULT 'owner',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Reports table
      db.run(`CREATE TABLE IF NOT EXISTS reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        filename TEXT NOT NULL,
        original_filename TEXT NOT NULL,
        file_path TEXT NOT NULL,
        file_type TEXT NOT NULL,
        report_type TEXT NOT NULL,
        report_date DATE NOT NULL,
        vitals_data TEXT,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`);

      // Vitals table
      db.run(`CREATE TABLE IF NOT EXISTS vitals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        vital_type TEXT NOT NULL,
        value REAL NOT NULL,
        unit TEXT,
        recorded_at DATETIME NOT NULL,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`);

      // Shared Access table
      db.run(`CREATE TABLE IF NOT EXISTS shared_access (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        report_id INTEGER NOT NULL,
        owner_id INTEGER NOT NULL,
        shared_with_email TEXT NOT NULL,
        shared_with_name TEXT,
        permission TEXT DEFAULT 'read',
        shared_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        expires_at DATETIME,
        FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
        FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
      )`);

      // Create indexes for better performance
      db.run(`CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports(user_id)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_reports_date ON reports(report_date)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_reports_type ON reports(report_type)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_vitals_user_id ON vitals(user_id)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_vitals_recorded_at ON vitals(recorded_at)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_shared_access_report_id ON shared_access(report_id)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_shared_access_email ON shared_access(shared_with_email)`);

      console.log('Database tables created successfully.');
      resolve(db);
    });
  });
}

function getDatabase() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(db);
    });
  });
}

module.exports = { initDatabase, getDatabase, DB_PATH };

