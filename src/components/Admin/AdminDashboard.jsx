import { useEffect, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminProvidersList from "./AdminProvidersList";
import "./AdminDashboard.css";

const AdminDashboard = ({ token, onLogout }) => {
  const [activeView, setActiveView] = useState("providers");
  const [authToken, setAuthToken] = useState(token || localStorage.getItem("token") || "");

  useEffect(() => {
    setAuthToken(token || localStorage.getItem("token") || "");
  }, [token]);

  return (
    <div className="admin-dashboard-shell">
      <AdminSidebar
        activeView={activeView}
        onChangeView={setActiveView}
        onLogout={onLogout}
      />

      <main className="admin-dashboard-main" aria-live="polite">
        {activeView === "providers" && <AdminProvidersList token={authToken} />}
      </main>
    </div>
  );
};

export default AdminDashboard;
