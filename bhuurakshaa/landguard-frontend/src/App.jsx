import { Routes, Route } from "react-router-dom";
import AuthGate from "./auth/AuthGate";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./br/Dashboard";
import ParcelExplorer from "./br/ParcelExplorer";
import Account from "./br/Account";
import Owners from "./pages/Owners";
import LandRecords from "./pages/LandRecords";
import MutationApplications from "./pages/MutationApplications";
import RiskMonitoring from "./pages/RiskMonitoring";
import Alerts from "./pages/Alerts";
import Disputes from "./pages/Disputes";
import AuditLogs from "./pages/AuditLogs";

import "./App.css";
import "./br/workspace.css";

function DashboardApp({ user, onLogout }) {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar user={user} onLogout={onLogout} />

        <div className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/parcels" element={<ParcelExplorer />} />
            <Route path="/owners" element={<Owners />} />
            <Route path="/land-records" element={<LandRecords />} />
            <Route path="/mutations" element={<MutationApplications />} />
            <Route path="/risk-monitoring" element={<RiskMonitoring />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/disputes" element={<Disputes />} />
            <Route path="/audit-logs" element={<AuditLogs />} />
            <Route path="/settings" element={<Account user={user} onLogout={onLogout} />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return <AuthGate>{(user, onLogout) => <DashboardApp user={user} onLogout={onLogout} />}</AuthGate>;
}
