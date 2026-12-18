import { useState } from "react";

import {
  Search,
  User,
  Calendar,
  Clock,
  Building2,
  Armchair,
  CheckCircle,
  AlertCircle,
  BookOpen
} from "lucide-react";

import { useData } from "../context/DataContext";

function SeatFinder() {

  const { allocations } = useData();

  const [roll, setRoll] = useState("");
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = (e) => {

    e.preventDefault();

    if (!roll.trim()) {
      setResults([]);
      setSearched(true);
      return;
    }

    // Find ALL examinations for this student
    const studentResults = allocations.filter(
      a =>
        String(a.roll).trim().toLowerCase() ===
        roll.trim().toLowerCase()
    );

    setResults(studentResults);
    setSearched(true);

  };

  const handleReset = () => {

    setRoll("");
    setResults([]);
    setSearched(false);

  };

  return (

    <div className="seat-finder-page">

      {/* HEADER */}

      <div className="welcome-section">

        <div>
          <h1>Student Seat Finder</h1>

          <p>
            Find your examination hall and seat details instantly.
          </p>
        </div>

      </div>

      {/* SEARCH CARD */}

      <div className="seat-finder-card">

        <div className="seat-finder-icon">
          <Search size={30} />
        </div>

        <h2>Find Your Examination Seats</h2>

        <p>
          Enter your registered roll number below.
        </p>

        <form onSubmit={handleSearch}>

          <input
            type="text"
            placeholder="Enter your roll number"
            value={roll}
            onChange={e => setRoll(e.target.value)}
          />

          <button
            type="submit"
            className="primary-btn"
          >
            <Search size={18} />
            Search
          </button>

        </form>

        {searched && results.length === 0 && (

          <div className="seat-finder-error">

            <AlertCircle size={20} />

            <span>
              {roll.trim()
                ? "No examination allocations found for this roll number."
                : "Please enter your roll number."}
            </span>

          </div>

        )}

      </div>

      {/* MULTIPLE EXAMINATION RESULTS */}

      {results.length > 0 && (

        <div className="seat-results-container">

          <div className="seat-results-heading">

            <CheckCircle size={23} />

            <div>
              <h2>Examination Details Found!</h2>

              <p>
                {results[0].studentName} · {results[0].roll}
              </p>

              <strong>
                Total Examinations: {results.length}
              </strong>
            </div>

          </div>

          {/* EXAMINATION CARDS */}

          {results.map((result, index) => (

            <div
              className="seat-result-card"
              key={result.id || index}
            >

              <div className="exam-result-header">

                <div>
                  <span className="exam-number">
                    EXAMINATION {index + 1}
                  </span>

                  <h2>{result.examName}</h2>

                  <p>{result.subject}</p>
                </div>

                <BookOpen size={25} />

              </div>

              {/* STUDENT DETAILS */}

              <div className="seat-student-details">

                <div className="seat-detail-item">

                  <User size={20} />

                  <div>
                    <small>Student Name</small>
                    <strong>{result.studentName}</strong>
                  </div>

                </div>

                <div className="seat-detail-item">

                  <User size={20} />

                  <div>
                    <small>Roll Number</small>
                    <strong>{result.roll}</strong>
                  </div>

                </div>

                <div className="seat-detail-item">

                  <Building2 size={20} />

                  <div>
                    <small>Department</small>
                    <strong>{result.department}</strong>
                  </div>

                </div>

                <div className="seat-detail-item">

                  <Calendar size={20} />

                  <div>
                    <small>Exam Date</small>
                    <strong>
                      {result.examDate || "Not specified"}
                    </strong>
                  </div>

                </div>

                <div className="seat-detail-item">

                  <Clock size={20} />

                  <div>
                    <small>Session</small>
                    <strong>
                      {result.session || "Not specified"}
                    </strong>
                  </div>

                </div>

              </div>

              {/* HALL AND SEAT */}

              <div className="seat-highlight">

                <div>

                  <Building2 size={28} />

                  <small>Examination Hall</small>

                  <h2>{result.hallNo}</h2>

                </div>

                <div>

                  <Armchair size={28} />

                  <small>Seat Number</small>

                  <h2>{result.seatNumber}</h2>

                </div>

              </div>

            </div>

          ))}

          {/* ACTION BUTTONS */}

          <div className="seat-finder-actions">

            <button
              className="primary-btn"
              onClick={() => window.print()}
            >
              Print All Examination Details
            </button>

            <button
              className="seat-reset-btn"
              onClick={handleReset}
            >
              Search Another Student
            </button>

          </div>

        </div>

      )}

    </div>

  );

}

export default SeatFinder;