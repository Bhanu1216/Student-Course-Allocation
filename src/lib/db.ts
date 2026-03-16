import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';

let db: Database<sqlite3.Database, sqlite3.Statement> | null = null;

export async function getDb() {
  if (db) return db;

  const dbPath = path.join(process.cwd(), 'database.sqlite');
  
  db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  // Enable foreign keys
  await db.exec('PRAGMA foreign_keys = ON;');

  // Initialize tables
  await db.exec(`
    CREATE TABLE IF NOT EXISTS Student (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      academicProfile TEXT NOT NULL,
      cgpa REAL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS Course (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      department TEXT NOT NULL,
      maxCapacity INTEGER NOT NULL,
      prerequisites TEXT NOT NULL,
      scheduleTime TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS Preference (
      id TEXT PRIMARY KEY,
      studentId TEXT NOT NULL,
      courseId TEXT NOT NULL,
      rank INTEGER NOT NULL,
      FOREIGN KEY (studentId) REFERENCES Student(id),
      FOREIGN KEY (courseId) REFERENCES Course(id)
    );

    CREATE TABLE IF NOT EXISTS Allocation (
      id TEXT PRIMARY KEY,
      studentId TEXT NOT NULL,
      courseId TEXT NOT NULL,
      status TEXT NOT NULL,
      FOREIGN KEY (studentId) REFERENCES Student(id),
      FOREIGN KEY (courseId) REFERENCES Course(id)
    );

    CREATE TABLE IF NOT EXISTS Admin (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL
    );
  `);

  return db;
}

// Simple auto-migration for existing databases
getDb().then(db => {
  db.exec('ALTER TABLE Student ADD COLUMN cgpa REAL DEFAULT 0').catch(() => {});
}).catch(() => {});
