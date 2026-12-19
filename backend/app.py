from flask import Flask, jsonify, request
import os
import random
from flask_cors import CORS

from database import db
from models import Student, ExamHall, Exam, SeatingAllocation

app = Flask(
    __name__,
    instance_path="/tmp/instance"
)
# ==============================
# DATABASE CONFIGURATION
# ==============================

DATABASE_URL = os.environ.get(
    "DATABASE_URL",
    "sqlite:///seatwise.db"
)

if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace(
        "postgres://",
        "postgresql://",
        1
    )

app.config["SQLALCHEMY_DATABASE_URI"] = DATABASE_URL
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {
    "pool_pre_ping": True
}

CORS(app)

db.init_app(app)


# ==============================
# HOME ROUTE
# ==============================

@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to SeatWise Backend",
        "status": "Running"
    })


# ==============================
# HEALTH CHECK
# ==============================

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "success",
        "message": "SeatWise API is working"
    })


# ==============================
# STUDENT MANAGEMENT APIs
# ==============================

@app.route("/api/students", methods=["GET"])
def get_students():

    students = Student.query.all()

    return jsonify([
        {
            "id": student.id,
            "name": student.name,
            "roll_number": student.roll_number,
            "department": student.department,
            "year": student.year,
            "email": student.email
        }
        for student in students
    ])


@app.route("/api/students", methods=["POST"])
def add_student():

    data = request.get_json()

    if not data:
        return jsonify({"error": "Student data is required"}), 400

    required_fields = ["name", "roll_number", "department", "year"]

    for field in required_fields:
        if not data.get(field):
            return jsonify({"error": f"{field} is required"}), 400

    existing_student = Student.query.filter_by(
        roll_number=data["roll_number"]
    ).first()

    if existing_student:
        return jsonify({"error": "Roll number already exists"}), 409

    student = Student(
        name=data["name"],
        roll_number=data["roll_number"],
        department=data["department"],
        year=data["year"],
        email=data.get("email")
    )

    db.session.add(student)
    db.session.commit()

    return jsonify({
        "message": "Student added successfully",
        "id": student.id
    }), 201


@app.route("/api/students/<int:id>", methods=["PUT"])
def update_student(id):

    student = db.session.get(Student, id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    data = request.get_json() or {}

    fields = ["name", "roll_number", "department", "year", "email"]

    for field in fields:
        if field in data:
            if field != "email" and not data[field]:
                return jsonify({
                    "error": f"{field} cannot be empty"
                }), 400

            setattr(student, field, data[field])

    duplicate = Student.query.filter(
        Student.roll_number == student.roll_number,
        Student.id != student.id
    ).first()

    if duplicate:
        return jsonify({"error": "Roll number already exists"}), 409

    db.session.commit()

    return jsonify({"message": "Student updated successfully"})


@app.route("/api/students/<int:id>", methods=["DELETE"])
def delete_student(id):

    student = db.session.get(Student, id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    allocation = SeatingAllocation.query.filter_by(
        student_id=id
    ).first()

    if allocation:
        return jsonify({
            "error": "Cannot delete student because seating is already allocated"
        }), 409

    db.session.delete(student)
    db.session.commit()

    return jsonify({"message": "Student deleted successfully"})


# ==============================
# EXAM HALL MANAGEMENT APIs
# ==============================

@app.route("/api/halls", methods=["GET"])
def get_halls():

    halls = ExamHall.query.all()

    return jsonify([
        {
            "id": hall.id,
            "hall_name": hall.hall_name,
            "building": hall.building,
            "floor": hall.floor,
            "rows": hall.rows,
            "columns": hall.columns,
            "capacity": hall.capacity
        }
        for hall in halls
    ])


@app.route("/api/halls", methods=["POST"])
def add_hall():

    data = request.get_json()

    if not data:
        return jsonify({"error": "Hall data is required"}), 400

    required_fields = ["hall_name", "rows", "columns"]

    for field in required_fields:
        if data.get(field) is None or data.get(field) == "":
            return jsonify({"error": f"{field} is required"}), 400

    try:
        rows = int(data["rows"])
        columns = int(data["columns"])
    except (ValueError, TypeError):
        return jsonify({
            "error": "Rows and columns must be valid numbers"
        }), 400

    if rows <= 0 or columns <= 0:
        return jsonify({
            "error": "Rows and columns must be greater than zero"
        }), 400

    hall = ExamHall(
        hall_name=data["hall_name"].strip(),
        building=data.get("building"),
        floor=data.get("floor"),
        rows=rows,
        columns=columns,
        capacity=rows * columns
    )

    db.session.add(hall)
    db.session.commit()

    return jsonify({
        "message": "Exam hall added successfully",
        "id": hall.id,
        "capacity": hall.capacity
    }), 201


@app.route("/api/halls/<int:id>", methods=["PUT"])
def update_hall(id):

    hall = db.session.get(ExamHall, id)

    if not hall:
        return jsonify({"error": "Exam hall not found"}), 404

    data = request.get_json() or {}

    hall_name = data.get("hall_name", hall.hall_name)

    if not isinstance(hall_name, str) or not hall_name.strip():
        return jsonify({"error": "Hall name cannot be empty"}), 400

    try:
        rows = int(data.get("rows", hall.rows))
        columns = int(data.get("columns", hall.columns))
    except (ValueError, TypeError):
        return jsonify({
            "error": "Rows and columns must be valid numbers"
        }), 400

    if rows <= 0 or columns <= 0:
        return jsonify({
            "error": "Rows and columns must be greater than zero"
        }), 400

    hall.hall_name = hall_name.strip()
    hall.building = data.get("building", hall.building)
    hall.floor = data.get("floor", hall.floor)
    hall.rows = rows
    hall.columns = columns
    hall.capacity = rows * columns

    db.session.commit()

    return jsonify({
        "message": "Exam hall updated successfully",
        "capacity": hall.capacity
    })


@app.route("/api/halls/<int:id>", methods=["DELETE"])
def delete_hall(id):

    hall = db.session.get(ExamHall, id)

    if not hall:
        return jsonify({"error": "Exam hall not found"}), 404

    allocation = SeatingAllocation.query.filter_by(
        hall_id=id
    ).first()

    if allocation:
        return jsonify({
            "error": "Cannot delete hall because seats are already allocated"
        }), 409

    db.session.delete(hall)
    db.session.commit()

    return jsonify({"message": "Exam hall deleted successfully"})


# ==============================
# EXAM MANAGEMENT APIs
# ==============================

# GET ALL EXAMS

@app.route("/api/exams", methods=["GET"])
def get_exams():

    exams = Exam.query.order_by(Exam.id.desc()).all()

    return jsonify([
        {
            "id": exam.id,
            "exam_name": exam.exam_name,
            "exam_date": exam.exam_date,
            "subject": exam.subject,
            "session": exam.session,
            "duration": exam.duration
        }
        for exam in exams
    ])


# ADD NEW EXAM

@app.route("/api/exams", methods=["POST"])
def add_exam():

    data = request.get_json()

    if not data:
        return jsonify({"error": "Exam data is required"}), 400

    required_fields = [
        "exam_name",
        "exam_date",
        "subject"
    ]

    for field in required_fields:
        if not isinstance(data.get(field), str) or not data[field].strip():
            return jsonify({
                "error": f"{field} is required"
            }), 400

    exam = Exam(
        exam_name=data["exam_name"].strip(),
        exam_date=data["exam_date"].strip(),
        subject=data["subject"].strip(),
        session=data.get("session"),
        duration=data.get("duration")
    )

    db.session.add(exam)
    db.session.commit()

    return jsonify({
        "message": "Exam added successfully",
        "id": exam.id
    }), 201


# UPDATE EXAM

@app.route("/api/exams/<int:id>", methods=["PUT"])
def update_exam(id):

    exam = db.session.get(Exam, id)

    if not exam:
        return jsonify({"error": "Exam not found"}), 404

    data = request.get_json() or {}

    fields = [
        "exam_name",
        "exam_date",
        "subject",
        "session",
        "duration"
    ]

    for field in fields:
        if field in data:

            value = data[field]

            if field in ["exam_name", "exam_date", "subject"]:
                if not isinstance(value, str) or not value.strip():
                    return jsonify({
                        "error": f"{field} cannot be empty"
                    }), 400

                value = value.strip()

            setattr(exam, field, value)

    db.session.commit()

    return jsonify({
        "message": "Exam updated successfully"
    })


# DELETE EXAM

@app.route("/api/exams/<int:id>", methods=["DELETE"])
def delete_exam(id):

    exam = db.session.get(Exam, id)

    if not exam:
        return jsonify({"error": "Exam not found"}), 404

    allocation = SeatingAllocation.query.filter_by(
        exam_id=id
    ).first()

    if allocation:
        return jsonify({
            "error": "Cannot delete exam because seating allocations already exist"
        }), 409

    db.session.delete(exam)
    db.session.commit()

    return jsonify({
        "message": "Exam deleted successfully"
    })


# ==============================
# SMART SEATING ALLOCATION APIs
# ==============================

@app.route("/api/allocations", methods=["GET"])
def get_allocations():

    exam_id = request.args.get("exam_id")

    query = SeatingAllocation.query

    if exam_id:
        query = query.filter_by(exam_id=exam_id)

    allocations = query.all()

    result = []

    for allocation in allocations:

        student = db.session.get(Student, allocation.student_id)
        hall = db.session.get(ExamHall, allocation.hall_id)
        exam = db.session.get(Exam, allocation.exam_id)

        if not student or not hall or not exam:
            continue

        result.append({
            "id": allocation.id,
            "examId": exam.id,
            "examName": exam.exam_name,
            "subject": exam.subject,
            "examDate": exam.exam_date,
            "session": exam.session,
            "studentId": student.id,
            "roll": student.roll_number,
            "studentName": student.name,
            "department": student.department,
            "hallId": hall.id,
            "hallNo": hall.hall_name,
            "seatNumber": allocation.seat_number,
            "rowNumber": allocation.row_number,
            "columnNumber": allocation.column_number
        })

    return jsonify(result)


# GENERATE RANDOM SEATING ALLOCATION

@app.route("/api/allocations", methods=["POST"])
def generate_allocations():

    data = request.get_json() or {}

    exam_id = data.get("exam_id")
    hall_ids = data.get("hall_ids")

    if not exam_id:
        return jsonify({
            "error": "Please select an examination"
        }), 400

    if not isinstance(hall_ids, list) or not hall_ids:
        return jsonify({
            "error": "Please select at least one hall"
        }), 400

    exam = db.session.get(Exam, exam_id)

    if not exam:
        return jsonify({"error": "Examination not found"}), 404

    existing = SeatingAllocation.query.filter_by(
        exam_id=exam_id
    ).first()

    if existing:
        return jsonify({
            "error": "Allocations already exist for this examination"
        }), 409

    try:
        hall_ids = list(dict.fromkeys(
            int(hall_id) for hall_id in hall_ids
        ))
    except (ValueError, TypeError):
        return jsonify({
            "error": "Invalid examination hall selection"
        }), 400

    selected_halls = []

    for hall_id in hall_ids:

        hall = db.session.get(ExamHall, hall_id)

        if not hall:
            return jsonify({
                "error": f"Hall {hall_id} not found"
            }), 404

        selected_halls.append(hall)

    students = Student.query.all()

    if not students:
        return jsonify({
            "error": "No registered students available"
        }), 400

    total_capacity = sum(
        hall.rows * hall.columns
        for hall in selected_halls
    )

    if total_capacity < len(students):
        return jsonify({
            "error": "Insufficient hall capacity",
            "students": len(students),
            "available_seats": total_capacity
        }), 400

    random.shuffle(students)

    shuffled_students = []
    remaining = students.copy()
    previous_department = None
    previous_roll = None

    while remaining:

        candidates = [
            student for student in remaining
            if student.department != previous_department
            and student.roll_number != previous_roll
        ]

        if not candidates:
            candidates = remaining

        selected = random.choice(candidates)

        shuffled_students.append(selected)
        remaining.remove(selected)

        previous_department = selected.department
        previous_roll = selected.roll_number

    allocations_to_save = []
    student_index = 0

    random.shuffle(selected_halls)

    for hall in selected_halls:

        capacity = hall.rows * hall.columns

        positions = list(range(1, capacity + 1))

        random.shuffle(positions)

        for position in positions:

            if student_index >= len(shuffled_students):
                break

            student = shuffled_students[student_index]

            row_number = ((position - 1) // hall.columns) + 1
            column_number = ((position - 1) % hall.columns) + 1

            allocation = SeatingAllocation(
                student_id=student.id,
                hall_id=hall.id,
                exam_id=exam.id,
                seat_number=f"S{position:02d}",
                row_number=row_number,
                column_number=column_number
            )

            allocations_to_save.append(allocation)

            student_index += 1

    try:

        db.session.add_all(allocations_to_save)
        db.session.commit()

    except Exception:

        db.session.rollback()

        return jsonify({
            "error": "Failed to save seating allocations"
        }), 500

    return jsonify({
        "message": "Random seating allocation generated successfully",
        "exam_id": exam.id,
        "total_students": len(students),
        "total_allocated": len(allocations_to_save),
        "total_halls": len(selected_halls)
    }), 201


# DELETE ALL ALLOCATIONS FOR AN EXAM

@app.route("/api/allocations/<int:exam_id>", methods=["DELETE"])
def delete_allocations(exam_id):

    exam = db.session.get(Exam, exam_id)

    if not exam:
        return jsonify({"error": "Examination not found"}), 404

    allocations = SeatingAllocation.query.filter_by(
        exam_id=exam_id
    ).all()

    if not allocations:
        return jsonify({"error": "No allocations found"}), 404

    for allocation in allocations:
        db.session.delete(allocation)

    db.session.commit()

    return jsonify({
        "message": "Allocations deleted successfully",
        "deleted_count": len(allocations)
    })


# ==============================
# DATABASE INITIALIZATION
# ==============================

with app.app_context():

    db.create_all()

    print("Database tables created successfully!")


# ==============================
# RUN APPLICATION
# ==============================

if __name__ == "__main__":

    app.run(
        debug=True,
        port=5000
    )