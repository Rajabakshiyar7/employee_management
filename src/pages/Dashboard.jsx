import { useEffect, useState } from "react";

function Dashboard() {
    const [stats, setStats] = useState({
        totalEmployees: 0,
        activeEmployees: 0,
        departments: 0,
        pendingLeaveRequests: 0
    });

    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            const token = localStorage.getItem("token");

            try {
                const response = await fetch(
                    "http://localhost:5000/api/dashboard",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    setError(data.message || "Failed to load dashboard");
                    return;
                }

                setStats(data);
            } catch (error) {
                setError("Unable to connect to server");
            }
        };

        fetchDashboard();
    }, []);

    return (
        <div>

            <div className="page-header">
                <div>
                    <h1 className="page-title">
                        Dashboard
                    </h1>

                    <p className="page-subtitle">
                        Overview of your employee management system
                    </p>
                </div>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <div className="card-container">

                <div className="card">
                    <div className="card-title">
                        Total Employees
                    </div>

                    <div className="card-value">
                        {stats.totalEmployees}
                    </div>
                </div>

                <div className="card">
                    <div className="card-title">
                        Active Employees
                    </div>

                    <div className="card-value">
                        {stats.activeEmployees}
                    </div>
                </div>

                <div className="card">
                    <div className="card-title">
                        Departments
                    </div>

                    <div className="card-value">
                        {stats.departments}
                    </div>
                </div>

                <div className="card">
                    <div className="card-title">
                        Pending Leave Requests
                    </div>

                    <div className="card-value">
                        {stats.pendingLeaveRequests}
                    </div>
                </div>

            </div>

            <div className="content-box">

                <h2 style={{
                    marginBottom: "8px",
                    fontSize: "20px"
                }}>
                    Employee Management
                </h2>

                <p style={{
                    color: "#64748b",
                    fontSize: "14px"
                }}>
                    Manage employees, departments, attendance,
                    leave requests and salary information from the
                    navigation menu.
                </p>

            </div>

        </div>
    );
}

export default Dashboard;