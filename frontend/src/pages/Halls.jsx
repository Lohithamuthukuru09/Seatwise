import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Building2,
  X
} from "lucide-react";

const API_URL = "http://127.0.0.1:5000/api";

function Halls() {
  const [halls, setHalls] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const emptyForm = {
    hall_name: "",
    building: "",
    floor: "",
    rows: "",
    columns: ""
  };

  const [form, setForm] = useState(emptyForm);

  // FETCH HALLS
  const fetchHalls = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/halls`);

      if (!response.ok) {
        throw new Error("Failed to fetch examination halls");
      }

      const data = await response.json();

      setHalls(data);
      setError("");

    } catch (err) {
      setError("Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHalls();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // AUTOMATIC CAPACITY
  const capacity =
    Number(form.rows || 0) * Number(form.columns || 0);

  // ADD OR UPDATE HALL
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    try {
      setSaving(true);
      setError("");

      const hallData = {
        hall_name: form.hall_name.trim(),
        building: form.building.trim(),
        floor: form.floor,
        rows: Number(form.rows),
        columns: Number(form.columns)
      };

      const url = editId
        ? `${API_URL}/halls/${editId}`
        : `${API_URL}/halls`;

      const response = await fetch(url, {
        method: editId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(hallData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to save hall");
      }

      await fetchHalls();

      setForm(emptyForm);
      setEditId(null);
      setShowModal(false);

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // EDIT HALL
  const handleEdit = (hall) => {
    setForm({
      hall_name: hall.hall_name,
      building: hall.building || "",
      floor: hall.floor || "",
      rows: String(hall.rows),
      columns: String(hall.columns)
    });

    setEditId(hall.id);
    setError("");
    setShowModal(true);
  };

  // DELETE HALL
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this examination hall?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API_URL}/halls/${id}`, {
        method: "DELETE"
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to delete hall");
      }

      await fetchHalls();

    } catch (err) {
      setError(err.message);
    }
  };

  // CLOSE MODAL
  const closeModal = () => {
    setShowModal(false);
    setEditId(null);
    setForm(emptyForm);
    setError("");
  };

  // SEARCH HALLS
  const filteredHalls = halls.filter((hall) =>
    `${hall.hall_name} ${hall.building} ${hall.floor}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // TOTAL CAPACITY
  const totalCapacity = halls.reduce(
    (total, hall) => total + hall.capacity,
    0
  );

  return (
    <div>

      {/* PAGE HEADER */}

      <div className="welcome-section">
        <div>
          <h1>Examination Halls</h1>
          <p>Manage examination halls and seating capacity.</p>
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
          <Plus size={18} /> Add Hall
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="hall-summary-grid">

        <div className="hall-summary-card">
          <Building2 size={25} />
          <div>
            <p>Total Halls</p>
            <h2>{halls.length}</h2>
          </div>
        </div>

        <div className="hall-summary-card">
          <Building2 size={25} />
          <div>
            <p>Total Seating Capacity</p>
            <h2>{totalCapacity}</h2>
          </div>
        </div>

      </div>

      {/* HALL TABLE */}

      <div className="student-table-card">

        <div className="table-header">
          <h3>Hall Details</h3>

          <div className="search-box">
            <Search size={18} />

            <input
              placeholder="Search halls..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">

          <table>

            <thead>
              <tr>
                <th>Hall Number</th>
                <th>Building</th>
                <th>Floor</th>
                <th>Rows</th>
                <th>Columns</th>
                <th>Capacity</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="7">Loading halls...</td>
                </tr>
              ) : filteredHalls.length === 0 ? (
                <tr>
                  <td colSpan="7">No halls found.</td>
                </tr>
              ) : (
                filteredHalls.map((hall) => (
                  <tr key={hall.id}>

                    <td>{hall.hall_name}</td>
                    <td>{hall.building || "-"}</td>
                    <td>{hall.floor || "-"}</td>
                    <td>{hall.rows}</td>
                    <td>{hall.columns}</td>
                    <td>{hall.capacity} Seats</td>

                    <td>
                      <button
                        className="icon-btn edit"
                        onClick={() => handleEdit(hall)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="icon-btn delete"
                        onClick={() => handleDelete(hall.id)}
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

      {/* ADD / EDIT MODAL */}

      {showModal && (

        <div className="modal-overlay">

          <div className="student-modal">

            <div className="modal-header">

              <h2>
                {editId ? "Edit Hall" : "Add Examination Hall"}
              </h2>

              <button
                type="button"
                onClick={closeModal}
              >
                <X />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <label>Hall Number</label>
              <input
                name="hall_name"
                placeholder="Example: Hall 101"
                value={form.hall_name}
                onChange={handleChange}
                required
              />

              <label>Building Name</label>
              <input
                name="building"
                placeholder="Enter building name"
                value={form.building}
                onChange={handleChange}
              />

              <label>Floor</label>
              <select
                name="floor"
                value={form.floor}
                onChange={handleChange}
                required
              >
                <option value="">Select Floor</option>
                <option value="Ground Floor">Ground Floor</option>
                <option value="First Floor">First Floor</option>
                <option value="Second Floor">Second Floor</option>
                <option value="Third Floor">Third Floor</option>
              </select>

              <label>Number of Rows</label>
              <input
                type="number"
                name="rows"
                min="1"
                value={form.rows}
                onChange={handleChange}
                required
              />

              <label>Number of Columns</label>
              <input
                type="number"
                name="columns"
                min="1"
                value={form.columns}
                onChange={handleChange}
                required
              />

              <div className="capacity-preview">
                <strong>Total Seating Capacity:</strong>
                <h3>{capacity} Seats</h3>
              </div>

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
                    ? "Update Hall"
                    : "Save Hall"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Halls;