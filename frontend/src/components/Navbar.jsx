import { Bell, Search, UserCircle } from "lucide-react";

function Navbar() {
  return (
    <header className="navbar">

      <div>
        <h3>Examination Management</h3>
        <p>Manage your examination activities</p>
      </div>

      <div className="nav-right">

        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search..." />
        </div>

        <Bell size={22} />

        <div className="profile">
          <UserCircle size={35} />
          <div>
            <strong>Administrator</strong>
            <small>Admin</small>
          </div>
        </div>

      </div>

    </header>
  );
}

export default Navbar;