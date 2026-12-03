
import { useState, useEffect } from "react";
import { Search, FileText } from "lucide-react";

import api from "../service/api";
import "./ManagementPages.css";

function Disputes() {
  const [disputes, setDisputes] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch disputes from backend
  useEffect(() => {
    const fetchDisputes = async () => {
      try {
        setLoading(true);

        const response = await api.get("/disputes");
        setDisputes(response.data);

        setError("");
      } catch (err) {
        setError("Failed to load disputes.");
      } finally {
        setLoading(false);
      }
    };

    fetchDisputes();
  }, []);

  // Handle nested or direct owner and alert fields
  const getOwner = (item) =>
    typeof item.owner === "object"
      ? item.owner?.name || "N/A"
      : item.owner || item.ownerName || "N/A";

  const getAlertId = (item) =>
    item.alert?.id || item.alertId || "N/A";

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-IN");
  };

  // Update dispute status in database
  const updateStatus = async (id, status) => {
    const dispute = disputes.find((item) => item.id === id);

    if (!dispute) return;

    try {
      setError("");

      await api.put(`/disputes/${id}`, {
        ...dispute,
        status,
      });

      const updatedDispute = { ...dispute, status };

      setDisputes((previous) =>
        previous.map((item) =>
          item.id === id ? updatedDispute : item
        )
      );

      setSelectedDispute((previous) =>
        previous?.id === id ? updatedDispute : previous
      );
    } catch (err) {
      setError("Failed to update dispute status.");
    }
  };

  // Search disputes
  const filteredDisputes = disputes.filter((item) => {
    const searchText = search.toLowerCase();

    return (
      String(item.id).toLowerCase().includes(searchText) ||
      getOwner(item).toLowerCase().includes(searchText) ||
      item.subject?.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="management-page">
      <div className="management-heading">
        <div>
          <h1>Dispute Management</h1>
          <p>Track land ownership disputes and review dispute records.</p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {/* Statistics */}
      <div className="management-stats">
        <div className="management-stat">
          <FileText />
          <p>Total Disputes</p>
          <h2>{disputes.length}</h2>
        </div>

        <div className="management-stat">
          <FileText />
          <p>Open Disputes</p>
          <h2>
            {disputes.filter(
              (d) => d.status?.toUpperCase() === "OPEN"
            ).length}
          </h2>
        </div>

        <div className="management-stat">
          <FileText />
          <p>Resolved Disputes</p>
          <h2>
            {disputes.filter(
              (d) => d.status?.toUpperCase() === "RESOLVED"
            ).length}
          </h2>
        </div>
      </div>

      {/* Search */}
      <div className="management-toolbar">
        <div className="management-search">
          <Search size={18} />

          <input
            placeholder="Search dispute, owner or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span>{filteredDisputes.length} records</span>
      </div>

      {/* Disputes table */}
      <div className="management-table-wrap">
        <table className="management-table">
          <thead>
            <tr>
              <th>Dispute ID</th>
              <th>Landowner</th>
              <th>Related Alert</th>
              <th>Subject</th>
              <th>Filed Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="management-empty">
                  Loading disputes...
                </td>
              </tr>
            ) : filteredDisputes.length > 0 ? (
              filteredDisputes.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{getOwner(item)}</td>
                  <td>{getAlertId(item)}</td>
                  <td>{item.subject || "N/A"}</td>
                  <td>{formatDate(item.filedAt)}</td>

                  <td>
                    <span
                      className={`management-badge ${
                        item.status === "OPEN"
                          ? "open"
                          : item.status === "RESOLVED"
                            ? "resolved"
                            : "pending"
                      }`}
                    >
                      {(item.status || "PENDING").replace("_", " ")}
                    </span>
                  </td>

                  <td>
                    <button
                      className="management-action"
                      onClick={() => setSelectedDispute(item)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="management-empty">
                  No disputes found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Dispute details */}
      {selectedDispute && (
        <div className="risk-modal-overlay">
          <div className="risk-modal">
            <div className="risk-modal-heading">
              <div>
                <h2>Dispute Details</h2>
                <p>{selectedDispute.id}</p>
              </div>

              <button
                className="risk-close-btn"
                onClick={() => setSelectedDispute(null)}
              >
                ×
              </button>
            </div>

            <div className="risk-detail-info">
              <p>Landowner</p>
              <h3>{getOwner(selectedDispute)}</h3>

              <p>Subject</p>
              <h3>{selectedDispute.subject || "N/A"}</h3>

              <p>Description</p>
              <h3>{selectedDispute.description || "N/A"}</h3>

              <p>Related Alert</p>
              <h3>{getAlertId(selectedDispute)}</h3>
            </div>

            <h3 className="indicators-heading">Draft Dispute Notice</h3>

            <textarea
              className="dispute-draft"
              value={selectedDispute.draft || ""}
              readOnly
              rows="5"
            />

            <label className="dispute-status-label">
              Update Dispute Status
            </label>

            <select
              className="dispute-status-select"
              value={selectedDispute.status || "OPEN"}
              onChange={(e) =>
                updateStatus(selectedDispute.id, e.target.value)
              }
            >
              <option value="OPEN">Open</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="RESOLVED">Resolved</option>
            </select>

            <button
              className="risk-close-action"
              onClick={() => setSelectedDispute(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Disputes;
