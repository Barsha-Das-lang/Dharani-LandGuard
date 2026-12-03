import {
  Landmark,
  LayoutDashboard,
  Users,
  Map,
  FileText,
  ShieldAlert,
  Bell,
  Scale,
  History,
  Settings,
} from "lucide-react";

import { NavLink } from "react-router-dom";

import "./Sidebar.css";

function Sidebar() {
  const menuItems = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard,
    },
    {
      name: "Landowners",
      path: "/owners",
      icon: Users,
    },
    {
      name: "Land Records",
      path: "/land-records",
      icon: Map,
    },
    {
      name: "Mutation Applications",
      path: "/mutations",
      icon: FileText,
    },
    {
      name: "Risk Monitoring",
      path: "/risk-monitoring",
      icon: ShieldAlert,
    },
    {
      name: "Alerts & Notifications",
      path: "/alerts",
      icon: Bell,
    },
    {
      name: "Dispute Management",
      path: "/disputes",
      icon: Scale,
    },
    {
      name: "Audit Logs",
      path: "/audit-logs",
      icon: History,
    },
  ];

  return (
    <aside className="sidebar">
      {/* Logo Section */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Landmark size={27} />
        </div>

        <div>
          <h2>LANDGUARD</h2>
          <span>LAND ADMINISTRATION</span>
        </div>
      </div>

      {/* Navigation Section */}
      <div className="sidebar-menu">
        <p className="menu-heading">MAIN MENU</p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              to={item.path}
              key={item.name}
              end={item.path === "/"}
              className={({ isActive }) =>
                isActive ? "menu-item active" : "menu-item"
              }
            >
              <Icon size={19} />

              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </div>

      {/* Bottom Section */}
      <div className="sidebar-bottom">
        <NavLink to="/settings" className="menu-item">
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>

        <div className="sidebar-footer">
          <p>LANDGUARD PORTAL</p>
          <span>Smart Land Monitoring System</span>
          <span>Version 1.0</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
