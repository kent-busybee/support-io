const AdminSidebar = ({ activeView, onChangeView, onLogout }) => {
  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-branding">
        <p className="admin-sidebar-label">Control Center</p>
        <h1 className="admin-sidebar-title">MBB AI Admin Panel</h1>
      </div>

      <nav className="admin-sidebar-nav" aria-label="Admin navigation">
        <button
          type="button"
          className={`admin-sidebar-link ${activeView === "providers" ? "is-active" : ""}`}
          onClick={() => onChangeView("providers")}
        >
          AI Providers
        </button>
      </nav>

      <button
        type="button"
        className="admin-sidebar-logout"
        onClick={onLogout}
      >
        Logout
      </button>
    </aside>
  );
};

export default AdminSidebar;
