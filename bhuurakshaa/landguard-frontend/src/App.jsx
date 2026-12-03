import { Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Owners from "./pages/Owners";
import LandRecords from "./pages/LandRecords";
import MutationApplications from "./pages/MutationApplications";
import RiskMonitoring from "./pages/RiskMonitoring";
import Alerts from "./pages/Alerts";
import Disputes from "./pages/Disputes";
import AuditLogs from "./pages/AuditLogs";

import "./App.css";

function App() {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <div className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/owners" element={<Owners />} />
            <Route path="/land-records" element={<LandRecords />} />
            <Route path="/mutations" element={<MutationApplications />} />
            <Route path="/risk-monitoring" element={<RiskMonitoring />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/disputes" element={<Disputes />} />
            <Route path="/audit-logs" element={<AuditLogs />} />
            <Route path="/settings" element={<h1>Settings</h1>} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default App;
