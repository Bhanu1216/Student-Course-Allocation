from flask import Flask, render_template, request, redirect, url_for, flash
from allocation_system.store_clean import InMemoryStore
from allocation_system.models import Course, Student, Preference
from allocation_system.engine import AllocationEngine

app = Flask(__name__)
app.secret_key = "dev-secret"  # for flash messages; replace in production

# Use a module-level in-memory store for simplicity
store = InMemoryStore()
engine = AllocationEngine(store)

# Seed minimal data if store empty
def seed_if_empty():
    if store.list_courses():
        return
    store.add_course(Course(id="C101", name="Algorithms", capacity=2, prerequisites={"MATH101"}, department="CS", timeslot="Mon9"))
    store.add_course(Course(id="C102", name="Data Structures", capacity=2, prerequisites=set(), department="CS", timeslot="Mon11"))
    store.add_course(Course(id="C201", name="AI", capacity=1, prerequisites={"C102"}, department="CS", timeslot="Tue9"))
    store.add_course(Course(id="E101", name="Economics I", capacity=3, prerequisites=set(), department="ECON", timeslot="Mon9"))

    store.add_student(Student(id="S1", name="Alice", completed_courses={"MATH101", "C102"}, department="CS"))
    store.add_student(Student(id="S2", name="Bob", completed_courses={"MATH101"}, department="CS"))
    store.add_student(Student(id="S3", name="Carol", completed_courses=set(), department="ECON"))


@app.route("/")
def index():
    seed_if_empty()
    courses = store.list_courses()
    students = store.list_students()
    preferences = store.list_preferences()
    return render_template("index.html", courses=courses, students=students, preferences=preferences)


@app.route("/student/<student_id>", methods=["GET", "POST"])
def student_page(student_id):
    seed_if_empty()
    student = store.get_student(student_id)
    if not student:
        flash("Student not found", "error")
        return redirect(url_for("index"))
    courses = store.list_courses()
    if request.method == "POST":
        # Expect form fields pref1, pref2, ... up to some count
        ranked = []
        for i in range(1, 6):
            cid = request.form.get(f"pref{i}")
            if cid:
                ranked.append(cid)
        pref = Preference(student_id=student.id, ranked_course_ids=ranked)
        store.submit_preference(pref)
        flash("Preferences submitted", "success")
        return redirect(url_for("index"))
    existing = store.preferences.get(student.id)
    return render_template("student.html", student=student, courses=courses, existing=existing)


@app.route("/admin/allocate")
def admin_allocate():
    seed_if_empty()
    result = engine.allocate()
    # build display-friendly structure
    assignments = []
    for cid, sids in result.assignments.items():
        course = store.get_course(cid)
        assignments.append((course, [store.get_student(sid) for sid in sids]))
    unallocated = [store.get_student(sid) for sid in result.unallocated]
    return render_template("admin_allocate.html", assignments=assignments, unallocated=unallocated)


@app.route("/admin/reports")
def admin_reports():
    seed_if_empty()
    # Course enrollment report
    # Run allocation to get numbers
    result = engine.allocate()
    course_reports = []
    for c in store.list_courses():
        enrolled = len(result.assignments.get(c.id, []))
        course_reports.append({"course": c, "enrolled": enrolled, "capacity": c.capacity})
    # Popularity (simple count of times selected in preferences)
    pop_count = {c.id: 0 for c in store.list_courses()}
    for p in store.list_preferences():
        for cid in p.ranked_course_ids:
            if cid in pop_count:
                pop_count[cid] += 1
    popularity = sorted(((store.get_course(cid), cnt) for cid, cnt in pop_count.items()), key=lambda x: -x[1])
    return render_template("admin_reports.html", course_reports=course_reports, popularity=popularity)


if __name__ == "__main__":
    app.run(debug=True)
