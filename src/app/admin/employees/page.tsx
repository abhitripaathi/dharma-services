"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Employee = {
  id: string; name: string; phone: string; email?: string; address?: string;
  designation: string; department: string; joiningDate: string; salary: number;
  status: string; createdAt?: string;
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("All departments");
  const [status, setStatus] = useState("All employees");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/employees")
      .then(async response => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Employee records could not be loaded.");
        return result.employees as Employee[];
      })
      .then(rows => { if (active) setEmployees(rows); })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : "Unable to load employees."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const departments = useMemo(() => ["All departments", ...Array.from(new Set(employees.map(employee => employee.department))).sort()], [employees]);
  const rows = useMemo(() => employees.filter(employee => {
    const matchesQuery = [employee.name, employee.id, employee.designation, employee.department, employee.phone].join(" ").toLowerCase().includes(query.toLowerCase());
    const matchesDepartment = department === "All departments" || employee.department === department;
    const matchesStatus = status === "All employees" || employee.status === status;
    return matchesQuery && matchesDepartment && matchesStatus;
  }), [employees, query, department, status]);
  const money = (amount: number) => "₹" + Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
  const initials = (name: string) => name.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();

  return (
    <main className="dashboard-shell">
      <aside className="dash-sidebar">
        <Link href="/" className="brand dash-brand"><span className="brand-mark">D<span>.</span></span><span className="brand-copy"><strong>DHARMA SERVICES</strong><small>MANAGEMENT PORTAL</small></span></Link>
        <div className="dash-nav-label">WORKSPACE</div>
        {[["⌂","Overview","/admin"],["♙","Employees","/admin/employees"],["✓","Attendance","/admin/attendance"],["◷","Leave","/admin/leave"],["₹","Payroll","/admin/payroll"],["⇄","Payments","/admin/payments"],["▤","Documents","/admin/documents"],["▥","Reports","/admin/reports"]].map(([icon,label,url]) => <Link href={url} key={url} className={"dash-nav " + (url === "/admin/employees" ? "active" : "")}><span>{icon}</span>{label}</Link>)}
        <div className="dash-sidebar-bottom"><div className="dash-user"><div className="dash-avatar">A</div><div><b>Administrator</b><small>Frontend preview</small></div></div><Link href="/login" className="dash-logout">↪ Sign out</Link></div>
      </aside>
      <section className="dash-main">
        <header className="dash-topbar"><div><span className="dash-breadcrumb">Workspace /</span> <b>Employees</b></div><span className="dash-date">EMPLOYEE MANAGEMENT</span></header>
        <div className="dash-content">
          <div className="employee-page-head"><div><span className="section-kicker">WORKFORCE DIRECTORY</span><h1>Employee Management</h1><p>Search employee records and review their job information.</p></div><Link href="/admin/employees/new" className="dash-primary">＋ Add employee</Link></div>
          <div className="employee-metrics">
            <article><span>Total records</span><b>{employees.length}</b><small>Saved in local preview</small></article>
            <article><span>Active employees</span><b>{employees.filter(employee => employee.status === "Active").length}</b><small>Current workforce</small></article>
            <article><span>Inactive employees</span><b>{employees.filter(employee => employee.status !== "Active").length}</b><small>Past / inactive records</small></article>
            <article><span>Departments</span><b>{new Set(employees.map(employee => employee.department)).size}</b><small>Departments in records</small></article>
          </div>
          <section className="employee-directory">
            <div className="employee-directory-title"><div><h2>Employee directory</h2><p>These are the records saved from this development portal.</p></div><span>{rows.length} shown</span></div>
            <div className="employee-filters">
              <input aria-label="Search employees" placeholder="Search by name, employee ID, role or phone..." value={query} onChange={event => setQuery(event.target.value)} />
              <select value={department} onChange={event => setDepartment(event.target.value)}>{departments.map(value => <option key={value}>{value}</option>)}</select>
              <select value={status} onChange={event => setStatus(event.target.value)}><option>All employees</option><option>Active</option><option>Inactive</option></select>
            </div>
            {error && <p className="employee-preview-message" role="alert" style={{background:"#fff0f0",color:"#a33"}}>{error}</p>}
            <div className="dash-table-wrap">
              <table className="dash-table employee-table">
                <thead><tr><th>EMPLOYEE</th><th>DESIGNATION</th><th>DEPARTMENT</th><th>PHONE</th><th>MONTHLY SALARY</th><th>STATUS</th><th>ACTION</th></tr></thead>
                <tbody>{rows.map(employee => <tr key={employee.id}>
                  <td><div className="employee-cell"><span>{initials(employee.name)}</span><div><b>{employee.name}</b><small>{employee.id}</small></div></div></td>
                  <td>{employee.designation}</td><td>{employee.department}</td><td>{employee.phone}</td><td><b>{money(employee.salary)}</b></td>
                  <td><span className={"status " + (employee.status === "Active" ? "paid" : "pending")}>{employee.status}</span></td>
                  <td><Link className="employee-view" href={"/admin/employees/" + encodeURIComponent(employee.id)}>View ↗</Link></td>
                </tr>)}</tbody>
              </table>
              {!loading && rows.length === 0 && <div className="employee-empty">{employees.length === 0 ? "No employee records yet. Use Add employee to create the first record." : "No employees match your filters."}</div>}
              {loading && <div className="employee-empty">Loading employee records...</div>}
            </div>
          </section>
          <div className="dash-demo-note">LOCAL PREVIEW · Employee records are stored on this development computer only. Production use requires secure sign-in, role checks, a real database and private document storage.</div>
        </div>
      </section>
    </main>
  );
}
