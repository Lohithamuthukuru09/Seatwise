import {
  LayoutDashboard,
  Users,
  Building2,
  BookOpen,
  Armchair,
  GraduationCap,
  Search,
  FileText
} from "lucide-react";

import { NavLink } from "react-router-dom";

function Sidebar() {

  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Students", path: "/students", icon: Users },
    { name: "Exam Halls", path: "/halls", icon: Building2 },
    { name: "Examinations", path: "/exams", icon: BookOpen },
    { name: "Seat Allocation", path: "/allocations", icon: Armchair },
    { name: "Seat Finder", path: "/seat-finder", icon: Search },
    { name: "Reports", path: "/reports", icon: FileText }
  ];

  return (

    <aside className="sidebar">

      <div className="logo">
        <GraduationCap size={30} />
        <h2>Seatwise</h2>
      </div>

      <p className="menu-title">MAIN MENU</p>

      <nav>

        {menuItems.map((item) => {

          const Icon = item.icon;

          return (

            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                isActive ? "menu-item active" : "menu-item"
              }
            >

              <Icon size={20} />

              <span>{item.name}</span>

            </NavLink>

          );

        })}

      </nav>

      <div className="sidebar-footer">

        <p>Smart Examination Management</p>

        <small>Seatwise v1.0</small>

      </div>

    </aside>

  );

}

export default Sidebar;