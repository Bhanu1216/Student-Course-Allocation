from dataclasses import dataclass, field
from typing import List, Dict, Set


@dataclass
class Course:
    id: str
    name: str
    capacity: int
    prerequisites: Set[str] = field(default_factory=set)
    department: str = ""
    timeslot: str = ""  # simple string representing time block


@dataclass
class Student:
    id: str
    name: str
    completed_courses: Set[str] = field(default_factory=set)
    department: str = ""


@dataclass
class Preference:
    student_id: str
    ranked_course_ids: List[str]  # ordered by preference

*** End Patch