import { Link, useLocation } from "react-router-dom";

function Sidebar() {
    const location = useLocation();
    const user = JSON.parse(localStorage.getItem("user"));
    const role = user?.role;

    const menuItems = [
        { name: "Dashboard", path: "/dashboard", roles: ["Admin", "HR", "Employee"] },
        { name: "Employees", path: "/employees", roles: ["Admin", "HR"] },
        { name: "Departments", path: "/departments", roles: ["Admin", "HR"] },
        { name: "Attendance", path: "/attendance", roles: ["Admin", "HR", "Employee"] },
        { name: "Leaves", path: "/leaves", roles: ["Admin", "HR", "Employee"] },
        { name: "Salary", path: "/salary", roles: ["Admin", "HR"] },
        { name: "Reports", path: "/reports", roles: ["Admin", "HR"] }
    ];

    const visibleItems = menuItems.filter((item) =>
        item.roles.includes(role)
    );

    return (
        <aside className="sidebar">
            <div className="sidebar-title">
                Main Menu
            </div>

            <div className="sidebar-menu">
                {visibleItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`sidebar-link ${
                            location.pathname === item.path ? "active" : ""
                        }`}
                    >
                        {item.name}
                    </Link>
                ))}
            </div>
        </aside>
    );
}

export default Sidebar;