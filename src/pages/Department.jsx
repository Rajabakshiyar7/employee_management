import { useEffect, useState } from "react";

function Department() {
    const [departments, setDepartments] = useState([]);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        description: ""
    });

    useEffect(() => {
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                "http://localhost:5000/api/departments",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to fetch departments");
                return;
            }

            setDepartments(Array.isArray(data) ? data : []);
            setError("");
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
            name: "",
            description: ""
        });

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

    const handleAddDepartment = async (e) => {
        e.preventDefault();
        setError("");

        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                "http://localhost:5000/api/departments",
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
                setError(data.message || "Failed to add department");
                return;
            }

            setDepartments((prevDepartments) => [
                data,
                ...prevDepartments
            ]);

            resetForm();
            setShowForm(false);
        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    const handleEditDepartment = (department) => {
        setError("");

        setFormData({
            name: department.name || "",
            description: department.description || ""
        });

        setEditingId(department.id);
        setShowForm(true);
    };

    const handleUpdateDepartment = async (e) => {
        e.preventDefault();
        setError("");

        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `http://localhost:5000/api/departments/${editingId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to update department");
                return;
            }

            setDepartments((prevDepartments) =>
                prevDepartments.map((department) =>
                    department.id === editingId
                        ? {
                              ...department,
                              name: formData.name,
                              description: formData.description
                          }
                        : department
                )
            );

            resetForm();
            setShowForm(false);
        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    const handleDeleteDepartment = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this department?"
        );

        if (!confirmed) {
            return;
        }

        setError("");

        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `http://localhost:5000/api/departments/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to delete department");
                return;
            }

            setDepartments((prevDepartments) =>
                prevDepartments.filter(
                    (department) => department.id !== id
                )
            );
        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    const filteredDepartments = departments.filter((department) =>
        department.name
            ?.toLowerCase()
            .includes(search.toLowerCase()) ||
        department.description
            ?.toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">
                        Departments
                    </h1>

                    <p className="page-subtitle">
                        Manage your organization's departments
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
                    + Add Department
                </button>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <form
                className="filter-bar"
                onSubmit={handleSearch}
            >
                <input
                    className="search-input"
                    type="text"
                    placeholder="Search by department name or description..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                />

                <button
                    type="submit"
                    className="primary-button"
                >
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

            {filteredDepartments.length === 0 ? (
                <div className="empty-state">
                    <h3 style={{ marginBottom: "8px", color: "#172033" }}>
                        No departments found
                    </h3>

                    <p>
                        {search
                            ? `No departments match "${search}".`
                            : "There are currently no departments to display."}
                    </p>
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Department Name</th>
                                <th>Description</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredDepartments.map((department) => (
                                <tr key={department.id}>
                                    <td>{department.id}</td>
                                    <td>{department.name}</td>
                                    <td>
                                        {department.description || "-"}
                                    </td>

                                    <td>
                                        <button
                                            className="edit-button"
                                            onClick={() =>
                                                handleEditDepartment(
                                                    department
                                                )
                                            }
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-button"
                                            style={{ marginLeft: "8px" }}
                                            onClick={() =>
                                                handleDeleteDepartment(
                                                    department.id
                                                )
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
                                        ? "Edit Department"
                                        : "Add Department"}
                                </h2>

                                <p>
                                    {editingId
                                        ? "Update department information"
                                        : "Create a new department"}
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

                        <form
                            onSubmit={
                                editingId
                                    ? handleUpdateDepartment
                                    : handleAddDepartment
                            }
                        >
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Department Name</label>

                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="e.g. IT"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Description</label>

                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder="Enter department description"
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
                                    {editingId
                                        ? "Save Changes"
                                        : "Add Department"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Department;