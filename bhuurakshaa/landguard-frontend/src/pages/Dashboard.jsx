
import { useEffect, useState } from "react";
import api from "../service/api";
import StatCard from "../components/Statcard";

import "./Dashboard.css";

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentMutations, setRecentMutations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [statsResponse, mutationsResponse] = await Promise.all([
          api.get("/dashboard/stats"),
          api.get("/dashboard/recent-mutations"),
        ]);

        setStats(statsResponse.data);
        setRecentMutations(mutationsResponse.data);
      } catch (err) {
        console.error("Dashboard API error:", err);
        setError("Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <p>Loading dashboard...</p>;
  if (error) return <p>{error}</p>;

  const dashboardStats = [
    {
      title: "Total Landowners",
      value: stats.totalOwners,
      description: "Registered landowners",
    },
    {
      title: "Total Land Records",
      value: stats.totalPlots,
      description: "Registered land records",
    },
    {
      title: "Pending Mutations",
      value: stats.pendingMutations,
      description: "Awaiting verification",
    },
    {
      title: "High-Risk Cases",
      value: stats.highRiskMutations,
      description: "Flagged for review",
    },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p>
            Monitor land records, mutation applications and potential disputes.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        {dashboardStats.map((item, index) => (
          <StatCard
            key={index}
            title={item.title}
            value={item.value}
            description={item.description}
          />
        ))}
      </div>

      <div className="dashboard-section">
        <h2>Recent Mutation Applications</h2>

        <table className="mutation-table">
          <thead>
            <tr>
              <th>Application ID</th>
              <th>Applicant Name</th>
              <th>Village</th>
              <th>Filing Date</th>
              <th>Risk Level</th>
            </tr>
          </thead>

          <tbody>
            {recentMutations.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.applicantName}</td>
                <td>{item.plot?.village || "-"}</td>
                <td>
                  {item.filedAt
                    ? new Date(item.filedAt).toLocaleDateString("en-IN")
                    : "-"}
                </td>
                <td>
                  <span
                    className={`risk-badge ${(item.level || "").toLowerCase()}`}
                  >
                    {item.level || "-"}
                  </span>
                </td>
              </tr>
            ))}

            {recentMutations.length === 0 && (
              <tr>
                <td colSpan="5">No mutation applications found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;
