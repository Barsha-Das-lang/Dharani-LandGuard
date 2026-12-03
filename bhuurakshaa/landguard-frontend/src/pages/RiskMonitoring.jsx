
import { useState, useEffect } from "react";
import {
  Search,
  ShieldAlert,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";

import api from "../service/api";
import "./RiskMonitoring.css";

function RiskMonitoring() {
  const [mutations, setMutations] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedRisk, setSelectedRisk] = useState("ALL");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch mutation data
  useEffect(() => {
    const fetchMutations = async () => {
      try {
        setLoading(true);

        const response = await api.get("/mutations");
        setMutations(response.data);

        setError("");
      } catch (err) {
        setError("Failed to load risk monitoring data.");
      } finally {
        setLoading(false);
      }
    };

    fetchMutations();
  }, []);

  const highRisk = mutations.filter(
    (item) => item.level?.toUpperCase() === "HIGH"
  ).length;

  const mediumRisk = mutations.filter(
    (item) => item.level?.toUpperCase() === "MEDIUM"
  ).length;

  const lowRisk = mutations.filter(
    (item) => item.level?.toUpperCase() === "LOW"
  ).length;

  const total = mutations.length;

  // Filter applications
  const filteredApplications = mutations.filter((item) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      String(item.id).toLowerCase().includes(searchText) ||
      item.applicantName?.toLowerCase().includes(searchText);

    const matchesRisk =
      selectedRisk === "ALL" ||
      item.level?.toUpperCase() === selectedRisk;

    return matchesSearch && matchesRisk;
  });

  // Convert backend reasons into an array
  const getReasons = (reasons) => {
    if (!reasons) return [];
    if (Array.isArray(reasons)) return reasons;

    try {
      const parsed = JSON.parse(reasons);
      return Array.isArray(parsed) ? parsed : [String(reasons)];
    } catch {
      return String(reasons)
        .split(/[,;\n]/)
        .map((reason) => reason.trim())
        .filter(Boolean);
    }
  };

  return (
    <div className="risk-page">
      <div className="risk-heading">
        <div>
          <h1>Risk Monitoring</h1>
          <p>
            Identify and monitor potentially suspicious land mutation
            applications.
          </p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {/* Risk summary */}
      <div className="risk-summary">
        <div className="risk-summary-card">
          <div className="risk-card-icon total-icon">
            <ShieldAlert size={22} />
          </div>
          <p>Total Applications</p>
          <h2>{total}</h2>
        </div>

        <div className="risk-summary-card">
          <div className="risk-card-icon high-icon">
            <AlertTriangle size={22} />
          </div>
          <p>High Risk Cases</p>
          <h2 className="high-text">{highRisk}</h2>
        </div>

        <div className="risk-summary-card">
          <div className="risk-card-icon medium-icon">
            <AlertTriangle size={22} />
          </div>
          <p>Medium Risk Cases</p>
          <h2 className="medium-text">{mediumRisk}</h2>
        </div>

        <div className="risk-summary-card">
          <div className="risk-card-icon low-icon">
            <ShieldCheck size={22} />
          </div>
          <p>Low Risk Cases</p>
          <h2 className="low-text">{lowRisk}</h2>
        </div>
      </div>

      {/* Risk distribution */}
      <div className="risk-distribution">
        <h2>Risk Distribution</h2>

        <div className="risk-bar">
          <div
            className="risk-bar-high"
            style={{
              width: `${total ? (highRisk / total) * 100 : 0}%`,
            }}
          />

          <div
            className="risk-bar-medium"
            style={{
              width: `${total ? (mediumRisk / total) * 100 : 0}%`,
            }}
          />

          <div
            className="risk-bar-low"
            style={{
              width: `${total ? (lowRisk / total) * 100 : 0}%`,
            }}
          />
        </div>

        <div className="risk-legend">
          <span>High: {highRisk}</span>
          <span>Medium: {mediumRisk}</span>
          <span>Low: {lowRisk}</span>
        </div>
      </div>

      {/* Search and filter */}
      <div className="risk-toolbar">
        <div className="risk-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search application or applicant..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={selectedRisk}
          onChange={(e) => setSelectedRisk(e.target.value)}
        >
          <option value="ALL">All Risk Levels</option>
          <option value="HIGH">High Risk</option>
          <option value="MEDIUM">Medium Risk</option>
          <option value="LOW">Low Risk</option>
        </select>
      </div>

      {/* Risk applications */}
      <div className="risk-table-container">
        <table className="risk-table">
          <thead>
            <tr>
              <th>Application ID</th>
              <th>Applicant</th>
              <th>Risk Score</th>
              <th>Risk Level</th>
              <th>Risk Indicators</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="no-risk-data">
                  Loading risk data...
                </td>
              </tr>
            ) : filteredApplications.length > 0 ? (
              filteredApplications.map((item) => (
                <tr key={item.id}>
                  <td className="risk-id">{item.id}</td>

                  <td>{item.applicantName}</td>

                  <td>
                    <strong>{item.risk ?? "N/A"}/100</strong>
                  </td>

                  <td>
                    <span
                      className={`risk-level ${(item.level || "").toLowerCase()}`}
                    >
                      {item.level || "N/A"}
                    </span>
                  </td>

                  <td>{getReasons(item.reasons).length} indicators</td>

                  <td>
                    <button
                      className="risk-view-btn"
                      onClick={() => setSelectedApplication(item)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="no-risk-data">
                  No matching applications found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Application details */}
      {selectedApplication && (
        <div className="risk-modal-overlay">
          <div className="risk-modal">
            <div className="risk-modal-heading">
              <div>
                <h2>Risk Analysis Details</h2>
                <p>{selectedApplication.id}</p>
              </div>

              <button
                onClick={() => setSelectedApplication(null)}
                className="risk-close-btn"
              >
                ×
              </button>
            </div>

            <div className="risk-detail-info">
              <p>Applicant Name</p>
              <h3>{selectedApplication.applicantName}</h3>

              <p>Risk Score</p>
              <h3>{selectedApplication.risk ?? "N/A"}/100</h3>

              <p>Risk Level</p>
              <span
                className={`risk-level ${(selectedApplication.level || "").toLowerCase()}`}
              >
                {selectedApplication.level || "N/A"}
              </span>
            </div>

            <h3 className="indicators-heading">
              Identified Risk Indicators
            </h3>

            <ul className="risk-reasons">
              {getReasons(selectedApplication.reasons).length > 0 ? (
                getReasons(selectedApplication.reasons).map((reason, index) => (
                  <li key={index}>{reason}</li>
                ))
              ) : (
                <li>No risk indicators available.</li>
              )}
            </ul>

            <button
              className="risk-close-action"
              onClick={() => setSelectedApplication(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default RiskMonitoring;
