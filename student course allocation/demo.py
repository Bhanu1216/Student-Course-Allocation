from allocation_system.store import InMemoryStore
from allocation_system.models import Course, Student, Preference
from allocation_system.engine import AllocationEngine


def seed_store(store: InMemoryStore):
    # Courses
    store.add_course(Course(id="C101", name="Algorithms", capacity=2, prerequisites={"MATH101"}, department="CS", timeslot="Mon9"))
    store.add_course(Course(id="C102", name="Data Structures", capacity=2, prerequisites=set(), department="CS", timeslot="Mon11"))
    store.add_course(Course(id="C201", name="AI", capacity=1, prerequisites={"C102"}, department="CS", timeslot="Tue9"))
    store.add_course(Course(id="E101", name="Economics I", capacity=3, prerequisites=set(), department="ECON", timeslot="Mon9"))

    # Students
    store.add_student(Student(id="S1", name="Alice", completed_courses={"MATH101", "C102"}, department="CS"))
    store.add_student(Student(id="S2", name="Bob", completed_courses={"MATH101"}, department="CS"))
    store.add_student(Student(id="S3", name="Carol", completed_courses=set(), department="ECON"))
    store.add_student(Student(id="S4", name="Dave", completed_courses={"C102"}, department="CS"))

    # Preferences (ranked lists)
    store.submit_preference(Preference(student_id="S1", ranked_course_ids=["C201", "C101", "C102"]))
    store.submit_preference(Preference(student_id="S2", ranked_course_ids=["C101", "C102"]))
    store.submit_preference(Preference(student_id="S3", ranked_course_ids=["E101", "C101"]))
    store.submit_preference(Preference(student_id="S4", ranked_course_ids=["C201", "C102"]))


def run_demo():
    store = InMemoryStore()
    seed_store(store)
    engine = AllocationEngine(store)
    result = engine.allocate()

    print("Assignments:")
    for course_id, students in result.assignments.items():
        course = store.get_course(course_id)
        print(f"  {course_id} ({course.name}): {students}")

    print("Unallocated students:")
    print(result.unallocated)


if __name__ == "__main__":
    run_demo()

*** End Patch