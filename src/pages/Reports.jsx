import { useEffect, useState } from "react";
import * as XLSX from "xlsx";

function Reports() {
    const [employees, setEmployees] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [salaries, setSalaries] = useState([]);
    const [activeReport, setActiveReport] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const token = localStorage.getItem("token");

                const headers = {
                    Authorization: `Bearer ${token}`
                };

                const [
                    employeesResponse,
                    attendanceResponse,
                    leavesResponse,
                    salariesResponse
                ] = await Promise.all([
                    fetch("http://localhost:5000/api/employees", {
                        headers
                    }),
                    fetch("http://localhost:5000/api/attendance", {
                        headers
                    }),
                    fetch("http://localhost:5000/api/leave", {
                        headers
                    }),
                    fetch("http://localhost:5000/api/salaries", {
                        headers
                    })
                ]);

                const employeesData = await employeesResponse.json();
                const attendanceData = await attendanceResponse.json();
                const leavesData = await leavesResponse.json();
                const salariesData = await salariesResponse.json();

                if (!employeesResponse.ok) {
                    throw new Error(
                        employeesData.message || "Failed to fetch employees"
                    );
                }

                if (!attendanceResponse.ok) {
                    throw new Error(
                        attendanceData.message || "Failed to fetch attendance"
                    );
                }

                if (!leavesResponse.ok) {
                    throw new Error(
                        leavesData.message || "Failed to fetch leaves"
                    );
                }

                if (!salariesResponse.ok) {
                    throw new Error(
                        salariesData.message || "Failed to fetch salaries"
                    );
                }

                setEmployees(employeesData);
                setAttendance(attendanceData);
                setLeaves(leavesData);
                setSalaries(salariesData);
            } catch (err) {
                setError(err.message);
            }
        };

        fetchReports();
    }, []);

    const downloadReport = (type) => {
        let data = [];
        let fileName = "";

        if (type === "employees") {
            data = employees.map((employee) => ({
                Name: employee.name,
                Email: employee.email,
                Phone: employee.phone || "-",
                Department: employee.department || "-",
                Position: employee.position || "-",
                Salary: employee.salary || "-",
                "Joining Date": employee.joining_date
                    ? employee.joining_date.split("T")[0]
                    : "-",
                Status: employee.status
            }));

            fileName = "Employee_Report.xlsx";
        }

        if (type === "attendance") {
            data = attendance.map((record) => ({
                Employee: record.employee_name,
                Date: record.date,
                Status: record.status
            }));

            fileName = "Attendance_Report.xlsx";
        }

        if (type === "leaves") {
            data = leaves.map((leave) => ({
                Employee: leave.employee_name,
                "Leave Type": leave.leave_type,
                "Start Date": leave.start_date,
                "End Date": leave.end_date,
                Reason: leave.reason || "-",
                Status: leave.status
            }));

            fileName = "Leave_Report.xlsx";
        }

        if (type === "salaries") {
            data = salaries.map((salary) => ({
                Employee: salary.employee_name,
                Month: salary.month,
                Amount: salary.amount,
                "Payment Status": salary.payment_status
            }));

            fileName = "Salary_Report.xlsx";
        }

        if (data.length === 0) {
            setError("No data available to download");
            return;
        }

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Report"
        );

        XLSX.writeFile(workbook, fileName);
    };

    const renderReport = () => {
        if (activeReport === "employees") {
            return (
                <div className="table-card">
                    <div className="report-header">
                        <div>
                            <h2>Employee Report</h2>
                            <span>{employees.length} employees</span>
                        </div>

                        <button
                            className="primary-button"
                            onClick={() => downloadReport("employees")}
                        >
                            Download Excel
                        </button>
                    </div>

                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Department</th>
                                <th>Position</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {employees.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="empty-state">
                                        No employee records found
                                    </td>
                                </tr>
                            ) : (
                                employees.map((employee) => (
                                    <tr key={employee.id}>
                                        <td>{employee.name}</td>
                                        <td>{employee.email}</td>
                                        <td>{employee.department || "-"}</td>
                                        <td>{employee.position || "-"}</td>
                                        <td>
                                            <span
                                                className={`status-badge ${
                                                    employee.status === "Active"
                                                        ? "status-approved"
                                                        : "status-rejected"
                                                }`}
                                            >
                                                {employee.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            );
        }

        if (activeReport === "attendance") {
            return (
                <div className="table-card">
                    <div className="report-header">
                        <div>
                            <h2>Attendance Report</h2>
                            <span>{attendance.length} records</span>
                        </div>

                        <button
                            className="primary-button"
                            onClick={() => downloadReport("attendance")}
                        >
                            Download Excel
                        </button>
                    </div>

                    <table>
                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {attendance.length === 0 ? (
                                <tr>
                                    <td colSpan="3" className="empty-state">
                                        No attendance records found
                                    </td>
                                </tr>
                            ) : (
                                attendance.map((record) => (
                                    <tr key={record.id}>
                                        <td>{record.employee_name}</td>
                                        <td>{record.date}</td>
                                        <td>
                                            <span className="status-badge">
                                                {record.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            );
        }

        if (activeReport === "leaves") {
            return (
                <div className="table-card">
                    <div className="report-header">
                        <div>
                            <h2>Leave Report</h2>
                            <span>{leaves.length} requests</span>
                        </div>

                        <button
                            className="primary-button"
                            onClick={() => downloadReport("leaves")}
                        >
                            Download Excel
                        </button>
                    </div>

                    <table>
                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Leave Type</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {leaves.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="empty-state">
                                        No leave records found
                                    </td>
                                </tr>
                            ) : (
                                leaves.map((leave) => (
                                    <tr key={leave.id}>
                                        <td>{leave.employee_name}</td>
                                        <td>{leave.leave_type}</td>
                                        <td>{leave.start_date}</td>
                                        <td>{leave.end_date}</td>
                                        <td>
                                            <span className="status-badge">
                                                {leave.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            );
        }

        if (activeReport === "salaries") {
            return (
                <div className="table-card">
                    <div className="report-header">
                        <div>
                            <h2>Salary Report</h2>
                            <span>{salaries.length} records</span>
                        </div>

                        <button
                            className="primary-button"
                            onClick={() => downloadReport("salaries")}
                        >
                            Download Excel
                        </button>
                    </div>

                    <table>
                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Month</th>
                                <th>Amount</th>
                                <th>Payment Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {salaries.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="empty-state">
                                        No salary records found
                                    </td>
                                </tr>
                            ) : (
                                salaries.map((salary) => (
                                    <tr key={salary.id}>
                                        <td>{salary.employee_name}</td>
                                        <td>{salary.month}</td>
                                        <td>
                                            ₹{Number(salary.amount).toLocaleString("en-IN")}
                                        </td>
                                        <td>
                                            <span className="status-badge">
                                                {salary.payment_status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            );
        }

        return (
            <div className="content-box">
                <h2>Report Generation</h2>
                <p>
                    Select a report above to view detailed information.
                </p>
            </div>
        );
    };

    return (
        <div className="page">
            <div className="page-header">
                <div>
                    <h1>Reports</h1>
                    <p>
                        View employee management reports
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
                        Employee Report
                    </div>

                    <p>
                        View employee information and status.
                    </p>

                    <button
                        className="primary-button"
                        onClick={() => setActiveReport("employees")}
                    >
                        View Report
                    </button>
                </div>

                <div className="card">
                    <div className="card-title">
                        Attendance Report
                    </div>

                    <p>
                        Review employee attendance records.
                    </p>

                    <button
                        className="primary-button"
                        onClick={() => setActiveReport("attendance")}
                    >
                        View Report
                    </button>
                </div>

                <div className="card">
                    <div className="card-title">
                        Leave Report
                    </div>

                    <p>
                        Review employee leave requests.
                    </p>

                    <button
                        className="primary-button"
                        onClick={() => setActiveReport("leaves")}
                    >
                        View Report
                    </button>
                </div>

                <div className="card">
                    <div className="card-title">
                        Salary Report
                    </div>

                    <p>
                        Review salary and payment records.
                    </p>

                    <button
                        className="primary-button"
                        onClick={() => setActiveReport("salaries")}
                    >
                        View Report
                    </button>
                </div>
            </div>

            {renderReport()}
        </div>
    );
}

export default Reports;