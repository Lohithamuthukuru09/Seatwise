import { useState } from "react";

import {
  Armchair,
  Users,
  Building2,
  Search,
  Printer,
  CheckCircle,
  AlertCircle,
  Shuffle
} from "lucide-react";

import { useData } from "../context/DataContext";

// Random shuffle function (Fisher-Yates Algorithm)
const shuffleArray = (array) => {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i]
    ];
  }

  return shuffled;
};

// Try to avoid consecutive roll numbers
const smartShuffle = (students) => {

  const shuffled = shuffleArray(students);

  // Sort only for detecting nearby consecutive roll numbers
  const sorted = [...shuffled].sort((a, b) =>
    String(a.roll).localeCompare(
      String(b.roll),
      undefined,
      { numeric: true }
    )
  );

  // Divide students into two groups
  const firstHalf = sorted.filter((_, index) => index % 2 === 0);
  const secondHalf = sorted.filter((_, index) => index % 2 !== 0);

  // Shuffle both groups
  const group1 = shuffleArray(firstHalf);
  const group2 = shuffleArray(secondHalf);

  const result = [];

  while (group1.length || group2.length) {

    if (group1.length) {
      result.push(group1.pop());
    }

    if (group2.length) {
      result.push(group2.pop());
    }

  }

  return result.length === students.length
    ? result
    : shuffled;
};

function Allocations() {

  const {
    students,
    halls,
    exams,
    allocations,
    setAllocations
  } = useData();

  const [selectedExam, setSelectedExam] = useState("");
  const [selectedHalls, setSelectedHalls] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const examAllocations = allocations.filter(
    a => String(a.examId) === String(selectedExam)
  );

  const totalCapacity = halls
    .filter(h => selectedHalls.includes(String(h.id)))
    .reduce(
      (sum, hall) => sum + Number(hall.capacity),
      0
    );

  // Hall selection
  const handleHallSelection = (id) => {

    setSelectedHalls(previous =>
      previous.includes(id)
        ? previous.filter(h => h !== id)
        : [...previous, id]
    );

    setMessage("");
  };

  // SMART RANDOM ALLOCATION
  const handleAllocation = () => {

    if (!selectedExam) {
      setMessage("Please select an examination.");
      return;
    }

    if (selectedHalls.length === 0) {
      setMessage("Please select at least one examination hall.");
      return;
    }

    const exam = exams.find(
      e => String(e.id) === String(selectedExam)
    );

    if (!exam) {
      setMessage("Selected examination not found.");
      return;
    }

    if (examAllocations.length > 0) {
      setMessage(
        "Students are already allocated. Delete existing allocations before generating again."
      );
      return;
    }

    if (students.length === 0) {
      setMessage("No students available.");
      return;
    }

    const availableHalls = shuffleArray(
      halls.filter(h =>
        selectedHalls.includes(String(h.id))
      )
    );

    const selectedCapacity = availableHalls.reduce(
      (sum, hall) => sum + Number(hall.capacity),
      0
    );

    if (selectedCapacity < students.length) {
      setMessage(
        `Insufficient capacity! Students: ${students.length}, Available seats: ${selectedCapacity}`
      );
      return;
    }

    // Randomize student order
    const shuffledStudents = smartShuffle(students);

    const newAllocations = [];

    let studentIndex = 0;

    // Randomly distribute students among halls
    availableHalls.forEach(hall => {

      const capacity = Number(hall.capacity);

      // Random seat order
      const seatNumbers = shuffleArray(
        Array.from(
          { length: capacity },
          (_, index) => index + 1
        )
      );

      for (
        let i = 0;
        i < capacity && studentIndex < shuffledStudents.length;
        i++
      ) {

        const student = shuffledStudents[studentIndex];

        newAllocations.push({

          id: `${selectedExam}-${student.id}`,

          examId: exam.id,
          examName: exam.examName,
          subject: exam.subject,

          studentId: student.id,
          roll: student.roll,
          studentName: student.name,
          department: student.department,

          hallId: hall.id,
          hallNo: hall.hallNo,

          seatNumber: `S${String(seatNumbers[i]).padStart(2, "0")}`,

          examDate: exam.examDate,
          session: exam.session

        });

        studentIndex++;

      }

    });

    setAllocations(previous => [
      ...previous,
      ...newAllocations
    ]);

    setMessage(
      `Success! ${newAllocations.length} students randomly allocated across ${availableHalls.length} halls.`
    );

  };

  // DELETE ALLOCATION
  const handleDeleteAllocation = () => {

    if (
      window.confirm(
        "Are you sure you want to delete all allocations for this examination?"
      )
    ) {

      setAllocations(previous =>
        previous.filter(
          a => String(a.examId) !== String(selectedExam)
        )
      );

      setMessage("Existing allocations deleted successfully.");

    }

  };

  // SEARCH
  const filteredAllocations = examAllocations.filter(a =>
    `${a.roll} ${a.studentName} ${a.hallNo}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const hallWiseAllocations = halls
  .filter(hall =>
    examAllocations.some(
      a => String(a.hallId) === String(hall.id)
    )
  )
  .map(hall => {

    const hallStudents = examAllocations.filter(
      a => String(a.hallId) === String(hall.id)
    );

    const seats = Array.from(
      { length: Number(hall.capacity) },
      (_, index) => {

        const seatNumber =
          `S${String(index + 1).padStart(2, "0")}`;

        return {
          seatNumber,
          student: hallStudents.find(
            a => a.seatNumber === seatNumber
          )
        };

      }
    );

    return {
      ...hall,
      seats,
      occupied: hallStudents.length
    };

  });

  // PRINT
  const handlePrint = () => {
    window.print();
  };

  return (

    <div className="allocation-page">

      {/* HEADER */}

      <div className="welcome-section">

        <div>
          <h1>Smart Seat Allocation</h1>

          <p>
            Randomly distribute students across examination halls.
          </p>
        </div>

      </div>

      {/* SUMMARY */}

      <div className="allocation-summary">

        <div className="allocation-card">

          <Users size={25} />

          <div>
            <p>Total Students</p>
            <h2>{students.length}</h2>
          </div>

        </div>

        <div className="allocation-card">

          <Building2 size={25} />

          <div>
            <p>Selected Hall Capacity</p>
            <h2>{totalCapacity}</h2>
          </div>

        </div>

        <div className="allocation-card">

          <Armchair size={25} />

          <div>
            <p>Allocated Seats</p>
            <h2>{examAllocations.length}</h2>
          </div>

        </div>

      </div>

      {/* ALLOCATION FORM */}

      <div className="allocation-form-card">

        <h3>
          <Shuffle size={20} />
          Generate Smart Random Allocation
        </h3>

        <label>Select Examination</label>

        <select
          value={selectedExam}
          onChange={e => {
            setSelectedExam(e.target.value);
            setMessage("");
            setSearch("");
          }}
        >

          <option value="">
            Choose Examination
          </option>

          {exams.map(exam => (

            <option key={exam.id} value={exam.id}>
              {exam.examName} - {exam.subject}
            </option>

          ))}

        </select>

        <label>Select Examination Halls</label>

        <div className="hall-selection">

          {halls.map(hall => (

            <label
              key={hall.id}
              className="hall-checkbox"
            >

              <input
                type="checkbox"
                checked={selectedHalls.includes(String(hall.id))}
                onChange={() =>
                  handleHallSelection(String(hall.id))
                }
              />

              <div>

                <strong>{hall.hallNo}</strong>

                <small>
                  {hall.building} · {hall.floor}
                </small>

                <small>
                  {hall.capacity} Seats
                </small>

              </div>

            </label>

          ))}

          {halls.length === 0 && (
            <p>No examination halls available.</p>
          )}

        </div>

        {/* CAPACITY */}

        <div className="allocation-capacity">

          <span>
            Students: {students.length}
          </span>

          <span>
            Available Seats: {totalCapacity}
          </span>

          <span>
            Remaining Capacity: {
              Math.max(0, totalCapacity - students.length)
            }
          </span>

        </div>

        {/* GENERATE BUTTON */}

        <button
          className="primary-btn allocation-btn"
          onClick={handleAllocation}
          disabled={
            examAllocations.length > 0 ||
            students.length === 0 ||
            halls.length === 0
          }
        >

          <Shuffle size={18} />

          Generate Random Seating

        </button>

        {/* MESSAGE */}

        {message && (

          <div className="allocation-message">

            {message.startsWith("Success") ? (
              <CheckCircle size={18} />
            ) : (
              <AlertCircle size={18} />
            )}

            {message}

          </div>

        )}

      </div>

      {/* ALLOCATION TABLE */}

      <div className="student-table-card allocation-table-card">

        <div className="table-header">

          <h3>
            Allocated Students ({examAllocations.length})
          </h3>

          <div className="allocation-actions">

            <div className="search-box">

              <Search size={18} />

              <input
                placeholder="Search roll number, name or hall..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

            </div>

            <button
              className="primary-btn"
              onClick={handlePrint}
              disabled={examAllocations.length === 0}
            >

              <Printer size={17} />

              Print

            </button>

          </div>

        </div>

        {/* TABLE */}

        <div className="table-container">

          <table>

            <thead>

              <tr>
                <th>S.No</th>
                <th>Roll Number</th>
                <th>Student Name</th>
                <th>Department</th>
                <th>Hall Number</th>
                <th>Seat Number</th>
              </tr>

            </thead>

            <tbody>

              {filteredAllocations.map((a, index) => (

                <tr key={a.id}>

                  <td>{index + 1}</td>

                  <td>{a.roll}</td>

                  <td>{a.studentName}</td>

                  <td>{a.department}</td>

                  <td>{a.hallNo}</td>

                  <td>{a.seatNumber}</td>

                </tr>

              ))}

              {filteredAllocations.length === 0 && (

                <tr>

                  <td colSpan="6">
                    No allocations available.
                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

        {/* VISUAL SEATING CHART */}

<div className="visual-seating-section">

  <h2>Visual Seating Arrangement</h2>

  <p>Hall-wise examination seating layout</p>

  {hallWiseAllocations.map(hall => (

    <div className="visual-hall-card" key={hall.id}>

      <div className="visual-hall-header">

        <div>
          <h3>{hall.hallNo}</h3>
          <p>{hall.building} · {hall.floor}</p>
        </div>

        <div className="hall-seat-info">
          <span>Occupied: {hall.occupied}</span>
          <span>Capacity: {hall.capacity}</span>
        </div>

      </div>

      <div className="seating-grid">

        {hall.seats.map(seat => (

          <div
            key={seat.seatNumber}
            className={
              seat.student
                ? "visual-seat occupied-seat"
                : "visual-seat empty-seat"
            }
          >

            <strong>{seat.seatNumber}</strong>

            <span>
              {seat.student
                ? seat.student.roll
                : "EMPTY"}
            </span>

          </div>

        ))}

      </div>

      <div className="seat-legend">
        <span>🟢 Occupied</span>
        <span>⚪ Vacant</span>
      </div>

    </div>

  ))}

</div>

        {/* DELETE */}

        {examAllocations.length > 0 && (

          <button
            className="delete-allocation-btn"
            onClick={handleDeleteAllocation}
          >

            Delete Existing Allocation

          </button>

        )}

      </div>

    </div>

  );

}

export default Allocations;