"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

type Employee = {
  id: string; name: string; phone: string; email?: string; address?: string;
  designation: string; department: string; joiningDate: string; salary: number; status: string;
};
const tabs = ["Overview", "Documents", "Attendance", "Leave", "Salary", "Advances", "Payment history", "Activity"];
const money = (amount: number) => "₹" + Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export default function EmployeeProfilePage() {
  return <Suspense fallback={<main className="employee-missing"><h1>Loading employee profile...</h1></main>}><EmployeeProfileContent /></Suspense>;
}

function EmployeeProfileContent() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const [person, setPerson] = useState<Employee | null>(null);
  const [tab, setTab] = useState("Overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/employees")
      .then(async response => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Employee records could not be loaded.");
        return (result.employees as Employee[]).find(employee => employee.id === id) || null;
      })
      .then(employee => { if (active) setPerson(employee); })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : "Unable to load employee profile."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <main className="employee-missing"><h1>Loading employee profile...</h1></main>;
  if (error || !person) return <main className="employee-missing"><h1>{error ? "Unable to load employee" : "Employee record not found"}</h1><p>{error || "This ID is not present in the local employee directory."}</p><Link href="/admin/employees">← Return to employee directory</Link></main>;

  const joined = person.joiningDate ? new Date(person.joiningDate + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" }) : "—";

  return (
    <main className="dashboard-shell">
      <aside className="dash-sidebar">
        <Link href="/" className="brand dash-brand"><span className="brand-mark">D<span>.</span></span><span className="brand-copy"><strong>DHARMA SERVICES</strong><small>MANAGEMENT PORTAL</small></span></Link>
        <div className="dash-nav-label">WORKSPACE</div>
        <Link href="/admin" className="dash-nav"><span>⌂</span>Overview</Link>
        <Link href="/admin/employees" className="dash-nav active"><span>♙</span>Employees</Link>
        <Link href="/admin/attendance" className="dash-nav"><span>✓</span>Attendance</Link>
        <Link href="/admin/leave" className="dash-nav"><span>◷</span>Leave</Link>
        <Link href="/admin/payroll" className="dash-nav"><span>₹</span>Payroll</Link>
        <div className="dash-sidebar-bottom"><div className="dash-user"><div className="dash-avatar">A</div><div><b>Administrator</b><small>Frontend preview</small></div></div><Link href="/login" className="dash-logout">↪ Sign out</Link></div>
      </aside>
      <section className="dash-main">
        <header className="dash-topbar"><div><span className="dash-breadcrumb">Employees /</span> <b>{id}</b></div><span className="dash-date">EMPLOYEE PROFILE</span></header>
        <div className="dash-content">
          <div className="employee-page-head"><div><span className="section-kicker">EMPLOYEE MASTER RECORD</span><h1>{person.name}</h1><p>{id} · {person.designation} · {person.department}</p></div><Link href="/admin/employees" className="employee-back">← Back to directory</Link></div>
          <section className="employee-profile-banner"><div className="employee-profile-avatar">{person.name.split(/\s+/).slice(0,2).map(part => part[0]).join("").toUpperCase()}</div><div className="employee-profile-name"><h2>{person.name}</h2><p>{person.designation} · {person.department}</p><span className={"status " + (person.status === "Active" ? "paid" : "pending")}>{person.status}</span></div><div className="employee-profile-id"><small>EMPLOYEE ID</small><b>{id}</b><small>JOINED {joined.toUpperCase()}</small></div></section>
          <nav className="employee-profile-tabs" aria-label="Employee record sections">{tabs.map(value => <button type="button" key={value} className={tab === value ? "selected" : ""} onClick={() => setTab(value)}>{value}</button>)}</nav>
          {tab === "Overview" ? <div className="employee-profile-grid">
            <section className="employee-profile-card"><h3>Personal information</h3><div className="employee-detail-row"><span>Full name</span><b>{person.name}</b></div><div className="employee-detail-row"><span>Mobile number</span><b>{person.phone}</b></div><div className="employee-detail-row"><span>Email address</span><b>{person.email || "Not provided"}</b></div><div className="employee-detail-row"><span>Residential address</span><b>{person.address || "Not provided"}</b></div></section>
            <section className="employee-profile-card"><h3>Employment information</h3><div className="employee-detail-row"><span>Employee ID</span><b>{id}</b></div><div className="employee-detail-row"><span>Designation</span><b>{person.designation}</b></div><div className="employee-detail-row"><span>Department</span><b>{person.department}</b></div><div className="employee-detail-row"><span>Joining date</span><b>{joined}</b></div><div className="employee-detail-row"><span>Fixed monthly salary</span><b>{money(person.salary)}</b></div><div className="employee-detail-row"><span>Employment status</span><b>{person.status}</b></div></section>
          </div> : <section className="employee-profile-card employee-tab-placeholder"><span>◈</span><h3>{tab}</h3><p>This section will show this employee's {tab.toLowerCase()} records. The current frontend stage is connected to local employee records; private documents, verified attendance history, leave approvals, salary slips and payment history require their respective secure workflows.</p></section>}
          <div className="dash-demo-note">LOCAL PREVIEW · This profile is loaded from the local employee directory. Secure employee access, private documents and permanent records are not enabled yet.</div>
        </div>
      </section>
    </main>
  );
}
