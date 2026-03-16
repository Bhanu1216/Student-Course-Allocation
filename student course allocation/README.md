# Automated Course Allocation Prototype

This is a small Python prototype demonstrating an automated course allocation engine based on student preferences, seat capacities, prerequisites, department eligibility, and simple timetable conflict checks.

Structure:
- `allocation_system/models.py` - dataclasses for Course, Student, Preference
- `allocation_system/store.py` - in-memory store for entities
- `allocation_system/engine.py` - allocation engine with a round-robin fair allocation
- `demo.py` - small demo runner showing usage
- `tests/test_engine.py` - unit tests

Requirements: Python 3.8+

To run demo and tests:

python -m demo

or run tests with pytest (install pytest first):

pip install pytest
pytest -q

Docker (optional)
If you cannot or prefer not to install Python locally, you can run the app inside Docker:

docker build -t course-allocation .
docker run -p 5000:5000 course-allocation

Or using docker-compose:

docker-compose up --build

*** End Patch