import { useEffect, useState } from "react";

function Attendance() {
    const [attendance, setAttendance] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [selectedDate, setSelectedDate] = useState("");
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
        employee_id: "",
        date: "",
        status: "Present"
    });

    const getToday = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const today = getToday();

    useEffect(() => {
        fetchAttendance();
        fetchEmployees();
    }, []);

    const fetchAttendance = async () => {
        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                "http://localhost:5000/api/attendance",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to fetch attendance");
                return;
            }

            setAttendance(Array.isArray(data) ? data : []);
            setError("");
        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    const fetchEmployees = async () => {
        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                "http://localhost:5000/api/employees",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to fetch employees");
                return;
            }

            setEmployees(Array.isArray(data) ? data : []);
        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setFormData({
            employee_id: "",
            date: selectedDate || "",
            status: "Present"
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setSearch(searchInput.trim());
    };

    const clearSearch = () => {
        setSearchInput("");
        setSearch("");
    };

    const handleAddAttendance = async (e) => {
        e.preventDefault();
        setError("");

        if (formData.date > today) {
            setError("Attendance cannot be marked for a future date");
            return;
        }

        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                "http://localhost:5000/api/attendance",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to mark attendance");
                return;
            }

            setAttendance((prevAttendance) => [
                data,
                ...prevAttendance
            ]);

            setSelectedDate(formData.date);
            resetForm();
            setShowForm(false);
        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    const filteredAttendance = attendance.filter((record) => {
        const matchesSearch =
            record.employee_name
                ?.toLowerCase()
                .includes(search.toLowerCase()) ||
            record.status
                ?.toLowerCase()
                .includes(search.toLowerCase());

        const recordDate = record.date
            ? record.date.split("T")[0]
            : "";

        const matchesDate =
            !selectedDate || recordDate === selectedDate;

        return matchesSearch && matchesDate;
    });

    const presentCount = filteredAttendance.filter(
        (record) => record.status === "Present"
    ).length;

    const absentCount = filteredAttendance.filter(
        (record) => record.status === "Absent"
    ).length;

    const lateCount = filteredAttendance.filter(
        (record) => record.status === "Late"
    ).length;

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">
                        Attendance
                    </h1>

                    <p className="page-subtitle">
                        Track daily employee attendance
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={() => {
                        resetForm();
                        setError("");
                        setShowForm(true);
                    }}
                >
                    + Mark Attendance
                </button>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">
                        Present
                    </div>

                    <div className="stat-value">
                        {presentCount}
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-label">
                        Absent
                    </div>

                    <div className="stat-value">
                        {absentCount}
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-label">
                        Late
                    </div>

                    <div className="stat-value">
                        {lateCount}
                    </div>
                </div>
            </div>

            <div className="filter-bar">
                <div className="form-group">
                    <label>
                        View Date
                    </label>

                    <input
                        type="date"
                        className="search-input"
                        value={selectedDate}
                        onChange={(e) =>
                            setSelectedDate(e.target.value)
                        }
                    />
                </div>

                <form
                    onSubmit={handleSearch}
                    style={{
                        display: "flex",
                        gap: "10px",
                        alignItems: "end",
                        flex: 1
                    }}
                >
                    <input
                        className="search-input"
                        type="text"
                        placeholder="Search employee or status..."
                        value={searchInput}
                        onChange={(e) =>
                            setSearchInput(e.target.value)
                        }
                    />

                    <button
                        type="submit"
                        className="primary-button"
                    >
                        Search
                    </button>

                    {(search || selectedDate) && (
                        <button
                            type="button"
                            className="secondary-button"
                            onClick={() => {
                                clearSearch();
                                setSelectedDate("");
                            }}
                        >
                            Clear
                        </button>
                    )}
                </form>
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredAttendance.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="3"
                                    style={{
                                        textAlign: "center",
                                        padding: "40px"
                                    }}
                                >
                                    No attendance records found
                                </td>
                            </tr>
                        ) : (
                            filteredAttendance.map((record) => (
                                <tr key={record.id}>
                                    <td>
                                        {record.employee_name ||
                                            `Employee #${record.employee_id}`}
                                    </td>

                                    <td>
                                        {record.date
                                            ? record.date.split("T")[0]
                                            : "-"}
                                    </td>

                                    <td>
                                        <span
                                            className={
                                                record.status === "Present"
                                                    ? "status status-active"
                                                    : record.status === "Absent"
                                                    ? "status status-inactive"
                                                    : "status"
                                            }
                                        >
                                            {record.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {showForm && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <div>
                                <h2>
                                    Mark Attendance
                                </h2>

                                <p>
                                    Record employee attendance
                                </p>
                            </div>

                            <button
                                className="modal-close"
                                onClick={() => {
                                    resetForm();
                                    setShowForm(false);
                                }}
                            >
                                
                            </button>
                        </div>

                        <form onSubmit={handleAddAttendance}>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>
                                        Employee
                                    </label>

                                    <select
                                        name="employee_id"
                                        value={formData.employee_id}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">
                                            Select Employee
                                        </option>

                                        {employees.map((employee) => (
                                            <option
                                                key={employee.id}
                                                value={employee.id}
                                            >
                                                {employee.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>
                                        Date
                                    </label>

                                    <input
                                        type="date"
                                        name="date"
                                        max={today}
                                        value={formData.date}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>
                                        Status
                                    </label>

                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                    >
                                        <option value="Present">
                                            Present
                                        </option>

                                        <option value="Absent">
                                            Absent
                                        </option>

                                        <option value="Late">
                                            Late
                                        </option>
                                    </select>
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={() => {
                                        resetForm();
                                        setShowForm(false);
                                    }}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-button"
                                >
                                    Mark Attendance
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Attendance;