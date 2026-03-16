from typing import Dict, List, Tuple, Set
from collections import defaultdict
from .models import Course, Student, Preference
from .store_clean import InMemoryStore


class AllocationResult:
    def __init__(self):
        self.assignments: Dict[str, List[str]] = defaultdict(list)  # course_id -> list of student_ids
        self.unallocated: Set[str] = set()


class AllocationEngine:
    def __init__(self, store: InMemoryStore):
        self.store = store

    def _eligible(self, student: Student, course: Course) -> Tuple[bool, str]:
        # Check prerequisites
        missing = course.prerequisites - student.completed_courses
        if missing:
            return False, f"missing prerequisites: {sorted(list(missing))}"
        # Check department eligibility (simple equality check; could be extended)
        # If course.department is empty, open to all
        if course.department and student.department != course.department:
            return False, "department mismatch"
        return True, ""

    def _no_time_conflict(self, assigned_course_ids: List[str], course: Course) -> bool:
        # Simple timeslot conflict by exact match
        for cid in assigned_course_ids:
            other = self.store.get_course(cid)
            if other and other.timeslot and course.timeslot and other.timeslot == course.timeslot:
                return False
        return True

    def allocate(self) -> AllocationResult:
        result = AllocationResult()

        # Track remaining seats
        seats_left: Dict[str, int] = {c.id: c.capacity for c in self.store.list_courses()}

        # We'll implement a fair round-robin across preference ranks to balance allocation
        # Build list of preferences and max length
        prefs = list(self.store.list_preferences())
        if not prefs:
            return result

        max_rank = max((len(p.ranked_course_ids) for p in prefs), default=0)

        # Track student's assigned courses (allow multiple courses per student if no conflicts)
        student_assignments: Dict[str, List[str]] = defaultdict(list)

        # Students who didn't get any allocation will be marked later

        # Round-robin by rank: for rank 0..max_rank-1 iterate students and try to place them
        for rank in range(max_rank):
            # Shuffle or keep order? Keep deterministic order by student id for transparency
            for pref in sorted(prefs, key=lambda p: p.student_id):
                student = self.store.get_student(pref.student_id)
                if not student:
                    continue
                # If student already has a course at this rank? We allow multiple allocations; assume students can take multiple courses
                if rank >= len(pref.ranked_course_ids):
                    continue
                course_id = pref.ranked_course_ids[rank]
                course = self.store.get_course(course_id)
                if not course:
                    continue

                # Check eligibility
                ok, reason = self._eligible(student, course)
                if not ok:
                    continue

                # Check seat
                if seats_left.get(course_id, 0) <= 0:
                    continue

                # Check time conflict with student's current assignments
                if not self._no_time_conflict(student_assignments[student.id], course):
                    continue

                # Assign student to course
                result.assignments[course_id].append(student.id)
                student_assignments[student.id].append(course_id)
                seats_left[course_id] -= 1

        # Collect unallocated students (those with no assignments)
        for student in self.store.list_students():
            if not student_assignments.get(student.id):
                result.unallocated.add(student.id)

        return result

*** End Patch