
import { useState, useEffect } from "react";
import { Search, Plus, X } from "lucide-react";

import api from "../service/api";
import "./Owners.css";

function Owners() {
  const [owners, setOwners] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    language: "Odia",
  });

  // Fetch owners from backend
  const fetchOwners = async () => {
    try {
      setLoading(true);
      const response = await api.get("/owners");
      setOwners(response.data);
      setError("");
    } catch (err) {
      setError("Failed to load landowners. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwners();
  }, []);

  // Search landowners
  const filteredOwners = owners.filter(
    (owner) =>
      owner.name?.toLowerCase().includes(search.toLowerCase()) ||
      owner.phone?.includes(search) ||
      String(owner.id).toLowerCase().includes(search.toLowerCase())
  );

  // Handle form input
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Add new landowner to database
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const response = await api.post("/owners", formData);

      setOwners((prev) => [...prev, response.data]);

      setFormData({
        name: "",
        phone: "",
        language: "Odia",
      });

      setShowForm(false);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to add landowner."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="owners-page">
      <div className="owners-heading">
        <div>
          <h1>Landowners Management</h1>
          <p>Manage registered landowners and their information.</p>
        </div>

        <button className="add-owner-btn" onClick={() => setShowForm(true)}>
          <Plus size={18} />
          Add Landowner
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="owners-toolbar">
        <div className="owners-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name, phone or owner ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <p>
          Total Landowners: <strong>{owners.length}</strong>
        </p>
      </div>

      <div className="owners-table-container">
        <table className="owners-table">
          <thead>
            <tr>
              <th>Owner ID</th>
              <th>Owner Name</th>
              <th>Phone Number</th>
              <th>Preferred Language</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="no-owners">
                  Loading landowners...
                </td>
              </tr>
            ) : filteredOwners.length > 0 ? (
              filteredOwners.map((owner) => (
                <tr key={owner.id}>
                  <td>{owner.id}</td>
                  <td className="owner-name">{owner.name}</td>
                  <td>{owner.phone}</td>
                  <td>{owner.language}</td>
                  <td>
                    <span className="owner-status">Registered</span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="no-owners">
                  No landowners found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="owner-modal-overlay">
          <div className="owner-modal">
            <div className="modal-heading">
              <div>
                <h2>Add New Landowner</h2>
                <p>Enter the landowner's details below.</p>
              </div>

              <button
                className="close-modal-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter full name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="Enter 10-digit phone number"
                value={formData.phone}
                onChange={handleChange}
                pattern="[0-9]{10}"
                required
              />

              <label>Preferred Language</label>
              <select
                name="language"
                value={formData.language}
                onChange={handleChange}
              >
                <option value="Odia">Odia</option>
                <option value="Hindi">Hindi</option>
                <option value="English">English</option>
              </select>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-owner-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Landowner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Owners;
