
import { useState, useEffect } from "react";
import { Search, Eye } from "lucide-react";

import api from "../service/api";
import "./MutationApplications.css";

function MutationApplications() {
  const [mutations, setMutations] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedRisk, setSelectedRisk] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch mutation applications
  useEffect(() => {
    const fetchMutations = async () => {
      try {
        setLoading(true);

        const response = await api.get("/mutations");
        setMutations(response.data);

        setError("");
      } catch (err) {
        setError("Failed to load mutation applications.");
      } finally {
        setLoading(false);
      }
    };

    fetchMutations();
  }, []);

  // Search and filter applications
  const filteredMutations = mutations.filter((item) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      String(item.id).toLowerCase().includes(searchText) ||
      item.applicantName?.toLowerCase().includes(searchText) ||
      item.plot?.khata?.toLowerCase().includes(searchText) ||
      item.plot?.plotNo?.toLowerCase().includes(searchText);

    const matchesRisk =
      selectedRisk === "ALL" ||
      item.level?.toUpperCase() === selectedRisk;

    return matchesSearch && matchesRisk;
  });

  const countRisk = (level) =>
    mutations.filter(
      (item) => item.level?.toUpperCase() === level
    ).length;

  return (
    <div className="mutations-page">
      <div className="mutations-heading">
        <div>
          <h1>Mutation Applications</h1>
          <p>
            Monitor ownership transfer applications and identify potentially
            suspicious cases.
          </p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {/* Summary cards */}
      <div className="mutation-summary">
        <div className="mutation-summary-card">
          <p>Total Applications</p>
          <h2>{mutations.length}</h2>
        </div>

        <div className="mutation-summary-card">
          <p>High Risk</p>
          <h2 className="high-text">{countRisk("HIGH")}</h2>
        </div>

        <div className="mutation-summary-card">
          <p>Medium Risk</p>
          <h2 className="medium-text">{countRisk("MEDIUM")}</h2>
        </div>

        <div className="mutation-summary-card">
          <p>Low Risk</p>
          <h2 className="low-text">{countRisk("LOW")}</h2>
        </div>
      </div>

      {/* Search and filter */}
      <div className="mutation-toolbar">
        <div className="mutation-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search application, applicant or Khata..."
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

      {/* Applications table */}
      <div className="mutation-table-container">
        <table className="applications-table">
          <thead>
            <tr>
              <th>Application ID</th>
              <th>Applicant Name</th>
              <th>Khata / Plot</th>
              <th>Mutation Type</th>
              <th>Filing Date</th>
              <th>Risk Score</th>
              <th>Risk Level</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="empty-mutations">
                  Loading applications...
                </td>
              </tr>
            ) : filteredMutations.length > 0 ? (
              filteredMutations.map((item) => (
                <tr key={item.id}>
                  <td className="mutation-id">{item.id}</td>

                  <td>{item.applicantName}</td>

                  <td>
                    {item.plot?.khata || "N/A"} /{" "}
                    {item.plot?.plotNo || "N/A"}
                  </td>

                  <td>{item.mutationType}</td>

                  <td>
                    {item.filedAt
                      ? new Date(item.filedAt).toLocaleDateString("en-IN")
                      : "N/A"}
                  </td>

                  <td>
                    <strong>{item.risk ?? "N/A"}/100</strong>
                  </td>

                  <td>
                    <span
                      className={`mutation-risk ${(item.level || "").toLowerCase()}`}
                    >
                      {item.level || "N/A"}
                    </span>
                  </td>

                  <td>
                    <button
                      className="view-mutation-btn"
                      title="Application details coming later"
                      disabled
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="empty-mutations">
                  No mutation applications found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MutationApplications;
