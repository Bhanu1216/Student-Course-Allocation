import { getDb } from './db';
import { v4 as uuidv4 } from 'uuid';

export async function runAllocationEngine() {
  const db = await getDb();

  // 1. Fetch data
  const students = await db.all('SELECT * FROM Student ORDER BY cgpa DESC');
  const courses = await db.all('SELECT * FROM Course');
  const preferences = await db.all('SELECT * FROM Preference ORDER BY studentId, rank ASC');

  // Course capacity tracking
  const courseCapacity: Record<string, number> = {};
  const courseSectionCounts: Record<string, number[]> = {};
  const coursePrereqs: Record<string, string[]> = {};

  courses.forEach(c => {
    // Override maxCapacity to 1368 mathematically (19 sections * 72 students max each)
    courseCapacity[c.id] = 1368;
    courseSectionCounts[c.id] = Array.from({ length: 19 }, () => 0);
    coursePrereqs[c.id] = c.prerequisites ? c.prerequisites.split(',').map((s: string) => s.trim()) : [];
  });

  // Student profile tracking
  const studentProfiles: Record<string, string[]> = {};
  students.forEach(s => {
    studentProfiles[s.id] = s.academicProfile ? s.academicProfile.split(',').map((p: string) => p.trim()) : [];
  });

  // Allocation Results to save later
  const allocationsToInsert = [];

  // Group preferences by student
  const studentPreferences: Record<string, any[]> = {};
  preferences.forEach(p => {
    if (!studentPreferences[p.studentId]) {
      studentPreferences[p.studentId] = [];
    }
    studentPreferences[p.studentId].push(p);
  });

  // Run allocation iteratively for each student
  for (const student of students) {
    const prefs = studentPreferences[student.id] || [];
    let allocated = false;
    let failureReason = "No preferences met requirements.";

    for (const pref of prefs) {
      const courseId = pref.courseId;

      // Validation Phase: Check Prerequisites
      const requiredPrereqs = coursePrereqs[courseId];
      const completedSubjects = studentProfiles[student.id];
      const hasPrereqs = requiredPrereqs.every(req => req === "" || completedSubjects.includes(req));

      if (!hasPrereqs) {
        failureReason = `Missing Prerequisite(s): Requires [${requiredPrereqs.join(', ')}]. You are not eligible for this course.`;
        continue; // Skip preference due to missing prerequisites
      }

      // Check Seat Availability
      if (courseCapacity[courseId] > 0) {
        // Allocate!
        courseCapacity[courseId]--;

        // Sequentially assign section based on capacity limits (72 per section)
        // Since students are processed by CGPA DESC, top CGPAs get Section 1 automatically!
        let assignedSection = 1;
        for (let i = 0; i < 19; i++) {
          if (courseSectionCounts[courseId][i] < 72) {
            assignedSection = i + 1;
            courseSectionCounts[courseId][i]++;
            break;
          }
        }

        allocationsToInsert.push({
          id: uuidv4(),
          studentId: student.id,
          courseId: courseId,
          status: 'Allocated',
          reason: `Assigned based on CGPA and preference rank. New Section: ${assignedSection}`
        });
        allocated = true;
        break;
      } else {
        failureReason = `Seat Capacity Full (0 slots available). Your CGPA (${student.cgpa?.toFixed(2) || 'N/A'}) was insufficient to secure a seat against higher-ranking students.`;
      }
    }

    if (!allocated && prefs.length > 0) {
      if (failureReason.includes('Missing Prerequisite')) {
        allocationsToInsert.push({
          id: uuidv4(),
          studentId: student.id,
          courseId: prefs[0].courseId,
          status: 'Failed',
          reason: failureReason
        });
      } else {
        // No rejections policy for capacity limits: auto-assign to the course with the highest remaining capacity!
        const bestCourseId = Object.keys(courseCapacity).reduce((a, b) => courseCapacity[a] > courseCapacity[b] ? a : b);

        if (courseCapacity[bestCourseId] > 0) {
          courseCapacity[bestCourseId]--;

          let assignedSection = 1;
          for (let i = 0; i < 19; i++) {
            if (courseSectionCounts[bestCourseId][i] < 72) {
              assignedSection = i + 1;
              courseSectionCounts[bestCourseId][i]++;
              break;
            }
          }
          allocationsToInsert.push({
            id: uuidv4(),
            studentId: student.id,
            courseId: bestCourseId,
            status: 'Allocated',
            reason: `Preferences were full due to CGPA cutoff. Automatically secured alternate seat. New Section: ${assignedSection}`
          });
        } else {
          // Absolute fallback if everything in the university is full (shouldn't happen with proper seating)
          allocationsToInsert.push({
            id: uuidv4(),
            studentId: student.id,
            courseId: prefs[0].courseId,
            status: 'Failed',
            reason: "University absolute capacity reached."
          });
        }
      }
    }
  }

  // Ensure reason column exists (for backward compatibility if run after initial setup)
  try {
    await db.exec('ALTER TABLE Allocation ADD COLUMN reason TEXT');
  } catch (e) { /* Column likely already exists */ }

  // Clear previous allocations and save new ones
  await db.exec('DELETE FROM Allocation;');

  for (const alloc of allocationsToInsert) {
    await db.run(
      'INSERT INTO Allocation (id, studentId, courseId, status, reason) VALUES (?, ?, ?, ?, ?)',
      [alloc.id, alloc.studentId, alloc.courseId, alloc.status, alloc.reason]
    );
  }

  return { insertedCount: allocationsToInsert.length };
}
