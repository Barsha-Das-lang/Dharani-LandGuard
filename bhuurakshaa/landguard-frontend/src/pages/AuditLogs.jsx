
import { useState } from "react";
import { Search, ShieldCheck, FileClock } from "lucide-react";
import { mockAuditLogs } from "../data/mockData";
import "./ManagementPages.css";

function AuditLogs() {
  const [search, setSearch] = useState("");
  const [logs] = useState(mockAuditLogs);
  const [verificationMessage, setVerificationMessage] = useState("");

  const filteredLogs = logs.filter(
    (log) =>
      String(log.id).toLowerCase().includes(search.toLowerCase()) ||
      log.event?.toLowerCase().includes(search.toLowerCase()) ||
      log.entity?.toLowerCase().includes(search.toLowerCase())
  );

  const handleVerify = () => {
    setVerificationMessage(
      "Demo mode: Real hash-chain verification will be performed by the backend."
    );
  };

  return (
    <div className="management-page">
      <div className="management-heading">
        <div>
          <h1>Audit Logs</h1>
          <p role="note">Sample audit data — not a verified live audit trail.</p>
          <p>Review system activities and maintain an activity history.</p>
        </div>
      </div>

      <div className="management-stats">
        <div className="management-stat">
          <FileClock />
          <p>Total Audit Events</p>
          <h2>{logs.length}</h2>
        </div>

        <div className="management-stat">
          <ShieldCheck />
          <p>Recorded Events</p>
          <h2>
            {logs.filter((log) => log.status === "RECORDED").length}
          </h2>
        </div>

        <div className="management-stat">
          <FileClock />
          <p>Tracked Entities</p>
          <h2>{new Set(logs.map((log) => log.entity)).size}</h2>
        </div>
      </div>

      <div className="management-toolbar">
        <div className="management-search">
          <Search size={18} />
          <input
            placeholder="Search event, log ID or entity..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button className="management-action" onClick={handleVerify}>
          <ShieldCheck size={16} />
          Verify Audit Chain
        </button>
      </div>

      {verificationMessage && (
        <p className="audit-message">{verificationMessage}</p>
      )}

      <div className="management-table-wrap">
        <table className="management-table">
          <thead>
            <tr>
              <th>Log ID</th>
              <th>Activity</th>
              <th>Performed By</th>
              <th>Date & Time</th>
              <th>Entity ID</th>
              <th>Record Hash</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredLogs.map((log) => (
              <tr key={log.id}>
                <td>{log.id}</td>
                <td>{log.event}</td>
                <td>{log.user}</td>
                <td>{log.date}</td>
                <td>{log.entity}</td>
                <td className="audit-hash">{log.hash}</td>
                <td>
                  <span className="management-badge resolved">
                    {log.status}
                  </span>
                </td>
              </tr>
            ))}

            {filteredLogs.length === 0 && (
              <tr>
                <td colSpan="7" className="management-empty">
                  No audit records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AuditLogs;
