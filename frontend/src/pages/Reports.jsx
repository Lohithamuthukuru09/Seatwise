import { useState } from "react";
import { useData } from "../context/DataContext";
import "../App.css";

function Reports() {
  const { exams, allocations, halls } = useData();

  const [selectedExam, setSelectedExam] = useState("");

  const examAllocations = allocations.filter(
    (item) => String(item.examId) === String(selectedExam)
  );

  const totalStudents = examAllocations.length;

  const totalHalls = [
    ...new Set(examAllocations.map((a) => a.hallId)),
  ].length;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        Seating Reports
      </h1>

      <select
        className="border p-3 rounded mb-6"
        value={selectedExam}
        onChange={(e) => setSelectedExam(e.target.value)}
      >
        <option value="">Select Examination</option>

        {exams.map((exam) => (
          <option key={exam.id} value={exam.id}>
            {exam.examName}
          </option>
        ))}
      </select>

      {selectedExam && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

            <div className="bg-blue-100 p-5 rounded">
              <h3>Total Students</h3>
              <h2 className="text-2xl font-bold">
                {totalStudents}
              </h2>
            </div>

            <div className="bg-green-100 p-5 rounded">
              <h3>Occupied Seats</h3>
              <h2 className="text-2xl font-bold">
                {totalStudents}
              </h2>
            </div>

            <div className="bg-yellow-100 p-5 rounded">
              <h3>Total Halls</h3>
              <h2 className="text-2xl font-bold">
                {totalHalls}
              </h2>
            </div>

          </div>

          {halls.map((hall) => {
            const students = examAllocations.filter(
              (a) => String(a.hallId) === String(hall.id)
            );

            if (students.length === 0) return null;

            return (
              <div
                key={hall.id}
                className="border p-5 rounded mb-5"
              >
                <h2 className="text-xl font-bold mb-3">
                  Hall {hall.hallNo}
                </h2>

                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-200">
                      <th className="border p-2">Seat</th>
                      <th className="border p-2">Roll Number</th>
                      <th className="border p-2">Student Name</th>
                      <th className="border p-2">Department</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id}>
                        <td className="border p-2">
                          {student.seatNumber}
                        </td>

                        <td className="border p-2">
                          {student.roll}
                        </td>

                        <td className="border p-2">
                          {student.studentName}
                        </td>

                        <td className="border p-2">
                          {student.department}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}

          <button
            onClick={() => window.print()}
            className="bg-blue-600 text-white px-6 py-3 rounded"
          >
            Print Report
          </button>
        </>
      )}
    </div>
  );
}

export default Reports;