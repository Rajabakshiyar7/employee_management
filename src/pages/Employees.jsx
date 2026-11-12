import { useEffect, useState } from "react";

function Employees() {
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        department: "",
        position: "",
        salary: "",
        joining_date: "",
        status: "Active"
    });

    useEffect(() => {
        fetchEmployees();
        fetchDepartments();
    }, []);

    const fetchEmployees = async () => {
        const token = localStorage.getItem("token");

        try {
            const response = await fetch("http://localhost:5000/api/employees", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to fetch employees");
                return;
            }

            setEmployees(Array.isArray(data) ? data : []);
            setError("");
        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    const fetchDepartments = async () => {
        const token = localStorage.getItem("token");

        try {
            const response = await fetch("http://localhost:5000/api/departments", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to fetch departments");
                return;
            }

            setDepartments(Array.isArray(data) ? data : []);
        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });

        setFieldErrors({
            ...fieldErrors,
            [name]: ""
        });

        setError("");
    };

    const validateForm = () => {
        const errors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^\d{10}$/;
        const salary = Number(formData.salary);

        if (!formData.name.trim()) {
            errors.name = "Full name is required";
        }

        if (!formData.email.trim()) {
            errors.email = "Email is required";
        } else if (!emailRegex.test(formData.email.trim())) {
            errors.email = "Enter a valid email address";
        }

        if (!formData.phone.trim()) {
            errors.phone = "Phone number is required";
        } else if (!phoneRegex.test(formData.phone.trim())) {
            errors.phone = "Phone number must be exactly 10 digits";
        }

        if (!formData.department) {
            errors.department = "Please select a department";
        }

        if (!formData.position.trim()) {
            errors.position = "Position is required";
        }

        if (!formData.salary) {
            errors.salary = "Salary is required";
        } else if (salary < 1000 || salary > 100000) {
            errors.salary = "Salary must be between ₹1,000 and ₹1,00,000";
        }

        setFieldErrors(errors);

        return Object.keys(errors).length === 0;
    };

    const resetForm = () => {
        setFormData({
            name: "",
            email: "",
            phone: "",
            department: "",
            position: "",
            salary: "",
            joining_date: "",
            status: "Active"
        });

        setFieldErrors({});
        setError("");
        setEditingId(null);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setSearch(searchInput.trim());
    };

    const clearSearch = () => {
        setSearchInput("");
        setSearch("");
    };

    const handleAddEmployee = async (e) => {
        e.preventDefault();
        setError("");

        if (!validateForm()) {
            return;
        }

        const token = localStorage.getItem("token");

        try {
            const response = await fetch("http://localhost:5000/api/employees", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    department: formData.department,
                    position: formData.position,
                    salary: Number(formData.salary),
                    joining_date: formData.joining_date || null,
                    status: formData.status
                })
            });

            const data = await response.json();

            if (!response.ok) {
                if (
                    data.field === "email" ||
                    data.message?.toLowerCase().includes("email")
                ) {
                    setError("Email is already taken");
                } else {
                    setError(data.message || "Email is Already Taken");
                }

                return;
            }

            setEmployees((prevEmployees) => [
                ...prevEmployees,
                data
            ]);

            resetForm();
            setShowForm(false);
        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    const handleEditEmployee = (employee) => {
        setError("");
        setFieldErrors({});

        setFormData({
            name: employee.name || "",
            email: employee.email || "",
            phone: employee.phone || "",
            department: employee.department || "",
            position: employee.position || "",
            salary: employee.salary || "",
            joining_date: employee.joining_date
                ? employee.joining_date.split("T")[0]
                : "",
            status: employee.status || "Active"
        });

        setEditingId(employee.id);
        setShowForm(true);
    };

    const handleUpdateEmployee = async (e) => {
        e.preventDefault();
        setError("");

        if (!validateForm()) {
            return;
        }

        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `http://localhost:5000/api/employees/${editingId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        name: formData.name,
                        email: formData.email,
                        phone: formData.phone,
                        department: formData.department,
                        position: formData.position,
                        salary: Number(formData.salary),
                        joining_date: formData.joining_date || null,
                        status: formData.status
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                if (
                    data.field === "email" ||
                    data.message?.toLowerCase().includes("email")
                ) {
                    setError("Email is already taken");
                } else if (data.field) {
                    setFieldErrors((prev) => ({
                        ...prev,
                        [data.field]: data.message
                    }));
                } else {
                    setError(data.message || "Failed to update employee");
                }

                return;
            }

            setEmployees((prevEmployees) =>
                prevEmployees.map((employee) =>
                    employee.id === editingId
                        ? {
                              ...employee,
                              name: formData.name,
                              email: formData.email,
                              phone: formData.phone,
                              department: formData.department,
                              position: formData.position,
                              salary: formData.salary,
                              joining_date: formData.joining_date,
                              status: formData.status
                          }
                        : employee
                )
            );

            resetForm();
            setShowForm(false);
        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    const handleDeleteEmployee = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this employee?"
        );

        if (!confirmed) {
            return;
        }

        setError("");

        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `http://localhost:5000/api/employees/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to delete employee");
                return;
            }

            setEmployees((prevEmployees) =>
                prevEmployees.filter(
                    (employee) => employee.id !== id
                )
            );
        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    const filteredEmployees = employees.filter((employee) =>
        employee.name?.toLowerCase().includes(search.toLowerCase()) ||
        employee.email?.toLowerCase().includes(search.toLowerCase()) ||
        employee.department?.toLowerCase().includes(search.toLowerCase()) ||
        employee.position?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Employees</h1>
                    <p className="page-subtitle">
                        Manage your organization's employees
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                    }}
                >
                    + Add Employee
                </button>
            </div>

            {error && !showForm && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <form className="filter-bar" onSubmit={handleSearch}>
                <input
                    className="search-input"
                    type="text"
                    placeholder="Search by name, email, department or position..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                />

                <button type="submit" className="primary-button">
                    Search
                </button>

                {search && (
                    <button
                        type="button"
                        className="secondary-button"
                        onClick={clearSearch}
                    >
                        Clear
                    </button>
                )}
            </form>

            {filteredEmployees.length === 0 ? (
                <div className="empty-state">
                    <h3 style={{ marginBottom: "8px", color: "#172033" }}>
                        No employees found
                    </h3>

                    <p>
                        {search
                            ? `No employees match "${search}".`
                            : "There are currently no employees to display."}
                    </p>
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Department</th>
                                <th>Position</th>
                                <th>Salary</th>
                                <th>Joining Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredEmployees.map((employee) => (
                                <tr key={employee.id}>
                                    <td>{employee.id}</td>
                                    <td>{employee.name}</td>
                                    <td>{employee.email}</td>
                                    <td>{employee.phone || "-"}</td>
                                    <td>{employee.department || "-"}</td>
                                    <td>{employee.position || "-"}</td>
                                    <td>{employee.salary || "-"}</td>
                                    <td>
                                        {employee.joining_date
                                            ? employee.joining_date.split("T")[0]
                                            : "-"}
                                    </td>
                                    <td>
                                        <span
                                            className={
                                                employee.status === "Active"
                                                    ? "status status-active"
                                                    : "status status-inactive"
                                            }
                                        >
                                            {employee.status}
                                        </span>
                                    </td>

                                    <td>
                                        <button
                                            className="edit-button"
                                            onClick={() =>
                                                handleEditEmployee(employee)
                                            }
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-button"
                                            style={{ marginLeft: "8px" }}
                                            onClick={() =>
                                                handleDeleteEmployee(employee.id)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showForm && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <div>
                                <h2>
                                    {editingId
                                        ? "Edit Employee"
                                        : "Add Employee"}
                                </h2>

                                <p>
                                    {editingId
                                        ? "Update employee information"
                                        : "Create a new employee record"}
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

                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}

                        <form
                            onSubmit={
                                editingId
                                    ? handleUpdateEmployee
                                    : handleAddEmployee
                            }
                        >
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Full Name</label>

                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Enter full name"
                                        required
                                    />

                                    {fieldErrors.name && (
                                        <div className="field-error">
                                            {fieldErrors.name}
                                        </div>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Email</label>

                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="Enter email"
                                        required
                                    />

                                    {fieldErrors.email && (
                                        <div className="field-error">
                                            {fieldErrors.email}
                                        </div>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Phone</label>

                                    <input
                                        type="text"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="Enter 10 digit phone number"
                                        maxLength="10"
                                    />

                                    {fieldErrors.phone && (
                                        <div className="field-error">
                                            {fieldErrors.phone}
                                        </div>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Department</label>

                                    <select
                                        name="department"
                                        value={formData.department}
                                        onChange={handleChange}
                                    >
                                        <option value="">
                                            Select Department
                                        </option>

                                        {departments.map((department) => (
                                            <option
                                                key={department.id}
                                                value={department.name}
                                            >
                                                {department.name}
                                            </option>
                                        ))}
                                    </select>

                                    {fieldErrors.department && (
                                        <div className="field-error">
                                            {fieldErrors.department}
                                        </div>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Position</label>

                                    <input
                                        type="text"
                                        name="position"
                                        value={formData.position}
                                        onChange={handleChange}
                                        placeholder="e.g. Software Developer"
                                    />

                                    {fieldErrors.position && (
                                        <div className="field-error">
                                            {fieldErrors.position}
                                        </div>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Salary</label>

                                    <input
                                        type="number"
                                        name="salary"
                                        value={formData.salary}
                                        onChange={handleChange}
                                        placeholder="Enter salary"
                                        min="1000"
                                        max="100000"
                                    />

                                    {fieldErrors.salary && (
                                        <div className="field-error">
                                            {fieldErrors.salary}
                                        </div>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Joining Date</label>

                                    <input
                                        type="date"
                                        name="joining_date"
                                        value={formData.joining_date}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Status</label>

                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                    >
                                        <option value="Active">
                                            Active
                                        </option>

                                        <option value="Inactive">
                                            Inactive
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
                                    {editingId
                                        ? "Save Changes"
                                        : "Add Employee"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Employees;