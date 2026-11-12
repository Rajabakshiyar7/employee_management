import { useNavigate } from "react-router-dom";

function Navbar() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const user = JSON.parse(localStorage.getItem("user"));

    return (
        <nav className="navbar">
            <div className="navbar-title">
                Employee Management System
            </div>

            <div className="navbar-right">
                <span className="navbar-user">
                    {user?.name || "Admin"}
                </span>

                <button
                    className="navbar-logout"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </div>
        </nav>
    );
}

export default Navbar;