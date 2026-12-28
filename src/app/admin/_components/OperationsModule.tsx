"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type Mode = "attendance" | "leave" | "payroll";
type Employee = { id: string; name: string; designation: string; department: string; salary: number; status: string };
type AttendanceEntry = { id: string; employeeId: string; date: string; status: "P" | "A" | "HD" | "WO" | "H" | "OT"; overtimeHours: number };
type LeaveEntry = { id: string; employeeId: string; startDate: string; endDate: string; days: number; type: "Paid" | "Unpaid"; reason: string; status: "Pending" | "Approved" | "Rejected" };
type PayrollRow = { id: string; name: string; designation: string; monthlySalary: number; absentDays: number; halfDays: number; unpaidLeaveDays: number; deductionDays: number; deduction: number; netPay: number; attendanceCount: number };
const nav = [["⌂","Overview","/admin"],["♙","Employees","/admin/employees"],["✓","Attendance","/admin/attendance"],["◷","Leave","/admin/leave"],["₹","Payroll","/admin/payroll"],["⇄","Payments","/admin/payments"],["▤","Documents","/admin/documents"],["▥","Reports","/admin/reports"],["✉","Letter Pad","/admin/letters"],["▣","ID Card Maker","/admin/id-card"],["⚙","Settings","/admin/settings"]];
const today = new Date().toISOString().slice(0, 10);
const money = (amount: number) => "₹" + Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export default function OperationsModule({ mode }: { mode: Mode }) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<AttendanceEntry[]>([]);
  const [date, setDate] = useState(today);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [statuses, setStatuses] = useState<Record<string, AttendanceEntry["status"]>>({});
  const [overtime, setOvertime] = useState<Record<string, string>>({});
  const [leaves, setLeaves] = useState<LeaveEntry[]>([]);
  const [payroll, setPayroll] = useState<PayrollRow[]>([]);
  const [employeeId, setEmployeeId] = useState("");
  const [leaveType, setLeaveType] = useState<"Paid" | "Unpaid">("Paid");
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [days, setDays] = useState("1");
  const [reason, setReason] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const title = mode === "attendance" ? "Daily Attendance" : mode === "leave" ? "Leave Management" : "Monthly Payroll";

  const loadEmployees = useCallback(async () => {
    const response = await fetch("/api/employees");
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not load employee records.");
    setEmployees((result.employees || []).filter((employee: Employee) => employee.status === "Active"));
  }, []);

  const loadAttendance = useCallback(async () => {
    const response = await fetch("/api/attendance");
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not load attendance.");
    setAttendance(result.entries || []);
  }, []);

  const loadLeaves = useCallback(async () => {
    const response = await fetch("/api/leave");
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not load leave records.");
    setLeaves(result.leaves || []);
  }, []);

  const loadPayroll = useCallback(async () => {
    const response = await fetch("/api/payroll?month=" + encodeURIComponent(month));
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not calculate payroll preview.");
    setPayroll(result.payroll || []);
  }, [month]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([loadEmployees(), mode === "attendance" ? loadAttendance() : Promise.resolve(), mode === "leave" ? loadLeaves() : Promise.resolve(), mode === "payroll" ? loadPayroll() : Promise.resolve()])
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : "Unable to load this page."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [mode, loadEmployees, loadAttendance, loadLeaves, loadPayroll]);

  useEffect(() => {
    if (mode !== "attendance") return;
    const selected = attendance.filter(entry => entry.date === date);
    const next: Record<string, AttendanceEntry["status"]> = {};
    const hours: Record<string, string> = {};
    selected.forEach(entry => { next[entry.employeeId] = entry.status; hours[entry.employeeId] = String(entry.overtimeHours || 0); });
    setStatuses(next);
    setOvertime(hours);
  }, [attendance, date, mode]);

  const filteredEmployees = useMemo(() => employees.filter(employee => [employee.name, employee.id, employee.designation, employee.department].join(" ").toLowerCase().includes(query.toLowerCase())), [employees, query]);
  const presentCount = employees.filter(employee => (statuses[employee.id] || "P") === "P").length;
  const absentCount = employees.filter(employee => statuses[employee.id] === "A").length;
  const halfCount = employees.filter(employee => statuses[employee.id] === "HD").length;
  const grossTotal = payroll.reduce((sum, row) => sum + row.monthlySalary, 0);
  const deductionTotal = payroll.reduce((sum, row) => sum + row.deduction, 0);
  const netTotal = payroll.reduce((sum, row) => sum + row.netPay, 0);

  async function saveAttendance() {
    setSaving(true); setError(""); setNotice("");
    try {
      await Promise.all(employees.map(employee => fetch("/api/attendance", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId: employee.id, date, status: statuses[employee.id] || "P", overtimeHours: Number(overtime[employee.id] || 0) }),
      }).then(async response => { const result = await response.json(); if (!response.ok) throw new Error(result.error || "Attendance could not be saved."); })));
      await loadAttendance();
      setNotice("Attendance saved to this computer's local preview for " + date + ".");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to save attendance."); }
    finally { setSaving(false); }
  }

  async function addLeave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/leave", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ employeeId, startDate, endDate, days: Number(days), type: leaveType, reason }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Leave record could not be saved.");
      await loadLeaves(); setEmployeeId(""); setReason(""); setDays("1");
      setNotice("Leave request added to the local preview. It is pending approval.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to add leave."); }
    finally { setSaving(false); }
  }

  async function updateLeave(id: string, status: LeaveEntry["status"]) {
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/leave", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Leave status could not be updated.");
      await loadLeaves(); setNotice("Leave request " + status.toLowerCase() + ".");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to update leave."); }
    finally { setSaving(false); }
  }

  async function refreshPayroll() {
    setLoading(true); setError(""); setNotice("");
    try { await loadPayroll(); setNotice("Payroll preview recalculated for " + month + "."); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to calculate payroll."); }
    finally { setLoading(false); }
  }

  return (
    <main className="dashboard-shell">
      <aside className="dash-sidebar">
        <Link href="/" className="brand dash-brand"><span className="brand-mark">D<span>.</span></span><span className="brand-copy"><strong>DHARMA SERVICES</strong><small>MANAGEMENT PORTAL</small></span></Link>
        <div className="dash-nav-label">WORKSPACE</div>
        {nav.map(([icon, label, url]) => <Link key={url} href={url} className={"dash-nav " + (url === "/admin/" + mode ? "active" : "")}><span>{icon}</span>{label}</Link>)}
        <div className="dash-sidebar-bottom"><div className="dash-user"><div className="dash-avatar">A</div><div><b>Administrator</b><small>Frontend preview</small></div></div><Link href="/login" className="dash-logout">↪ Sign out</Link></div>
      </aside>
      <section className="dash-main">
        <header className="dash-topbar"><div><span className="dash-breadcrumb">Workspace /</span> <b>{title}</b></div><span className="dash-date">ADMIN WORKSPACE</span></header>
        <div className="dash-content">
          <div className="employee-page-head"><div><span className="section-kicker">WORKFORCE OPERATIONS</span><h1>{title}</h1><p>{mode === "attendance" ? "Record daily attendance for active employees." : mode === "leave" ? "Create leave records and review approval requests." : "Review salary calculations using the 30-day monthly basis."}</p></div>
            {mode === "attendance" ? <input type="date" value={date} onChange={event => setDate(event.target.value)} /> : mode === "payroll" ? <input type="month" value={month} onChange={event => setMonth(event.target.value)} /> : null}
          </div>

          {mode === "attendance" && <>
            <div className="employee-metrics"><article><span>Present</span><b>{presentCount}</b><small>Selected date</small></article><article><span>Absent</span><b>{absentCount}</b><small>Selected date</small></article><article><span>Half day</span><b>{halfCount}</b><small>Selected date</small></article><article><span>Active employees</span><b>{employees.length}</b><small>Current directory</small></article></div>
            <section className="employee-directory">
              <div className="employee-directory-title"><div><h2>Attendance register · {date}</h2><p>P Present · A Absent · HD Half day · WO Weekly off · H Holiday · OT Overtime</p></div><span>{employees.length} employees</span></div>
              <input className="dash-search" placeholder="Search employee or designation..." value={query} onChange={event => setQuery(event.target.value)} />
              {filteredEmployees.map(employee => <div className="attendance-row" key={employee.id}><div><b>{employee.name}</b><small>{employee.id} · {employee.designation}</small></div><div style={{display:"flex",gap:8,alignItems:"center"}}><select aria-label={"Attendance for " + employee.name} value={statuses[employee.id] || "P"} onChange={event => setStatuses(current => ({...current,[employee.id]:event.target.value as AttendanceEntry["status"]}))}>{["P","A","HD","WO","H","OT"].map(value => <option key={value} value={value}>{value}</option>)}</select>{statuses[employee.id] === "OT" && <input aria-label="Overtime hours" type="number" min="0" step="0.5" value={overtime[employee.id] || ""} onChange={event => setOvertime(current => ({...current,[employee.id]:event.target.value}))} placeholder="Hours" style={{width:85,height:36,border:"1px solid #dfe4eb",padding:"0 8px"}} />}</div></div>)}
              {!loading && employees.length === 0 && <div className="employee-empty">Add employees first. Attendance can be entered after an employee record exists.</div>}
              <button className="dash-primary" style={{marginTop:20}} onClick={saveAttendance} disabled={saving || employees.length === 0}>{saving ? "Saving..." : "Save attendance"}</button>
            </section>
          </>}

          {mode === "leave" && <>
            <section className="employee-directory">
              <h2>Add leave record</h2><p className="employee-form-hint">Paid leave approved by Admin is payable. Unpaid leave may reduce monthly salary.</p>
              <form onSubmit={addLeave} className="employee-form-grid" style={{marginTop:18}}>
                <label className="employee-form-field"><span>Employee<i>*</i></span><select required value={employeeId} onChange={event => setEmployeeId(event.target.value)}><option value="">Select employee</option>{employees.map(employee => <option key={employee.id} value={employee.id}>{employee.name} · {employee.id}</option>)}</select></label>
                <label className="employee-form-field"><span>Leave type<i>*</i></span><select value={leaveType} onChange={event => setLeaveType(event.target.value as "Paid" | "Unpaid")}><option value="Paid">Paid leave</option><option value="Unpaid">Unpaid leave</option></select></label>
                <label className="employee-form-field"><span>Start date<i>*</i></span><input required type="date" value={startDate} onChange={event => setStartDate(event.target.value)} /></label>
                <label className="employee-form-field"><span>End date<i>*</i></span><input required type="date" min={startDate} value={endDate} onChange={event => setEndDate(event.target.value)} /></label>
                <label className="employee-form-field"><span>Leave days<i>*</i></span><input required type="number" min="0.5" step="0.5" value={days} onChange={event => setDays(event.target.value)} /></label>
                <label className="employee-form-field"><span>Reason</span><input value={reason} onChange={event => setReason(event.target.value)} placeholder="Reason (optional)" /></label>
                <div className="employee-form-field full"><button className="dash-primary" disabled={saving || employees.length === 0}>{saving ? "Saving..." : "Add leave request →"}</button></div>
              </form>
              {!loading && employees.length === 0 && <p className="employee-empty">Add an employee before creating a leave record.</p>}
            </section>
            <section className="employee-directory" style={{marginTop:20}}><div className="employee-directory-title"><div><h2>Leave requests</h2><p>Approve or reject pending leave records.</p></div><span>{leaves.length} records</span></div>
              {leaves.map(leave => <div className="attendance-row" key={leave.id}><div><b>{employees.find(employee => employee.id === leave.employeeId)?.name || leave.employeeId} · {leave.type} leave</b><small>{leave.startDate} to {leave.endDate} · {leave.days} day(s) · {leave.reason || "No reason provided"}</small><small>Status: {leave.status} · {leave.type === "Paid" ? "No salary deduction when approved" : "Deduction applies when approved"}</small></div><div>{leave.status === "Pending" ? <><button className="employee-view" disabled={saving} onClick={() => updateLeave(leave.id,"Approved")}>Approve</button> <button className="employee-view" disabled={saving} onClick={() => updateLeave(leave.id,"Rejected")}>Reject</button></> : <span className={"status " + (leave.status === "Approved" ? "paid" : "pending")}>{leave.status}</span>}</div></div>)}
              {!loading && leaves.length === 0 && <div className="employee-empty">No leave records have been created yet.</div>}
            </section>
          </>}

          {mode === "payroll" && <>
            <div className="employee-metrics"><article><span>Gross salary</span><b>{money(grossTotal)}</b><small>Saved employees</small></article><article><span>Attendance / leave deductions</span><b>{money(deductionTotal)}</b><small>30-day basis</small></article><article><span>Net payable</span><b>{money(netTotal)}</b><small>Before advances / payments</small></article><article><span>Employees</span><b>{payroll.length}</b><small>In this payroll preview</small></article></div>
            <section className="employee-directory"><div className="employee-directory-title"><div><h2>Salary breakdown · {month}</h2><p>Daily rate = monthly salary ÷ 30. Paid leave, weekly off and holidays are not deducted.</p></div><button className="employee-view" onClick={refreshPayroll} disabled={loading}>↻ Recalculate</button></div>
              <div className="dash-table-wrap"><table className="dash-table employee-table"><thead><tr><th>EMPLOYEE</th><th>MONTHLY</th><th>ABSENT</th><th>HALF DAYS</th><th>UNPAID LEAVE</th><th>DEDUCTION</th><th>NET PAYABLE</th></tr></thead><tbody>{payroll.map(row => <tr key={row.id}><td><b>{row.name}</b><small>{row.id} · {row.designation}</small></td><td>{money(row.monthlySalary)}</td><td>{row.absentDays}</td><td>{row.halfDays}</td><td>{row.unpaidLeaveDays}</td><td>{money(row.deduction)}</td><td><b>{money(row.netPay)}</b></td></tr>)}</tbody></table></div>
              {!loading && payroll.length === 0 && <div className="employee-empty">Add employees and enter attendance / leave to calculate the monthly preview.</div>}
              <div className="payroll-total"><span>Estimated net payable</span><strong>{money(netTotal)}</strong><small>Preview only. No salary has been finalised or paid.</small></div>
            </section>
          </>}

          {error && <p className="employee-preview-message" role="alert" style={{background:"#fff0f0",color:"#a33"}}>{error}</p>}
          {notice && <p className="employee-preview-message" role="status">{notice}</p>}
          {loading && <p className="employee-form-hint">Loading records...</p>}
          <div className="dash-demo-note">LOCAL PREVIEW ONLY · These controls save demonstration records to this development computer. They are not production workflows. Real access control, database security, payroll approval and payment processing must be implemented and tested before live use.</div>
        </div>
      </section>
    </main>
  );
}
