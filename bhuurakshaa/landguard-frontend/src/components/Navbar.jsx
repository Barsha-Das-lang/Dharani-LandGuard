import { Search, Bell, ChevronDown, Menu } from "lucide-react";

import { useLocation } from "react-router-dom";

import "./Navbar.css";

function Navbar() {
  const location = useLocation();

  const pageTitles = {
    "/": "Dashboard",
    "/owners": "Landowners",
    "/land-records": "Land Records",
    "/mutations": "Mutation Applications",
    "/risk-monitoring": "Risk Monitoring",
    "/alerts": "Alerts & Notifications",
    "/disputes": "Dispute Management",
    "/audit-logs": "Audit Logs",
    "/settings": "Settings",
  };

  const currentPage = pageTitles[location.pathname] || "LandGuard";

  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <header className="navbar">
      {/* Left Section */}

      <div className="navbar-left">
        <div className="page-heading">
          <span>LandGuard Portal</span>

          <h2>{currentPage}</h2>
        </div>
      </div>

      {/* Right Section */}

      <div className="navbar-right">
        {/* Search */}

        <div className="navbar-search">
          <Search size={18} />

          <input type="text" placeholder="Search land records..." />

          <span className="search-shortcut">⌘ K</span>
        </div>

        {/* Date */}

        <div className="navbar-date">{today}</div>

        {/* Notifications */}

        <button className="notification-btn" aria-label="Notifications">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        {/* Admin Profile */}

        <div className="admin-profile">
          <div className="admin-avatar">AD</div>

          <div className="admin-info">
            <h4>Admin User</h4>
            <span>Administrator</span>
          </div>

          <ChevronDown size={16} />
        </div>
      </div>
    </header>
  );
}

export default Navbar;
