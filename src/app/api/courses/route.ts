import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  const db = await getDb();
  const courses = await db.all(`
    SELECT c.*, 
           (SELECT COUNT(*) FROM Allocation a WHERE a.courseId = c.id AND a.status = 'Allocated') as filledSeats 
    FROM Course c
  `);
  return NextResponse.json(courses);
}

export async function POST(request: Request) {
  const data = await request.json();
  const db = await getDb();
  const id = data.id || uuidv4();
  await db.run(
    'INSERT INTO Course (id, title, department, maxCapacity, prerequisites, scheduleTime) VALUES (?, ?, ?, ?, ?, ?)',
    [id, data.title, data.department, data.maxCapacity, data.prerequisites || '', data.scheduleTime || '']
  );
  return NextResponse.json({ id, ...data });
}
