"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

type Employee = { id:string; name:string; phone:string; email?:string; address?:string; designation:string; department:string; joiningDate:string; salary:number; status:string; createdAt?:string };
type Attendance = { id:string; employeeId:string; date:string; status:string; overtimeHours:number };
type Leave = { id:string; employeeId:string; startDate:string; endDate:string; days:number; type:string; reason:string; status:string };
type Payroll = { id:string; name:string; designation:string; monthlySalary:number; absentDays:number; halfDays:number; unpaidLeaveDays:number; deduction:number; netPay:number };
type Advance = { id:string; employeeId:string; amount:number; date:string; method:string; reference:string };
type Payment = { id:string; employeeId:string; name:string; month:string; amount:number; method:string; date:string; reference:string };
type DocumentPreview = { id:string; employeeId:string; employeeName:string; category:string; fileName:string; size:number };
const tabs = ["Overview","Documents","Attendance","Leave","Salary","Advances","Payment history","Activity"];
const money = (amount:number) => "₹"+Number(amount||0).toLocaleString("en-IN",{maximumFractionDigits:2});
const advanceKey = "dharma-services-advance-preview-v1";
const paymentKey = "dharma-services-payment-preview-v1";
const documentKey = "dharma-services-documents-preview-v1";

export default function EmployeeProfilePage() {
  return <Suspense fallback={<main className="employee-missing"><h1>Loading employee profile...</h1></main>}><EmployeeProfileContent /></Suspense>;
}

function EmployeeProfileContent() {
  const params = useParams<{id:string}>();
  const id = decodeURIComponent(params.id);
  const [person,setPerson] = useState<Employee|null>(null);
  const [tab,setTab] = useState("Overview");
  const [attendance,setAttendance] = useState<Attendance[]>([]);
  const [leaves,setLeaves] = useState<Leave[]>([]);
  const [payroll,setPayroll] = useState<Payroll[]>([]);
  const [advances,setAdvances] = useState<Advance[]>([]);
  const [payments,setPayments] = useState<Payment[]>([]);
  const [documents,setDocuments] = useState<DocumentPreview[]>([]);
  const [month,setMonth] = useState("2026-12");
  const [advanceAmount,setAdvanceAmount] = useState("");
  const [advanceDate,setAdvanceDate] = useState("");
  const [advanceMethod,setAdvanceMethod] = useState("BANK");
  const [advanceReference,setAdvanceReference] = useState("");
  const [notice,setNotice] = useState("");
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(true);

  useEffect(()=>{
    let active=true;
    const currentMonth=new Date().toISOString().slice(0,7);
    setMonth(currentMonth);
    setAdvanceDate(new Date().toISOString().slice(0,10));
    Promise.all([
      fetch("/api/employees").then(async response=>{const result=await response.json();if(!response.ok)throw new Error(result.error||"Employee data unavailable");return (result.employees as Employee[]).find(employee=>employee.id===id)||null;}),
      fetch("/api/attendance").then(async response=>{const result=await response.json();if(!response.ok)throw new Error(result.error||"Attendance unavailable");return result.entries as Attendance[];}),
      fetch("/api/leave").then(async response=>{const result=await response.json();if(!response.ok)throw new Error(result.error||"Leave unavailable");return result.leaves as Leave[];}),
      fetch("/api/payroll?month="+currentMonth).then(async response=>{const result=await response.json();if(!response.ok)throw new Error(result.error||"Payroll unavailable");return result.payroll as Payroll[];})
    ]).then(([employee,attendanceRows,leaveRows,payrollRows])=>{
      if(!active)return;
      setPerson(employee);setAttendance(attendanceRows);setLeaves(leaveRows);setPayroll(payrollRows);
    }).catch(reason=>{if(active)setError(reason instanceof Error?reason.message:"Unable to load employee profile.");})
     .finally(()=>{if(active)setLoading(false);});
    try {
      setAdvances((JSON.parse(localStorage.getItem(advanceKey)||"[]") as Advance[]).filter(row=>row.employeeId===id));
      setPayments((JSON.parse(localStorage.getItem(paymentKey)||"[]") as Payment[]).filter(row=>row.employeeId===id));
      setDocuments((JSON.parse(localStorage.getItem(documentKey)||"[]") as DocumentPreview[]).filter(row=>row.employeeId===id));
    } catch { /* Local preview data is optional. */ }
    return ()=>{active=false;};
  },[id]);

  const personAttendance=useMemo(()=>attendance.filter(row=>row.employeeId===id).sort((a,b)=>b.date.localeCompare(a.date)),[attendance,id]);
  const personLeaves=useMemo(()=>leaves.filter(row=>row.employeeId===id).sort((a,b)=>b.startDate.localeCompare(a.startDate)),[leaves,id]);
  const salary=payroll.find(row=>row.id===id);
  const advanceTotal=advances.reduce((sum,row)=>sum+row.amount,0);
  const paymentTotal=payments.reduce((sum,row)=>sum+row.amount,0);
  const joined=person?.joiningDate?new Date(person.joiningDate+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"long",year:"numeric"}):"—";

  function addAdvance(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setNotice("");setError("");
    const amount=Number(advanceAmount);
    if(!person||!Number.isFinite(amount)||amount<=0){setError("Enter a valid advance amount.");return;}
    const entry:Advance={id:"ADV-"+Date.now(),employeeId:id,amount,date:advanceDate,method:advanceMethod,reference:advanceReference.trim()};
    try {
      const all=JSON.parse(localStorage.getItem(advanceKey)||"[]") as Advance[];
      localStorage.setItem(advanceKey,JSON.stringify([entry,...all]));
      setAdvances(current=>[entry,...current]);setAdvanceAmount("");setAdvanceReference("");
      setNotice("Advance added to the local preview. It is not yet included in official payroll.");
    } catch {setError("Could not save advance in this browser.");}
  }

  if(loading)return <main className="employee-missing"><h1>Loading employee profile...</h1></main>;
  if(error&&!person)return <main className="employee-missing"><h1>Unable to load employee</h1><p>{error}</p><Link href="/admin/employees">← Return to employee directory</Link></main>;
  if(!person)return <main className="employee-missing"><h1>Employee record not found</h1><p>This ID is not present in the local employee directory.</p><Link href="/admin/employees">← Return to employee directory</Link></main>;

  return (
    <main className="dashboard-shell">
      <aside className="dash-sidebar"><Link href="/" className="brand dash-brand"><span className="brand-mark">D<span>.</span></span><span className="brand-copy"><strong>DHARMA SERVICES</strong><small>MANAGEMENT PORTAL</small></span></Link><div className="dash-nav-label">WORKSPACE</div><Link href="/admin" className="dash-nav"><span>⌂</span>Overview</Link><Link href="/admin/employees" className="dash-nav active"><span>♙</span>Employees</Link><Link href="/admin/attendance" className="dash-nav"><span>✓</span>Attendance</Link><Link href="/admin/leave" className="dash-nav"><span>◷</span>Leave</Link><Link href="/admin/payroll" className="dash-nav"><span>₹</span>Payroll</Link><Link href="/admin/payments" className="dash-nav"><span>⇄</span>Payments</Link><div className="dash-sidebar-bottom"><div className="dash-user"><div className="dash-avatar">A</div><div><b>Administrator</b><small>Frontend preview</small></div></div><Link href="/login" className="dash-logout">↪ Sign out</Link></div></aside>
      <section className="dash-main">
        <header className="dash-topbar"><div><span className="dash-breadcrumb">Employees /</span> <b>{id}</b></div><span className="dash-date">EMPLOYEE MASTER RECORD</span></header>
        <div className="dash-content">
          <div className="employee-page-head"><div><span className="section-kicker">EMPLOYEE MASTER RECORD</span><h1>{person.name}</h1><p>{id} · {person.designation} · {person.department}</p></div><Link href="/admin/employees" className="employee-back">← Back to directory</Link></div>
          <section className="employee-profile-banner"><div className="employee-profile-avatar">{person.name.split(/\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase()}</div><div className="employee-profile-name"><h2>{person.name}</h2><p>{person.designation} · {person.department}</p><span className={"status "+(person.status==="Active"?"paid":"pending")}>{person.status}</span></div><div className="employee-profile-id"><small>EMPLOYEE ID</small><b>{id}</b><small>JOINED {joined.toUpperCase()}</small></div></section>
          <nav className="employee-profile-tabs" aria-label="Employee record sections">{tabs.map(value=><button type="button" key={value} className={tab===value?"selected":""} onClick={()=>{setTab(value);setNotice("");setError("");}}>{value}</button>)}</nav>
          {tab==="Overview"&&<div className="employee-profile-grid">
            <section className="employee-profile-card"><h3>Personal information</h3><div className="employee-detail-row"><span>Full name</span><b>{person.name}</b></div><div className="employee-detail-row"><span>Mobile number</span><b>{person.phone}</b></div><div className="employee-detail-row"><span>Email address</span><b>{person.email||"Not provided"}</b></div><div className="employee-detail-row"><span>Residential address</span><b>{person.address||"Not provided"}</b></div></section>
            <section className="employee-profile-card"><h3>Employment information</h3><div className="employee-detail-row"><span>Employee ID</span><b>{id}</b></div><div className="employee-detail-row"><span>Designation</span><b>{person.designation}</b></div><div className="employee-detail-row"><span>Department</span><b>{person.department}</b></div><div className="employee-detail-row"><span>Joining date</span><b>{joined}</b></div><div className="employee-detail-row"><span>Fixed monthly salary</span><b>{money(person.salary)}</b></div><div className="employee-detail-row"><span>Employment status</span><b>{person.status}</b></div></section>
          </div>}
          {tab==="Documents"&&<section className="employee-profile-card"><h3>Joining documents</h3><p className="employee-form-hint">Selected document metadata from the document preview centre. Actual private file upload is not enabled yet.</p>{documents.length?documents.map(document=><div className="employee-detail-row" key={document.id}><span>{document.category}</span><b>{document.fileName}</b></div>):<div className="employee-tab-placeholder"><span>▤</span><p>No document preview entries for this employee. Use the Document Centre to select files.</p><Link href="/admin/documents" className="employee-view">Open Document Centre ↗</Link></div>}</section>}
          {tab==="Attendance"&&<section className="employee-profile-card"><h3>Attendance history</h3><div className="dash-table-wrap"><table className="dash-table"><thead><tr><th>DATE</th><th>STATUS</th><th>OVERTIME</th></tr></thead><tbody>{personAttendance.map(row=><tr key={row.id}><td>{row.date}</td><td>{row.status}</td><td>{row.overtimeHours||0} hrs</td></tr>)}</tbody></table>{!personAttendance.length&&<div className="employee-empty">No attendance entries found for this employee.</div>}</div></section>}
          {tab==="Leave"&&<section className="employee-profile-card"><h3>Leave records</h3><div className="dash-table-wrap"><table className="dash-table"><thead><tr><th>PERIOD</th><th>TYPE</th><th>DAYS</th><th>STATUS</th></tr></thead><tbody>{personLeaves.map(row=><tr key={row.id}><td>{row.startDate} – {row.endDate}</td><td>{row.type}</td><td>{row.days}</td><td>{row.status}</td></tr>)}</tbody></table>{!personLeaves.length&&<div className="employee-empty">No leave records found for this employee.</div>}</div></section>}
          {tab==="Salary"&&<section className="employee-profile-card"><div className="employee-directory-title"><div><h3>Salary & payroll</h3><p>Payroll preview for {month}.</p></div><Link href="/admin/payroll" className="employee-view">Open payroll ↗</Link></div><div className="employee-detail-row"><span>Fixed monthly salary</span><b>{money(person.salary)}</b></div><div className="employee-detail-row"><span>Absent days</span><b>{salary?.absentDays??0}</b></div><div className="employee-detail-row"><span>Half days</span><b>{salary?.halfDays??0}</b></div><div className="employee-detail-row"><span>Unpaid leave days</span><b>{salary?.unpaidLeaveDays??0}</b></div><div className="employee-detail-row"><span>Estimated deduction</span><b>{money(salary?.deduction??0)}</b></div><div className="employee-detail-row"><span>Estimated net payable</span><b>{money(salary?.netPay??person.salary)}</b></div><p className="employee-form-hint">30-day basis. Approved paid leave, weekly offs and holidays are not deducted. Advance and overtime adjustments are not included in this preview.</p></section>}
          {tab==="Advances"&&<section className="employee-profile-card"><div className="employee-directory-title"><div><h3>Employee advances</h3><p>Record an advance entry for this employee.</p></div><span>Total: {money(advanceTotal)}</span></div><form className="employee-form-grid" onSubmit={addAdvance}><label className="employee-form-field"><span>Advance amount (₹) *</span><input required type="number" min="0.01" step="0.01" value={advanceAmount} onChange={event=>setAdvanceAmount(event.target.value)} /></label><label className="employee-form-field"><span>Date *</span><input required type="date" value={advanceDate} onChange={event=>setAdvanceDate(event.target.value)} /></label><label className="employee-form-field"><span>Method</span><select value={advanceMethod} onChange={event=>setAdvanceMethod(event.target.value)}><option value="BANK">Bank</option><option value="UPI">UPI</option><option value="CASH">Cash</option></select></label><label className="employee-form-field"><span>Reference</span><input value={advanceReference} onChange={event=>setAdvanceReference(event.target.value)} placeholder="Receipt / transaction note" /></label><div className="full"><button className="dash-primary">Add advance preview</button></div></form><div className="dash-table-wrap" style={{marginTop:18}}><table className="dash-table"><thead><tr><th>DATE</th><th>METHOD</th><th>REFERENCE</th><th>AMOUNT</th></tr></thead><tbody>{advances.map(row=><tr key={row.id}><td>{row.date}</td><td>{row.method}</td><td>{row.reference||"—"}</td><td><b>{money(row.amount)}</b></td></tr>)}</tbody></table>{!advances.length&&<div className="employee-empty">No advance entries recorded.</div>}</div><p className="employee-form-hint">Advance entries are stored in this browser only and are not yet adjusted against payroll or payment balances.</p></section>}
          {tab==="Payment history"&&<section className="employee-profile-card"><div className="employee-directory-title"><div><h3>Salary payment history</h3><p>Manual payment entries saved from this browser.</p></div><span>Total recorded: {money(paymentTotal)}</span></div><div className="dash-table-wrap"><table className="dash-table"><thead><tr><th>DATE</th><th>MONTH</th><th>METHOD</th><th>REFERENCE</th><th>AMOUNT</th></tr></thead><tbody>{payments.map(row=><tr key={row.id}><td>{row.date}</td><td>{row.month}</td><td>{row.method}</td><td>{row.reference||"—"}</td><td><b>{money(row.amount)}</b></td></tr>)}</tbody></table>{!payments.length&&<div className="employee-empty">No payment entries for this employee.</div>}</div><Link href="/admin/payments" className="employee-view">Open payment register ↗</Link></section>}
          {tab==="Activity"&&<section className="employee-profile-card"><h3>Profile activity</h3><div className="employee-detail-row"><span>Record created</span><b>{person.createdAt?new Date(person.createdAt).toLocaleString("en-IN"):"Not available"}</b></div><div className="employee-detail-row"><span>Current status</span><b>{person.status}</b></div><p className="employee-form-hint">A complete audit trail will be available after user authentication and audit logging are connected.</p></section>}
          {notice&&<p className="employee-preview-message" role="status">{notice}</p>}{error&&<p className="employee-preview-message" role="alert" style={{background:"#fff0f0",color:"#a33"}}>{error}</p>}
          <div className="dash-demo-note">LOCAL PREVIEW · Employee details and operational records are loaded from the local development APIs. Advances and manual payment entries are browser-only. Production use requires authentication, role checks, private document storage, a database and audit logging.</div>
        </div>
      </section>
    </main>
  );
}
