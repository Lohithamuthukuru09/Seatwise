import { useState } from "react";
import {
  Plus, Search, Pencil, Trash2, BookOpen, X, Calendar
} from "lucide-react";
import { useData } from "../context/DataContext";

const API_URL = "http://127.0.0.1:5000/api";

function Exams() {

  const {
    exams,
    fetchExams,
    examsLoading,
    examsError
  } = useData();

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    examName: "",
    subject: "",
    examDate: "",
    session: "",
    duration: ""
  };

  const [form, setForm] = useState(emptyForm);

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // ADD OR UPDATE EXAM
  const handleSubmit = async (e) => {

    e.preventDefault();

    if (saving) return;

    setSaving(true);

    const examData = {
      exam_name: form.examName.trim(),
      subject: form.subject.trim(),
      exam_date: form.examDate,
      session: form.session,
      duration: form.duration
    };

    try {

      const url = editId
        ? `${API_URL}/exams/${editId}`
        : `${API_URL}/exams`;

      const response = await fetch(url, {
        method: editId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(examData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to save examination");
      }

      await fetchExams();

      alert(
        editId
          ? "Examination updated successfully!"
          : "Examination created successfully!"
      );

      setForm(emptyForm);
      setEditId(null);
      setShowModal(false);

    } catch (error) {

      console.error("Exam Save Error:", error);
      alert(error.message);

    } finally {
      setSaving(false);
    }
  };

  // EDIT EXAM
  const handleEdit = (exam) => {

    setForm({
      examName: exam.examName,
      subject: exam.subject,
      examDate: exam.examDate,
      session: exam.session,
      duration: exam.duration
    });

    setEditId(exam.id);
    setShowModal(true);
  };

  // DELETE EXAM
  const handleDelete = async (id) => {

    if (!window.confirm("Are you sure you want to delete this examination?")) {
      return;
    }

    try {

      const response = await fetch(`${API_URL}/exams/${id}`, {
        method: "DELETE"
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to delete examination");
      }

      await fetchExams();

      alert("Examination deleted successfully!");

    } catch (error) {

      console.error("Exam Delete Error:", error);
      alert(error.message);
    }
  };

  // SEARCH EXAMS
  const filteredExams = exams.filter(exam =>
    `${exam.examName} ${exam.subject} ${exam.session}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // UPCOMING EXAMS
  const today = new Date().toLocaleDateString("en-CA");

  const upcomingExams = exams.filter(exam =>
    exam.examDate >= today
  ).length;

  return (

    <div className="exams-page">

      <div className="welcome-section">

        <div>
          <h1>Examination Management</h1>
          <p>Create and manage examination schedules.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => {
            setForm(emptyForm);
            setEditId(null);
            setShowModal(true);
          }}
        >
          <Plus size={18} /> Create Examination
        </button>

      </div>

      {/* SUMMARY */}

      <div className="exam-summary-grid">

        <div className="exam-summary-card">
          <BookOpen size={26} />
          <div>
            <p>Total Examinations</p>
            <h2>{exams.length}</h2>
          </div>
        </div>

        <div className="exam-summary-card">
          <Calendar size={26} />
          <div>
            <p>Upcoming Examinations</p>
            <h2>{upcomingExams}</h2>
          </div>
        </div>

      </div>

      {/* EXAM TABLE */}

      <div className="student-table-card">

        <div className="table-header">

          <h3>Examination Schedule</h3>

          <div className="search-box">

            <Search size={18} />

            <input
              placeholder="Search examinations..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

          </div>

        </div>

        {examsLoading ? (

          <p style={{ padding: "20px" }}>
            Loading examinations...
          </p>

        ) : examsError ? (

          <p style={{ padding: "20px", color: "red" }}>
            {examsError}
          </p>

        ) : (

          <div className="table-container">

            <table>

              <thead>
                <tr>
                  <th>Examination</th>
                  <th>Subject</th>
                  <th>Exam Date</th>
                  <th>Session</th>
                  <th>Duration</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredExams.map(exam => (

                  <tr key={exam.id}>

                    <td>{exam.examName}</td>
                    <td>{exam.subject}</td>
                    <td>{exam.examDate}</td>

                    <td>
                      <span className="session-badge">
                        {exam.session}
                      </span>
                    </td>

                    <td>{exam.duration}</td>

                    <td>

                      <button
                        className="icon-btn edit"
                        onClick={() => handleEdit(exam)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="icon-btn delete"
                        onClick={() => handleDelete(exam.id)}
                      >
                        <Trash2 size={17} />
                      </button>

                    </td>

                  </tr>

                ))}

                {filteredExams.length === 0 && (

                  <tr>
                    <td colSpan="6">
                      No examinations found.
                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

      {/* CREATE / EDIT MODAL */}

      {showModal && (

        <div className="modal-overlay">

          <div className="student-modal">

            <div className="modal-header">

              <h2>
                {editId ? "Edit Examination" : "Create Examination"}
              </h2>

              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setEditId(null);
                  setForm(emptyForm);
                }}
              >
                <X />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <label>Examination Name</label>

              <input
                name="examName"
                value={form.examName}
                onChange={handleChange}
                placeholder="Example: Semester Examination"
                required
              />

              <label>Subject Name</label>

              <input
                name="subject"
                value={form.subject}
                onChange={handleChange}
                placeholder="Example: Power Systems"
                required
              />

              <label>Examination Date</label>

              <input
                type="date"
                name="examDate"
                value={form.examDate}
                onChange={handleChange}
                required
              />

              <label>Session</label>

              <select
                name="session"
                value={form.session}
                onChange={handleChange}
                required
              >
                <option value="">Select Session</option>
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
              </select>

              <label>Duration</label>

              <select
                name="duration"
                value={form.duration}
                onChange={handleChange}
                required
              >
                <option value="">Select Duration</option>
                <option value="1 Hour">1 Hour</option>
                <option value="2 Hours">2 Hours</option>
                <option value="3 Hours">3 Hours</option>
              </select>

              <div className="modal-actions">

                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditId(null);
                    setForm(emptyForm);
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editId
                      ? "Update Examination"
                      : "Save Examination"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Exams;