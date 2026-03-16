import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const studentId = searchParams.get('studentId');
  
  const db = await getDb();
  let prefs;
  
  if (studentId) {
    prefs = await db.all('SELECT * FROM Preference WHERE studentId = ? ORDER BY rank ASC', [studentId]);
  } else {
    prefs = await db.all(`
      SELECT p.*, s.name as studentName, c.title as courseTitle 
      FROM Preference p
      LEFT JOIN Student s ON p.studentId = s.id
      LEFT JOIN Course c ON p.courseId = c.id
      ORDER BY p.studentId ASC, p.rank ASC
    `);
  }
  
  return NextResponse.json(prefs);
}

export async function POST(request: Request) {
  const { studentId, preferences } = await request.json();
  const db = await getDb();
  
  // Clear previous preferences for this student
  await db.run('DELETE FROM Preference WHERE studentId = ?', [studentId]);
  
  for (const pref of preferences) {
    await db.run(
      'INSERT INTO Preference (id, studentId, courseId, rank) VALUES (?, ?, ?, ?)',
      [uuidv4(), studentId, pref.courseId, pref.rank]
    );
  }
  
  return NextResponse.json({ success: true });
}
