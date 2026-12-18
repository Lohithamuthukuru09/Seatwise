from database import db


class Student(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    roll_number = db.Column("roll", db.String(50), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    department = db.Column(db.String(50), nullable=False)
    year = db.Column(db.String(50), nullable=True)
    email = db.Column(db.String(100), nullable=True)


class ExamHall(db.Model):
    id = db.Column(db.Integer, primary_key=True)

    hall_name = db.Column(db.String(100), nullable=False)

    building = db.Column(db.String(100), nullable=True)

    floor = db.Column(db.String(50), nullable=True)

    rows = db.Column(db.Integer, nullable=False)

    columns = db.Column(db.Integer, nullable=False)

    capacity = db.Column(db.Integer, nullable=False)


class Exam(db.Model):
    id = db.Column(db.Integer, primary_key=True)

    exam_name = db.Column(db.String(150), nullable=False)

    exam_date = db.Column(db.String(50), nullable=False)

    subject = db.Column(db.String(100), nullable=False)

    session = db.Column(db.String(50), nullable=True)

    duration = db.Column(db.String(50), nullable=True)


class SeatingAllocation(db.Model):
    id = db.Column(db.Integer, primary_key=True)

    student_id = db.Column(
        db.Integer,
        db.ForeignKey('student.id'),
        nullable=False
    )

    hall_id = db.Column(
        db.Integer,
        db.ForeignKey('exam_hall.id'),
        nullable=False
    )

    exam_id = db.Column(
        db.Integer,
        db.ForeignKey('exam.id'),
        nullable=False
    )

    seat_number = db.Column(db.String(20), nullable=False)
    row_number = db.Column(db.Integer, nullable=False)
    column_number = db.Column(db.Integer, nullable=False)