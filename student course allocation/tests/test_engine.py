import pytest
from allocation_system.store import InMemoryStore
from allocation_system.models import Course, Student, Preference
from allocation_system.engine import AllocationEngine


def test_basic_allocation():
    store = InMemoryStore()
    store.add_course(Course(id="C1", name="One", capacity=1, prerequisites=set(), timeslot="T1"))
    store.add_course(Course(id="C2", name="Two", capacity=2, prerequisites=set(), timeslot="T2"))

    store.add_student(Student(id="A", name="A", completed_courses=set(), department=""))
    store.add_student(Student(id="B", name="B", completed_courses=set(), department=""))
    store.add_student(Student(id="C", name="C", completed_courses=set(), department=""))

    store.submit_preference(Preference(student_id="A", ranked_course_ids=["C1", "C2"]))
    store.submit_preference(Preference(student_id="B", ranked_course_ids=["C1", "C2"]))
    store.submit_preference(Preference(student_id="C", ranked_course_ids=["C1", "C2"]))

    engine = AllocationEngine(store)
    result = engine.allocate()

    # C1 has capacity 1 so only one student gets it; others get C2
    assert len(result.assignments["C1"]) == 1
    assert len(result.assignments.get("C2", [])) >= 1


def test_prerequisite_block():
    store = InMemoryStore()
    store.add_course(Course(id="ADV", name="Advanced", capacity=2, prerequisites={"PRE"}, timeslot="T1"))
    store.add_course(Course(id="PRE", name="Pre", capacity=2, prerequisites=set(), timeslot="T0"))

    store.add_student(Student(id="S1", name="S1", completed_courses={"PRE"}, department=""))
    store.add_student(Student(id="S2", name="S2", completed_courses=set(), department=""))

    store.submit_preference(Preference(student_id="S1", ranked_course_ids=["ADV"]))
    store.submit_preference(Preference(student_id="S2", ranked_course_ids=["ADV"]))

    engine = AllocationEngine(store)
    result = engine.allocate()

    # S1 should get ADV, S2 should remain unallocated
    assert "S1" in result.assignments.get("ADV", [])
    assert "S2" in result.unallocated

*** End Patch