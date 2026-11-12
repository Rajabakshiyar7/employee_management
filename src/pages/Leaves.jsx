import { useEffect, useState } from "react";

function Leaves() {
    const [leaves, setLeaves] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
        employee_id: "",
        leave_type: "Casual Leave",
        start_date: "",
        end_date: "",
        reason: ""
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
        fetchLeaves();
        fetchEmployees();
    }, []);

    const fetchLeaves = async () => {
        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                "http://localhost:5000/api/leave",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to fetch leave requests");
                return;
            }

            setLeaves(Array.isArray(data) ? data : []);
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
        const { name, value } = e.target;

        if (name === "start_date") {
            setFormData((prev) => ({
                ...prev,
                start_date: value,
                end_date:
                    prev.end_date && prev.end_date < value
                        ? ""
                        : prev.end_date
            }));

            return;
        }

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const resetForm = () => {
        setFormData({
            employee_id: "",
            leave_type: "Casual Leave",
            start_date: "",
            end_date: "",
            reason: ""
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setSearch(searchInput.trim());
    };

    const clearFilters = () => {
        setSearchInput("");
        setSearch("");
        setStatusFilter("");
    };

    const handleSubmitLeave = async (e) => {
        e.preventDefault();
        setError("");

        if (formData.start_date < today) {
            setError("Start date cannot be in the past");
            return;
        }

        if (formData.end_date < today) {
            setError("End date cannot be in the past");
            return;
        }

        if (formData.end_date < formData.start_date) {
            setError("End date cannot be before start date");
            return;
        }

        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                "http://localhost:5000/api/leave",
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
                setError(data.message || "Failed to submit leave request");
                return;
            }

            setLeaves((prevLeaves) => [
                data,
                ...prevLeaves
            ]);

            resetForm();
            setShowForm(false);
        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    const handleStatusUpdate = async (id, status) => {
        setError("");

        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `http://localhost:5000/api/leave/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        status
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to update leave request");
                return;
            }

            setLeaves((prevLeaves) =>
                prevLeaves.map((leave) =>
                    leave.id === id
                        ? {
                              ...leave,
                              status
                          }
                        : leave
                )
            );
        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    const filteredLeaves = leaves.filter((leave) => {
        const matchesSearch =
            leave.employee_name
                ?.toLowerCase()
                .includes(search.toLowerCase()) ||
            leave.leave_type
                ?.toLowerCase()
                .includes(search.toLowerCase()) ||
            leave.reason
                ?.toLowerCase()
                .includes(search.toLowerCase());

        const matchesStatus =
            !statusFilter ||
            leave.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const pendingCount = leaves.filter(
        (leave) => leave.status === "Pending"
    ).length;

    const approvedCount = leaves.filter(
        (leave) => leave.status === "Approved"
    ).length;

    const rejectedCount = leaves.filter(
        (leave) => leave.status === "Rejected"
    ).length;

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">
                        Leave Management
                    </h1>

                    <p className="page-subtitle">
                        Manage employee leave requests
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
                    + Request Leave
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
                        Pending
                    </div>

                    <div className="stat-value">
                        {pendingCount}
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-label">
                        Approved
                    </div>

                    <div className="stat-value">
                        {approvedCount}
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-label">
                        Rejected
                    </div>

                    <div className="stat-value">
                        {rejectedCount}
                    </div>
                </div>
            </div>

            <div className="filter-bar">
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
                        placeholder="Search employee, leave type or reason..."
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
                </form>

                <select
                    className="search-input"
                    value={statusFilter}
                    onChange={(e) =>
                        setStatusFilter(e.target.value)
                    }
                >
                    <option value="">
                        All Status
                    </option>

                    <option value="Pending">
                        Pending
                    </option>

                    <option value="Approved">
                        Approved
                    </option>

                    <option value="Rejected">
                        Rejected
                    </option>
                </select>

                {(search || statusFilter) && (
                    <button
                        className="secondary-button"
                        onClick={clearFilters}
                    >
                        Clear
                    </button>
                )}
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>Leave Type</th>
                            <th>Start Date</th>
                            <th>End Date</th>
                            <th>Reason</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredLeaves.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="7"
                                    style={{
                                        textAlign: "center",
                                        padding: "40px"
                                    }}
                                >
                                    No leave requests found
                                </td>
                            </tr>
                        ) : (
                            filteredLeaves.map((leave) => (
                                <tr key={leave.id}>
                                    <td>
                                        {leave.employee_name ||
                                            `Employee #${leave.employee_id}`}
                                    </td>

                                    <td>
                                        {leave.leave_type}
                                    </td>

                                    <td>
                                        {leave.start_date
                                            ? leave.start_date.split("T")[0]
                                            : "-"}
                                    </td>

                                    <td>
                                        {leave.end_date
                                            ? leave.end_date.split("T")[0]
                                            : "-"}
                                    </td>

                                    <td>
                                        {leave.reason || "-"}
                                    </td>

                                    <td>
                                        <span
                                            className={
                                                leave.status === "Approved"
                                                    ? "status status-active"
                                                    : leave.status === "Rejected"
                                                    ? "status status-inactive"
                                                    : "status"
                                            }
                                        >
                                            {leave.status}
                                        </span>
                                    </td>

                                    <td>
                                        {leave.status === "Pending" ? (
                                            <div
                                                style={{
                                                    display: "flex",
                                                    gap: "8px"
                                                }}
                                            >
                                                <button
                                                    className="primary-button"
                                                    onClick={() =>
                                                        handleStatusUpdate(
                                                            leave.id,
                                                            "Approved"
                                                        )
                                                    }
                                                >
                                                    Approve
                                                </button>

                                                <button
                                                    className="secondary-button"
                                                    onClick={() =>
                                                        handleStatusUpdate(
                                                            leave.id,
                                                            "Rejected"
                                                        )
                                                    }
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        ) : (
                                            "-"
                                        )}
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
                                    Request Leave
                                </h2>

                                <p>
                                    Submit a new employee leave request
                                </p>
                            </div>

                            <button
                                className="modal-close"
                                onClick={() => {
                                    resetForm();
                                    setShowForm(false);
                                }}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmitLeave}>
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
                                        Leave Type
                                    </label>

                                    <select
                                        name="leave_type"
                                        value={formData.leave_type}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="Casual Leave">
                                            Casual Leave
                                        </option>

                                        <option value="Sick Leave">
                                            Sick Leave
                                        </option>

                                        <option value="Annual Leave">
                                            Annual Leave
                                        </option>

                                        <option value="Emergency Leave">
                                            Emergency Leave
                                        </option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>
                                        Start Date
                                    </label>

                                    <input
                                        type="date"
                                        name="start_date"
                                        min={today}
                                        value={formData.start_date}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>
                                        End Date
                                    </label>

                                    <input
                                        type="date"
                                        name="end_date"
                                        min={formData.start_date || today}
                                        value={formData.end_date}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div
                                    className="form-group"
                                    style={{
                                        gridColumn: "1 / -1"
                                    }}
                                >
                                    <label>
                                        Reason
                                    </label>

                                    <textarea
                                        name="reason"
                                        value={formData.reason}
                                        onChange={handleChange}
                                        placeholder="Enter reason for leave"
                                        rows="4"
                                    />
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
                                    Submit Request
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Leaves;