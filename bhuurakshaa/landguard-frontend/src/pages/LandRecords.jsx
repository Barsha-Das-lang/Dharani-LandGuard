
import { useState, useEffect } from "react";
import { Search, MapPin } from "lucide-react";

import api from "../service/api";
import "./LandRecords.css";

function LandRecords() {
  const [plots, setPlots] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch land records from backend
  useEffect(() => {
    const fetchPlots = async () => {
      try {
        setLoading(true);

        const response = await api.get("/plots");
        setPlots(response.data);

        setError("");
      } catch (err) {
        setError("Failed to load land records. Check backend connection.");
      } finally {
        setLoading(false);
      }
    };

    fetchPlots();
  }, []);

  // Search land records
  const filteredPlots = plots.filter((plot) => {
    const searchText = search.toLowerCase();

    return (
      plot.khata?.toLowerCase().includes(searchText) ||
      plot.plotNo?.toLowerCase().includes(searchText) ||
      plot.village?.toLowerCase().includes(searchText) ||
      plot.tahasil?.toLowerCase().includes(searchText) ||
      plot.district?.toLowerCase().includes(searchText) ||
      plot.owner?.name?.toLowerCase().includes(searchText) ||
      plot.ownerName?.toLowerCase().includes(searchText)
    );
  });

  const districtsCovered = new Set(
    plots.map((plot) => plot.district).filter(Boolean)
  ).size;

  const villagesCovered = new Set(
    plots.map((plot) => plot.village).filter(Boolean)
  ).size;

  return (
    <div className="land-records-page">
      <div className="land-records-heading">
        <div>
          <h1>Land Records Management</h1>
          <p>View and manage registered land and ownership records.</p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {/* Summary cards */}
      <div className="land-summary">
        <div className="land-summary-card">
          <p>Total Land Records</p>
          <h2>{plots.length}</h2>
        </div>

        <div className="land-summary-card">
          <p>Districts Covered</p>
          <h2>{districtsCovered}</h2>
        </div>

        <div className="land-summary-card">
          <p>Villages Covered</p>
          <h2>{villagesCovered}</h2>
        </div>
      </div>

      {/* Search section */}
      <div className="land-records-toolbar">
        <div className="land-records-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by Khata, Plot, Village or Owner..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <p>
          Showing <strong>{filteredPlots.length}</strong> records
        </p>
      </div>

      {/* Land records table */}
      <div className="land-table-container">
        <table className="land-table">
          <thead>
            <tr>
              <th>Khata Number</th>
              <th>Plot Number</th>
              <th>Village</th>
              <th>Tahasil</th>
              <th>District</th>
              <th>Landowner</th>
              <th>Location</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="no-records">
                  Loading land records...
                </td>
              </tr>
            ) : filteredPlots.length > 0 ? (
              filteredPlots.map((plot) => (
                <tr key={plot.id}>
                  <td className="khata-number">{plot.khata}</td>
                  <td>{plot.plotNo}</td>
                  <td>{plot.village}</td>
                  <td>{plot.tahasil}</td>
                  <td>{plot.district}</td>

                  <td className="plot-owner">
                    {plot.owner?.name || plot.ownerName || "N/A"}
                  </td>

                  <td>
                    <button
                      className="location-btn"
                      title="Location coordinates will be connected later"
                      disabled
                    >
                      <MapPin size={15} />
                      Map
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="no-records">
                  No land records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default LandRecords;
