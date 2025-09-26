// src/components/Sidebar.jsx
import React, { useEffect, useState } from "react";
import { Nav } from "react-bootstrap";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaHome,
  FaUsers,
  FaTasks,
  FaClipboardList,
  FaSignOutAlt,
  FaBell,
} from "react-icons/fa";
import { useUser } from "../context/UserContext";

const Sidebar = ({ onClose, isMobile }) => {
  const { user, setUser } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ State for notification count
  const [notificationCount, setNotificationCount] = useState(0);

  // ✅ Fetch notifications from backend
  useEffect(() => {
    const fetchNotifications = async () => {
      if (!user?.UserId) return;

      try {
        const res = await fetch(`http://localhost:5000/notifications/${user.UserId}`);
        const data = await res.json();

        if (res.ok) {
          setNotificationCount(data.unreadCount);
        } else {
          console.error("Error fetching notifications:", data.message);
        }
      } catch (err) {
        console.error("Fetch failed:", err);
      }
    };

    fetchNotifications();

    // 🔁 Optional: refresh every 30s
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Wrapper with badge
  const NotificationIcon = (
    <div style={{ position: "relative", display: "inline-block" }}>
      <FaBell />
      {notificationCount > 0 && (
        <span
          style={{
            position: "absolute",
            top: "-6px",
            right: "-8px",
            background: "red",
            color: "white",
            borderRadius: "50%",
            padding: "2px 6px",
            fontSize: "0.7rem",
            fontWeight: "bold",
          }}
        >
          {notificationCount}
        </span>
      )}
    </div>
  );

  // ✅ Admin menu
  const adminMenu = [
    { id: "dashboard", label: "Dashboard", icon: <FaHome />, path: "/dashboard" },
    { id: "team-tasks", label: "Team Members", icon: <FaUsers />, path: "/team-tasks" },
    { id: "tasks", label: "Tasks", icon: <FaTasks />, path: "/tasks" },
    { id: "notification", label: "Notifications", icon: NotificationIcon, path: "/notifications" },
  ];

  // ✅ Member menu
  const memberMenu = [
    { id: "member-dashboard", label: "Dashboard", icon: <FaHome />, path: "/member-dashboard" },
    { id: "my-tasks", label: "My Tasks", icon: <FaClipboardList />, path: "/my-tasks" },
    { id: "notification", label: "Notifications", icon: NotificationIcon, path: "/notifications" },
  ];

  // ✅ Logout handler
  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/");
  };

  // ✅ Common menu
  const commonMenu = [{ id: "logout", label: "Logout", icon: <FaSignOutAlt />, action: handleLogout }];

  // ✅ Normalize role
  const role = user?.Role?.toLowerCase();
  const menuItems = role === "admin" ? [...adminMenu, ...commonMenu] : [...memberMenu, ...commonMenu];

  const initial = user?.FullName
    ? user.FullName.charAt(0).toUpperCase()
    : user?.UserName?.charAt(0).toUpperCase() || "U";

  return (
    <div className="sidebar d-flex flex-column" style={{ width: "250px", height: "100vh", position: "fixed" }}>
      {/* User Info */}
      <div className="p-4 border-bottom text-center">
        <div
          className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-2"
          style={{
            width: "60px",
            height: "60px",
            fontSize: "1.8rem",
            fontWeight: "bold",
            background: "var(--red)",
            color: "#fff",
          }}
        >
          {initial}
        </div>
        <h6 className="mb-0" style={{ color: "var(--ink)" }}>
          {user?.FullName || "Unknown User"}
        </h6>
        <small className="text-muted">{user?.UserName || "username@exam.com"}</small>
      </div>

      {/* Menu Items */}
      <Nav className="flex-column mt-3 sidebar-nav">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <div
              key={item.id}
              className={`nav-item ${isActive ? "active" : ""}`}
              onClick={() => {
                if (item.action) {
                  item.action();
                } else {
                  navigate(item.path);
                }
                if (isMobile && typeof onClose === "function") {
                  onClose();
                }
              }}
              role="button"
              style={{ display: "flex", alignItems: "center" }}
            >
              <span className="me-2">{item.icon}</span>
              {item.label}
            </div>
          );
        })}
      </Nav>
    </div>
  );
};

export default Sidebar;
