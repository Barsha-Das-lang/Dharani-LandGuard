
import { useState, useEffect } from "react";
import { Bell, Search, CheckCircle, Clock } from "lucide-react";

import api from "../service/api";
import "./ManagementPages.css";

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch alerts from backend
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading(true);

        const response = await api.get("/alerts");
        setAlerts(response.data);

        setError("");
      } catch (err) {
        setError("Failed to load alerts.");
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
  }, []);

  // Update alert status in database
  const updateStatus = async (id, status) => {
    const alert = alerts.find((item) => item.id === id);

    if (!alert) return;

    try {
      setError("");

      await api.put(`/alerts/${id}`, {
        ...alert,
        status,
      });

      setAlerts((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, status } : item
        )
      );
    } catch (err) {
      setError("Failed to update alert status.");
    }
  };

  // Handle nested or direct owner and mutation fields
  const getOwnerName = (alert) =>
    typeof alert.owner === "object"
      ? alert.owner?.name || "N/A"
      : alert.owner || alert.ownerName || "N/A";

  const getMutationId = (alert) =>
    alert.mutation?.id || alert.mutationId || "N/A";

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN");
  };

  // Search and filter
  const filteredAlerts = alerts.filter((alert) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      getOwnerName(alert).toLowerCase().includes(searchText) ||
      String(alert.id).toLowerCase().includes(searchText) ||
      String(getMutationId(alert)).toLowerCase().includes(searchText);

    const matchesFilter =
      filter === "ALL" ||
      alert.status?.toUpperCase() === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="management-page">
      <div className="management-heading">
        <div>
          <h1>Alerts & Notifications</h1>
          <p>Monitor and manage land-related notifications.</p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {/* Statistics */}
      <div className="management-stats">
        <div className="management-stat">
          <Bell />
          <p>Total Alerts</p>
          <h2>{alerts.length}</h2>
        </div>

        <div className="management-stat">
          <Clock />
          <p>Pending Alerts</p>
          <h2>
            {alerts.filter(
              (a) => a.status?.toUpperCase() === "PENDING"
            ).length}
          </h2>
        </div>

        <div className="management-stat">
          <CheckCircle />
          <p>Sent Alerts</p>
          <h2>
            {alerts.filter(
              (a) => a.status?.toUpperCase() === "SENT"
            ).length}
          </h2>
        </div>
      </div>

      {/* Search and filter */}
      <div className="management-toolbar">
        <div className="management-search">
          <Search size={18} />

          <input
            placeholder="Search owner or alert ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="ALL">All Alerts</option>
          <option value="PENDING">Pending</option>
          <option value="SENT">Sent</option>
        </select>
      </div>

      {/* Alerts table */}
      <div className="management-table-wrap">
        <table className="management-table">
          <thead>
            <tr>
              <th>Alert ID</th>
              <th>Landowner</th>
              <th>Mutation ID</th>
              <th>Message</th>
              <th>Channel</th>
              <th>Created</th>
              <th>Deadline</th>
              <th>Status</th>
              <th>Update</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="9" className="management-empty">
                  Loading alerts...
                </td>
              </tr>
            ) : filteredAlerts.length > 0 ? (
              filteredAlerts.map((alert) => (
                <tr key={alert.id}>
                  <td>{alert.id}</td>
                  <td>{getOwnerName(alert)}</td>
                  <td>{getMutationId(alert)}</td>
                  <td>{alert.message || "N/A"}</td>
                  <td>{alert.channel || "N/A"}</td>
                  <td>{formatDate(alert.createdAt)}</td>
                  <td>{formatDate(alert.deadline)}</td>

                  <td>
                    <span
                      className={`management-badge ${(alert.status || "").toLowerCase()}`}
                    >
                      {alert.status}
                    </span>
                  </td>

                  <td>
                    <select
                      value={alert.status || "PENDING"}
                      onChange={(e) =>
                        updateStatus(alert.id, e.target.value)
                      }
                    >
                      <option value="PENDING">Pending</option>
                      <option value="SENT">Sent</option>
                    </select>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="management-empty">
                  No alerts found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Alerts;
