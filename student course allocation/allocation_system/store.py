from typing import Dict, List
from .models import Course, Student, Preference


class InMemoryStore:
    def __init__(self):
        self.courses: Dict[str, Course] = {}
        self.students: Dict[str, Student] = {}
        self.preferences: Dict[str, Preference] = {}

    def add_course(self, course: Course):
        self.courses[course.id] = course

    def add_student(self, student: Student):
        self.students[student.id] = student

    def submit_preference(self, pref: Preference):
        # Overwrite allowed until deadline (not modeled here)
        self.preferences[pref.student_id] = pref

    def get_course(self, course_id: str) -> Course:
        return self.courses.get(course_id)

    def get_student(self, student_id: str) -> Student:
        return self.students.get(student_id)

    def list_courses(self):
        return list(self.courses.values())

    def list_students(self):
        return list(self.students.values())

    def list_preferences(self):
        return list(self.preferences.values())

from typing import Dict, List
from .models import Course, Student, Preference


class InMemoryStore:
    def __init__(self):
        self.courses: Dict[str, Course] = {}
        self.students: Dict[str, Student] = {}
        self.preferences: Dict[str, Preference] = {}

    def add_course(self, course: Course):
        self.courses[course.id] = course

    def add_student(self, student: Student):
        self.students[student.id] = student

    def submit_preference(self, pref: Preference):
        # Overwrite allowed until deadline (not modeled here)
        self.preferences[pref.student_id] = pref

    def get_course(self, course_id: str) -> Course:
        return self.courses.get(course_id)

    def get_student(self, student_id: str) -> Student:
        return self.students.get(student_id)

    def list_courses(self):
        return list(self.courses.values())

    def list_students(self):
        return list(self.students.values())

    def list_preferences(self):
        return list(self.preferences.values())

*** End Patch