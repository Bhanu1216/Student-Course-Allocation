import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

async function seed() {
  const dbPath = path.join(process.cwd(), 'database.sqlite');
  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  console.log('Initializing Tables...');
  await db.exec(`
    CREATE TABLE IF NOT EXISTS Student (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, academicProfile TEXT NOT NULL, cgpa REAL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS Course (id TEXT PRIMARY KEY, title TEXT NOT NULL, department TEXT NOT NULL, maxCapacity INTEGER NOT NULL, prerequisites TEXT NOT NULL, scheduleTime TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS Preference (id TEXT PRIMARY KEY, studentId TEXT NOT NULL, courseId TEXT NOT NULL, rank INTEGER NOT NULL, FOREIGN KEY (studentId) REFERENCES Student(id), FOREIGN KEY (courseId) REFERENCES Course(id));
    CREATE TABLE IF NOT EXISTS Allocation (id TEXT PRIMARY KEY, studentId TEXT NOT NULL, courseId TEXT NOT NULL, status TEXT NOT NULL, FOREIGN KEY (studentId) REFERENCES Student(id), FOREIGN KEY (courseId) REFERENCES Course(id));
    CREATE TABLE IF NOT EXISTS Admin (id TEXT PRIMARY KEY, name TEXT NOT NULL, role TEXT NOT NULL);
  `);

  console.log('Clearing old data...');
  await db.exec('DELETE FROM Preference');
  await db.exec('DELETE FROM Allocation');
  await db.exec('DELETE FROM Student');
  await db.exec('DELETE FROM Course');

  console.log('Inserting Courses...');
  const cs101 = uuidv4();
  const cs102 = uuidv4();
  const cs201 = uuidv4();

  await db.run('INSERT INTO Course (id, title, department, maxCapacity, prerequisites, scheduleTime) VALUES (?, ?, ?, ?, ?, ?)',
    [cs101, 'Intro to CS', 'Computer Science', 1368, '', 'MON-10']
  );
  await db.run('INSERT INTO Course (id, title, department, maxCapacity, prerequisites, scheduleTime) VALUES (?, ?, ?, ?, ?, ?)',
    [cs102, 'Data Structures', 'Computer Science', 1368, 'Intro to CS', 'WED-10']
  );
  await db.run('INSERT INTO Course (id, title, department, maxCapacity, prerequisites, scheduleTime) VALUES (?, ?, ?, ?, ?, ?)',
    [cs201, 'Algorithms', 'Computer Science', 1368, 'Data Structures', 'FRI-10']
  );

  console.log('Inserting Students from dataset.csv...');
  const fs = await import('fs');
  const csvPath = path.join(process.cwd(), 'scripts', 'dataset.csv');
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const lines = csvContent.split('\n').filter(line => line.trim() !== '');
  
  // The first three lines are headers for this specific CSV, so we skip them
  let insertedStudents = 0;
  for (const line of lines.slice(3)) {
    const parts = line.split(',');
    if (parts.length >= 5) {
      const id = parts[1].trim().toLowerCase();
      const name = parts[2].trim();
      const section = parts[3].trim();
      const email = parts[4].trim();
      
      if (id && name && email) {
        const randomCgpa = (Math.random() * (10.0 - 5.0) + 5.0).toFixed(2);
        await db.run('INSERT OR IGNORE INTO Student (id, name, email, academicProfile, cgpa) VALUES (?, ?, ?, ?, ?)',
          [id, name, email, `Section ${section}`, parseFloat(randomCgpa)]
        );
        insertedStudents++;
      }
    }
  }
  console.log(`Successfully imported ${insertedStudents} real students!`);

  console.log('Seeding complete! You can now log into the Student Portal using these realistic IDs.');
}

seed().catch(console.error);
