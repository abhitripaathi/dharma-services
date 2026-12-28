"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Employee = { id: string; name: string; designation: string; department: string; salary: number; status: string };
type Attendance = { employeeId: string; date: string; status: string };
type Leave = { id: string; employeeId: string; type: string; days: number; status: string };
type Payroll = { id: string; name: string; designation: string; monthlySalary: number; netPay: number };

const nav = [["⌂","Overview","/admin"],["♙","Employees","/admin/employees"],["✓","Attendance","/admin/attendance"],["◷","Leave","/admin/leave"],["₹","Payroll","/admin/payroll"],["⇄","Payments","/admin/payments"],["▤","Documents","/admin/documents"],["▥","Reports","/admin/reports"],["✉","Letter Pad","/admin/letters"],["▣","ID Card Maker","/admin/id-card"],["⚙","Settings","/admin/settings"]];
const money = (amount: number) => "₹" + Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

export default function AdminPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [payroll, setPayroll] = useState<Payroll[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [today, setToday] = useState("");
  const [month, setMonth] = useState("");

  useEffect(() => {
    let active = true;
    const currentDay = new Date().toISOString().slice(0, 10);
    const currentMonth = currentDay.slice(0, 7);
    setToday(currentDay);
    setMonth(currentMonth);
    Promise.all([
      fetch("/api/employees").then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Employee data unavailable"); return data.employees as Employee[]; }),
      fetch("/api/attendance").then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Attendance data unavailable"); return data.entries as Attendance[]; }),
      fetch("/api/leave").then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Leave data unavailable"); return data.leaves as Leave[]; }),
      fetch("/api/payroll?month=" + currentMonth).then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Payroll data unavailable"); return data.payroll as Payroll[]; }),
    ]).then(([employeeRows, attendanceRows, leaveRows, payrollRows]) => {
      if (!active) return;
      setEmployees(employeeRows); setAttendance(attendanceRows); setLeaves(leaveRows); setPayroll(payrollRows);
    }).catch(reason => { if (active) setError(reason instanceof Error ? reason.message : "Dashboard data could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const todayRows = attendance.filter(entry => entry.date === today);
  const pendingLeaves = leaves.filter(leave => leave.status === "Pending");
  const filteredEmployees = useMemo(() => employees.filter(employee => [employee.name, employee.id, employee.designation].join(" ").toLowerCase().includes(query.toLowerCase())), [employees, query]);
  const activeEmployees = employees.filter(employee => employee.status === "Active");
  const present = todayRows.filter(entry => entry.status === "P").length;
  const absent = todayRows.filter(entry => entry.status === "A").length;
  const gross = payroll.reduce((sum, row) => sum + row.monthlySalary, 0);
  const net = payroll.reduce((sum, row) => sum + row.netPay, 0);

  return (
    <main className="dashboard-shell">
      <aside className="dash-sidebar">
        <Link href="/" className="brand dash-brand"><span className="brand-mark">D<span>.</span></span><span className="brand-copy"><strong>DHARMA SERVICES</strong><small>MANAGEMENT PORTAL</small></span></Link>
        <div className="dash-nav-label">WORKSPACE</div>
        {nav.map(([icon,label,url]) => <Link key={url} href={url} className={"dash-nav " + (url === "/admin" ? "active" : "")}><span>{icon}</span>{label}</Link>)}
        <div className="dash-sidebar-bottom"><div className="dash-user"><div className="dash-avatar">A</div><div><b>Administrator</b><small>Frontend preview</small></div></div><Link href="/login" className="dash-logout">↪ Sign out</Link></div>
      </aside>
      <section className="dash-main">
        <header className="dash-topbar"><div><span className="dash-breadcrumb">Workspace /</span> <b>Overview</b></div><span className="dash-date">WORKFORCE MANAGEMENT</span></header>
        <div className="dash-content">
          <div className="dash-welcome"><div><span className="section-kicker">COMPANY OVERVIEW</span><h1>Welcome to your workspace.</h1><p>One place to organise people, attendance and service operations.</p></div><Link className="dash-primary" href="/admin/employees/new">＋ Add employee</Link></div>
          <div className="dash-stats">
            {[["♙","Total Employees",String(employees.length),"Saved employee records","blue"],["✓","Present Today",String(present),todayRows.length ? "Recorded for today" : "No attendance entered","green"],["−","Absent Today",String(absent),"Recorded for today","amber"],["◷","Pending Leave",String(pendingLeaves.length),"Awaiting admin review","violet"],["₹","Monthly Gross",money(gross),"Current payroll preview","blue"],["₹","Net Payable",money(net),"Before advance adjustments","green"],["▣","Departments",String(new Set(employees.map(employee => employee.department)).size),"In employee directory","violet"],["✓","Active Workforce",String(activeEmployees.length),"Active employee records","amber"]].map(stat => <article className="dash-stat" key={stat[1]}><div className={"stat-icon " + stat[4]}>{stat[0]}</div><span>{stat[1]}</span><strong>{stat[2]}</strong><small>{stat[3]}</small></article>)}
          </div>
          <section className="dash-quick"><div className="dash-section-head"><div><h2>Quick actions</h2><p>Jump directly to a common task</p></div></div><div className="quick-grid">
            {[["＋","Add Employee","Create an employee profile","/admin/employees/new"],["✓","Mark Attendance","Daily attendance register","/admin/attendance"],["◷","Review Leave","Approve or reject leave","/admin/leave"],["₹","Review Payroll","Monthly salary breakdown","/admin/payroll"],["⇄","Record Payment","Payment ledger","/admin/payments"],["✉","Create Letter","Company letter pad","/admin/letters"]].map(item => <Link href={item[3]} key={item[1]} className="quick-card"><span>{item[0]}</span><div><b>{item[1]}</b><small>{item[2]}</small></div><i>↗</i></Link>)}
          </div></section>
          <div className="dash-lower">
            <section className="dash-table-card"><div className="dash-section-head"><div><h2>Employee overview</h2><p>Live local-preview employee directory</p></div><Link href="/admin/employees">View directory ↗</Link></div><input className="dash-search" placeholder="Search employee or ID..." value={query} onChange={event => setQuery(event.target.value)} /><div className="dash-table-wrap"><table className="dash-table"><thead><tr><th>EMPLOYEE</th><th>DESIGNATION</th><th>DEPARTMENT</th><th>STATUS</th></tr></thead><tbody>{filteredEmployees.slice(0,8).map(employee => <tr key={employee.id}><td><b>{employee.name}</b><small>{employee.id}</small></td><td>{employee.designation}</td><td>{employee.department}</td><td><span className={"status " + (employee.status === "Active" ? "paid" : "pending")}>{employee.status}</span></td></tr>)}</tbody></table>{!loading && filteredEmployees.length === 0 && <p className="employee-empty">No employee records yet. Add the first employee to get started.</p>}</div></section>
            <section className="dash-side-card"><div className="dash-section-head"><div><h2>Monthly payroll</h2><p>{month} · local preview</p></div></div><div className="payroll-total"><span>Estimated net payable</span><strong>{money(net)}</strong><small>Gross salary: {money(gross)}</small></div><div className="payroll-row"><span>Employees in payroll</span><b>{payroll.length}</b></div><div className="payroll-row"><span>Pending leave approvals</span><b>{pendingLeaves.length}</b></div><Link href="/admin/payroll" className="payroll-link">Review payroll →</Link></section>
          </div>
          {error && <p className="employee-preview-message" role="alert" style={{background:"#fff0f0",color:"#a33"}}>{error}</p>}
          {loading && <p className="employee-form-hint">Loading dashboard data...</p>}
          <div className="dash-demo-note">LOCAL PREVIEW ONLY · Dashboard figures are calculated from records saved on this development computer. Authentication, role enforcement, production database and payment integrations are not active.</div>
        </div>
      </section>
    </main>
  );
}
