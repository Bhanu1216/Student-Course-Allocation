import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  const db = await getDb();
  const students = await db.all('SELECT * FROM Student');
  return NextResponse.json(students);
}

export async function POST(request: Request) {
  const data = await request.json();
  const db = await getDb();
  const id = data.id || uuidv4();
  await db.run(
    'INSERT OR IGNORE INTO Student (id, name, email, academicProfile, cgpa) VALUES (?, ?, ?, ?, ?)',
    [id, data.name, data.email, data.academicProfile || '', data.cgpa || 8.5]
  );
  return NextResponse.json({ id, ...data });
}
