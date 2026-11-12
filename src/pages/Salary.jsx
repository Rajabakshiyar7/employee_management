import { useEffect, useState } from "react";

function Salary() {
    const [salaries, setSalaries] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        employee_id: "",
        month: "",
        amount: "",
        payment_status: "Pending"
    });

    const fetchSalaries = async () => {
        try {
            const token = localStorage.getItem("token");

            const response = await fetch("http://localhost:5000/api/salaries", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch salaries");
            }

            setSalaries(data);
        } catch (err) {
            setError(err.message);
        }
    };

    const fetchEmployees = async () => {
        try {
            const token = localStorage.getItem("token");

            const response = await fetch("http://localhost:5000/api/employees", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch employees");
            }

            setEmployees(data);
        } catch (err) {
            setError(err.message);
        }
    };

    useEffect(() => {
        fetchSalaries();
        fetchEmployees();
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        setSearch(searchInput);
    };

    const clearFilters = () => {
        setSearchInput("");
        setSearch("");
        setStatusFilter("");
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const token = localStorage.getItem("token");

            const response = await fetch("http://localhost:5000/api/salaries", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to add salary");
            }

            setSalaries([data, ...salaries]);

            setFormData({
                employee_id: "",
                month: "",
                amount: "",
                payment_status: "Pending"
            });

            setShowForm(false);
        } catch (err) {
            setError(err.message);
        }
    };

    const updatePaymentStatus = async (id, status) => {
        try {
            const token = localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:5000/api/salaries/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        payment_status: status
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update payment status");
            }

            setSalaries(
                salaries.map((salary) =>
                    salary.id === id
                        ? {
                              ...salary,
                              payment_status: status
                          }
                        : salary
                )
            );
        } catch (err) {
            setError(err.message);
        }
    };

    const filteredSalaries = salaries.filter((salary) => {
        const matchesSearch =
            salary.employee_name
                ?.toLowerCase()
                .includes(search.toLowerCase()) ||
            salary.month
                ?.toLowerCase()
                .includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "" ||
            salary.payment_status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const pendingCount = salaries.filter(
        (salary) => salary.payment_status === "Pending"
    ).length;

    const paidCount = salaries.filter(
        (salary) => salary.payment_status === "Paid"
    ).length;

    const totalAmount = salaries.reduce(
        (total, salary) => total + Number(salary.amount),
        0
    );

    return (
        <div className="page">
            <div className="page-header">
                <div>
                    <h1>Salary</h1>
                    <p>Manage employee salary payments</p>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={() => setShowForm(true)}
                >
                    + Add Salary
                </button>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Total Payroll</div>
                    <div className="stat-value">
                        ₹{totalAmount.toLocaleString("en-IN")}
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-label">Pending Payments</div>
                    <div className="stat-value">
                        {pendingCount}
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-label">Paid Payments</div>
                    <div className="stat-value">
                        {paidCount}
                    </div>
                </div>
            </div>

            <div className="filter-bar">
                <form onSubmit={handleSearch}>
                    <div className="form-group">
                        <label>Search</label>
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Employee or month"
                            value={searchInput}
                            onChange={(e) =>
                                setSearchInput(e.target.value)
                            }
                        />
                    </div>

                    <div className="form-group">
                        <label>Status</label>
                        <select
                            value={statusFilter}
                            onChange={(e) =>
                                setStatusFilter(e.target.value)
                            }
                        >
                            <option value="">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="Paid">Paid</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                    >
                        Search
                    </button>

                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={clearFilters}
                    >
                        Clear
                    </button>
                </form>
            </div>

            <div className="table-card">
                <table>
                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>Month</th>
                            <th>Amount</th>
                            <th>Payment Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredSalaries.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="empty-state">
                                    No salary records found
                                </td>
                            </tr>
                        ) : (
                            filteredSalaries.map((salary) => (
                                <tr key={salary.id}>
                                    <td>{salary.employee_name}</td>
                                    <td>{salary.month}</td>
                                    <td>
                                        ₹{Number(salary.amount).toLocaleString("en-IN")}
                                    </td>
                                    <td>
                                        <span
                                            className={`status-badge ${
                                                salary.payment_status === "Paid"
                                                    ? "status-approved"
                                                    : "status-pending"
                                            }`}
                                        >
                                            {salary.payment_status}
                                        </span>
                                    </td>
                                    <td>
                                        {salary.payment_status === "Pending" && (
                                            <button
                                                className="btn btn-success"
                                                onClick={() =>
                                                    updatePaymentStatus(
                                                        salary.id,
                                                        "Paid"
                                                    )
                                                }
                                            >
                                                Mark Paid
                                            </button>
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
                            <h2>Add Salary</h2>

                            <button
                                className="modal-close"
                                onClick={() => setShowForm(false)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Employee</label>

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
                                    <label>Month</label>

                                    <input
                                        type="month"
                                        name="month"
                                        value={formData.month}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Amount</label>

                                    <input
                                        type="number"
                                        name="amount"
                                        value={formData.amount}
                                        onChange={handleChange}
                                        placeholder="Enter salary amount"
                                        min="0"
                                        step="0.01"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Payment Status</label>

                                    <select
                                        name="payment_status"
                                        value={formData.payment_status}
                                        onChange={handleChange}
                                    >
                                        <option value="Pending">
                                            Pending
                                        </option>
                                        <option value="Paid">
                                            Paid
                                        </option>
                                    </select>
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                >
                                    Add Salary
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Salary;