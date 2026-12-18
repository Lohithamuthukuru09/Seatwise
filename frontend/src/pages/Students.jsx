import { useState, useEffect } from "react";
import { Search, Plus, Pencil, Trash2, X } from "lucide-react";
import { useData } from "../context/DataContext";

const API_URL = "http://127.0.0.1:5000/api";

function Students() {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const { students, setStudents } = useData();

  const emptyForm = {
    roll: "",
    name: "",
    department: "",
    year: "",
    email: ""
  };

  const [form, setForm] = useState(emptyForm);

  // FETCH STUDENTS
  const fetchStudents = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/students`);

      if (!response.ok) {
        throw new Error("Failed to fetch students");
      }

      const data = await response.json();

      setStudents(
        data.map((student) => ({
          ...student,
          roll: student.roll_number
        }))
      );

      setError("");
    } catch (err) {
      setError("Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // ADD OR UPDATE STUDENT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    try {
      setSaving(true);
      setError("");

      const studentData = {
        name: form.name.trim(),
        roll_number: form.roll.trim(),
        department: form.department,
        year: form.year,
        email: form.email.trim()
      };

      const url = editId
        ? `${API_URL}/students/${editId}`
        : `${API_URL}/students`;

      const response = await fetch(url, {
        method: editId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(studentData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to save student");
      }

      await fetchStudents();

      setForm(emptyForm);
      setEditId(null);
      setShowModal(false);

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // EDIT STUDENT
  const handleEdit = (student) => {
    setForm({
      roll: student.roll,
      name: student.name,
      department: student.department,
      year: student.year,
      email: student.email || ""
    });

    setEditId(student.id);
    setError("");
    setShowModal(true);
  };

  // DELETE STUDENT
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API_URL}/students/${id}`, {
        method: "DELETE"
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to delete student");
      }

      await fetchStudents();

    } catch (err) {
      setError(err.message);
    }
  };

  // SEARCH STUDENTS
  const filteredStudents = students.filter((student) =>
    `${student.name} ${student.roll} ${student.department}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // CLOSE MODAL
  const closeModal = () => {
    setShowModal(false);
    setEditId(null);
    setForm(emptyForm);
    setError("");
  };

  return (
    <div className="students-page">

      <div className="welcome-section">
        <div>
          <h1>Student Management</h1>
          <p>Add, manage and organize examination students.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => {
            setForm(emptyForm);
            setEditId(null);
            setError("");
            setShowModal(true);
          }}
        >
          <Plus size={18} /> Add Student
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="student-summary">
        <h3>Total Students: {students.length}</h3>
      </div>

      <div className="student-table-card">

        <div className="table-header">
          <h3>Student List</h3>

          <div className="search-box">
            <Search size={18} />

            <input
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">
          <table>

            <thead>
              <tr>
                <th>Roll Number</th>
                <th>Student Name</th>
                <th>Department</th>
                <th>Year</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="6">Loading students...</td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="6">No students found.</td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id}>

                    <td>{student.roll}</td>
                    <td>{student.name}</td>
                    <td>{student.department}</td>
                    <td>{student.year}</td>
                    <td>{student.email || "-"}</td>

                    <td>
                      <button
                        className="icon-btn edit"
                        onClick={() => handleEdit(student)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="icon-btn delete"
                        onClick={() => handleDelete(student.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>
        </div>

      </div>

      {showModal && (
        <div className="modal-overlay">

          <div className="student-modal">

            <div className="modal-header">

              <h2>
                {editId ? "Edit Student" : "Add New Student"}
              </h2>

              <button type="button" onClick={closeModal}>
                <X />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <label>Roll Number</label>
              <input
                name="roll"
                value={form.roll}
                onChange={handleChange}
                required
              />

              <label>Student Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <label>Department</label>
              <select
                name="department"
                value={form.department}
                onChange={handleChange}
                required
              >
                <option value="">Select Department</option>
                <option value="EEE">EEE</option>
                <option value="ECE">ECE</option>
                <option value="CSE">CSE</option>
                <option value="MECH">MECH</option>
                <option value="CIVIL">CIVIL</option>
              </select>

              <label>Academic Year</label>
              <select
                name="year"
                value={form.year}
                onChange={handleChange}
                required
              >
                <option value="">Select Year</option>
                <option value="First Year">First Year</option>
                <option value="Second Year">Second Year</option>
                <option value="Third Year">Third Year</option>
                <option value="Final Year">Final Year</option>
              </select>

              <label>Email (Optional)</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
              />

              <div className="modal-actions">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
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
                    ? "Update Student"
                    : "Save Student"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default Students;