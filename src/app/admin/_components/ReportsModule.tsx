"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Employee = { id:string; name:string; designation:string; department:string; salary:number; status:string };
type Attendance = { employeeId:string; date:string; status:string; overtimeHours:number };
type Leave = { id:string; employeeId:string; startDate:string; endDate:string; days:number; type:string; status:string };
type Payroll = { id:string; name:string; designation:string; monthlySalary:number; deduction:number; netPay:number; absentDays:number; halfDays:number; unpaidLeaveDays:number };
const nav=[["⌂","Overview","/admin"],["♙","Employees","/admin/employees"],["✓","Attendance","/admin/attendance"],["◷","Leave","/admin/leave"],["₹","Payroll","/admin/payroll"],["⇄","Payments","/admin/payments"],["▤","Documents","/admin/documents"],["▥","Reports","/admin/reports"],["✉","Letter Pad","/admin/letters"],["▣","ID Card Maker","/admin/id-card"],["⚙","Settings","/admin/settings"]];
const money=(n:number)=>"₹"+Number(n||0).toLocaleString("en-IN",{maximumFractionDigits:2});

export default function ReportsModule(){
 const [month,setMonth]=useState("2026-12");
 const [kind,setKind]=useState("employees");
 const [employees,setEmployees]=useState<Employee[]>([]);
 const [attendance,setAttendance]=useState<Attendance[]>([]);
 const [leaves,setLeaves]=useState<Leave[]>([]);
 const [payroll,setPayroll]=useState<Payroll[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");

 useEffect(()=>{setMonth(new Date().toISOString().slice(0,7));},[]);
 useEffect(()=>{
  let active=true;setLoading(true);
  Promise.all([
   fetch("/api/employees").then(async r=>{const x=await r.json();if(!r.ok)throw new Error(x.error||"Employees unavailable");return x.employees as Employee[]}),
   fetch("/api/attendance").then(async r=>{const x=await r.json();if(!r.ok)throw new Error(x.error||"Attendance unavailable");return x.entries as Attendance[]}),
   fetch("/api/leave").then(async r=>{const x=await r.json();if(!r.ok)throw new Error(x.error||"Leave unavailable");return x.leaves as Leave[]}),
   fetch("/api/payroll?month="+encodeURIComponent(month)).then(async r=>{const x=await r.json();if(!r.ok)throw new Error(x.error||"Payroll unavailable");return x.payroll as Payroll[]})
  ]).then(([e,a,l,p])=>{if(!active)return;setEmployees(e);setAttendance(a);setLeaves(l);setPayroll(p);})
   .catch(reason=>{if(active)setError(reason instanceof Error?reason.message:"Could not prepare report data.");})
   .finally(()=>{if(active)setLoading(false);});
  return ()=>{active=false;};
 },[month]);

 const monthAttendance=attendance.filter(row=>row.date.startsWith(month));
 const monthLeaves=leaves.filter(row=>row.startDate.startsWith(month));
 const totalGross=payroll.reduce((sum,row)=>sum+row.monthlySalary,0);
 const totalDeduction=payroll.reduce((sum,row)=>sum+row.deduction,0);
 const totalNet=payroll.reduce((sum,row)=>sum+row.netPay,0);
 const reportTitles:Record<string,string>={employees:"Employee master report",attendance:"Attendance report",leave:"Leave report",payroll:"Monthly payroll report"};

 return <main className="dashboard-shell">
  <aside className="dash-sidebar"><Link href="/" className="brand dash-brand"><span className="brand-mark">D<span>.</span></span><span className="brand-copy"><strong>DHARMA SERVICES</strong><small>MANAGEMENT PORTAL</small></span></Link><div className="dash-nav-label">WORKSPACE</div>{nav.map(([icon,label,url])=><Link key={url} href={url} className={"dash-nav "+(url==="/admin/reports"?"active":"")}><span>{icon}</span>{label}</Link>)}<div className="dash-sidebar-bottom"><div className="dash-user"><div className="dash-avatar">A</div><div><b>Administrator</b><small>Frontend preview</small></div></div><Link href="/login" className="dash-logout">↪ Sign out</Link></div></aside>
  <section className="dash-main"><header className="dash-topbar"><div><span className="dash-breadcrumb">Workspace /</span> <b>Reports & Exports</b></div><span className="dash-date">REPORT CENTRE</span></header>
   <div className="dash-content"><div className="employee-page-head"><div><span className="section-kicker">MANAGEMENT INSIGHTS</span><h1>Reports & Exports</h1><p>Review employee, attendance, leave and payroll records.</p></div><input type="month" value={month} onChange={event=>setMonth(event.target.value)} /></div>
    <div className="report-type-grid">{[["employees","Employee Report","Master employee list"],["attendance","Attendance Report","Monthly attendance register"],["leave","Leave Report","Leave approvals and days"],["payroll","Payroll Report","30-day salary calculations"]].map(([key,title,description])=><button type="button" key={key} className={"report-type-card "+(kind===key?"selected":"")} onClick={()=>setKind(key)}><span>{key==="employees"?"♙":key==="attendance"?"✓":key==="leave"?"◷":"₹"}</span><b>{title}</b><small>{description}</small></button>)}</div>
    <section className="employee-directory report-print-sheet"><div className="employee-directory-title"><div><span className="section-kicker">DHARMA SERVICES · {month}</span><h2>{reportTitles[kind]}</h2><p>Generated from local preview records. Confirm figures before any business use.</p></div><button className="dash-primary" onClick={()=>window.print()}>Print / Save PDF ↗</button></div>
     {kind==="employees"&&<div className="dash-table-wrap"><table className="dash-table employee-table"><thead><tr><th>EMPLOYEE ID</th><th>EMPLOYEE NAME</th><th>DESIGNATION</th><th>DEPARTMENT</th><th>MONTHLY SALARY</th><th>STATUS</th></tr></thead><tbody>{employees.map(row=><tr key={row.id}><td>{row.id}</td><td><b>{row.name}</b></td><td>{row.designation}</td><td>{row.department}</td><td>{money(row.salary)}</td><td>{row.status}</td></tr>)}</tbody></table>{employees.length===0&&<div className="employee-empty">No employee records available.</div>}</div>}
     {kind==="attendance"&&<div className="dash-table-wrap"><table className="dash-table employee-table"><thead><tr><th>DATE</th><th>EMPLOYEE</th><th>STATUS</th><th>OVERTIME HOURS</th></tr></thead><tbody>{monthAttendance.map((row,index)=><tr key={row.employeeId+"-"+row.date}><td>{row.date}</td><td>{employees.find(employee=>employee.id===row.employeeId)?.name||row.employeeId}</td><td>{row.status}</td><td>{row.overtimeHours||0}</td></tr>)}</tbody></table>{monthAttendance.length===0&&<div className="employee-empty">No attendance entries for this month.</div>}</div>}
     {kind==="leave"&&<div className="dash-table-wrap"><table className="dash-table employee-table"><thead><tr><th>EMPLOYEE</th><th>TYPE</th><th>START</th><th>END</th><th>DAYS</th><th>STATUS</th></tr></thead><tbody>{monthLeaves.map(row=><tr key={row.id}><td>{employees.find(employee=>employee.id===row.employeeId)?.name||row.employeeId}</td><td>{row.type}</td><td>{row.startDate}</td><td>{row.endDate}</td><td>{row.days}</td><td>{row.status}</td></tr>)}</tbody></table>{monthLeaves.length===0&&<div className="employee-empty">No leave entries for this month.</div>}</div>}
     {kind==="payroll"&&<><div className="employee-metrics"><article><span>Gross salary</span><b>{money(totalGross)}</b><small>{payroll.length} employees</small></article><article><span>Deductions</span><b>{money(totalDeduction)}</b><small>Absence / unpaid leave / half-day</small></article><article><span>Net payable</span><b>{money(totalNet)}</b><small>Before advances</small></article><article><span>Payroll month</span><b>{month}</b><small>30-day basis</small></article></div><div className="dash-table-wrap"><table className="dash-table employee-table"><thead><tr><th>EMPLOYEE</th><th>MONTHLY</th><th>ABSENT</th><th>HALF DAY</th><th>UNPAID LEAVE</th><th>DEDUCTION</th><th>NET PAY</th></tr></thead><tbody>{payroll.map(row=><tr key={row.id}><td><b>{row.name}</b><small>{row.id}</small></td><td>{money(row.monthlySalary)}</td><td>{row.absentDays}</td><td>{row.halfDays}</td><td>{row.unpaidLeaveDays}</td><td>{money(row.deduction)}</td><td><b>{money(row.netPay)}</b></td></tr>)}</tbody></table>{payroll.length===0&&<div className="employee-empty">No payroll data available for this month.</div>}</div></>}
    </section>
    {error&&<p className="employee-preview-message" role="alert" style={{background:"#fff0f0",color:"#a33"}}>{error}</p>}
    {loading&&<p className="employee-form-hint">Loading report data...</p>}
    <div className="dash-demo-note">REPORT PREVIEW · Print / Save PDF uses your browser's print dialog. Exported figures are only as accurate as the local preview records and are not official payroll statements.</div>
   </div>
  </section>
 </main>;
}
