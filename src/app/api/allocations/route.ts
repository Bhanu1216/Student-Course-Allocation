import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  const db = await getDb();
  const allocations = await db.all(`
    SELECT a.*, c.title as courseTitle, s.name as studentName 
    FROM Allocation a
    LEFT JOIN Course c ON a.courseId = c.id
    LEFT JOIN Student s ON a.studentId = s.id
  `);
  return NextResponse.json(allocations);
}
