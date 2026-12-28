"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Employee = { id: string; name: string; designation: string; department: string };
type DocumentPreview = { id: string; employeeId: string; employeeName: string; category: string; fileName: string; size: number; type: string };
const categories = ["Profile photograph","Identity proof","Address proof","Bank proof","Appointment letter","Joining form","Education certificate","Other"];
const storageKey = "dharma-services-documents-preview-v1";
const nav = [["⌂","Overview","/admin"],["♙","Employees","/admin/employees"],["✓","Attendance","/admin/attendance"],["◷","Leave","/admin/leave"],["₹","Payroll","/admin/payroll"],["⇄","Payments","/admin/payments"],["▤","Documents","/admin/documents"],["▥","Reports","/admin/reports"],["✉","Letter Pad","/admin/letters"],["▣","ID Card Maker","/admin/id-card"],["⚙","Settings","/admin/settings"]];

export default function DocumentsModule() {
  const [employees,setEmployees] = useState<Employee[]>([]);
  const [employeeId,setEmployeeId] = useState("");
  const [category,setCategory] = useState(categories[0]);
  const [documents,setDocuments] = useState<DocumentPreview[]>([]);
  const [query,setQuery] = useState("");
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const [loading,setLoading] = useState(true);
  const [ready,setReady] = useState(false);

  useEffect(()=>{
    try { setDocuments(JSON.parse(localStorage.getItem(storageKey)||"[]") as DocumentPreview[]); } catch { setDocuments([]); }
    setReady(true);
  },[]);
  useEffect(()=>{ if(ready) localStorage.setItem(storageKey,JSON.stringify(documents)); },[documents,ready]);

  useEffect(()=>{
    let active=true;
    fetch("/api/employees").then(async response=>{const result=await response.json();if(!response.ok)throw new Error(result.error||"Employees could not be loaded.");return result.employees as Employee[];})
      .then(rows=>{if(active)setEmployees(rows);})
      .catch(reason=>{if(active)setError(reason instanceof Error?reason.message:"Unable to load employees.");})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[]);

  const filtered=useMemo(()=>documents.filter(document=>[document.employeeName,document.employeeId,document.category,document.fileName].join(" ").toLowerCase().includes(query.toLowerCase())),[documents,query]);
  const selectedEmployee=employees.find(employee=>employee.id===employeeId);
  const sizeLabel=(bytes:number)=>bytes<1024?bytes+" B":bytes<1024*1024?(bytes/1024).toFixed(1)+" KB":(bytes/1024/1024).toFixed(1)+" MB";

  function selectFile(file:File|null){
    setError("");setNotice("");
    if(!file)return;
    if(!selectedEmployee){setError("Select an employee before choosing a document.");return;}
    if(file.size>10*1024*1024){setError("Please select a file smaller than 10 MB.");return;}
    if(!["application/pdf","image/jpeg","image/png"].includes(file.type)){setError("Only PDF, JPG and PNG files are accepted in this preview.");return;}
    setDocuments(current=>[{id:"DOC-"+Date.now(),employeeId,employeeName:selectedEmployee.name,category,fileName:file.name,size:file.size,type:file.type},...current]);
    setNotice("File added to the on-screen preview only. It has not been uploaded to a server.");
  }

  return (
    <main className="dashboard-shell">
      <aside className="dash-sidebar"><Link href="/" className="brand dash-brand"><span className="brand-mark">D<span>.</span></span><span className="brand-copy"><strong>DHARMA SERVICES</strong><small>MANAGEMENT PORTAL</small></span></Link><div className="dash-nav-label">WORKSPACE</div>{nav.map(([icon,label,url])=><Link key={url} href={url} className={"dash-nav "+(url==="/admin/documents"?"active":"")}><span>{icon}</span>{label}</Link>)}<div className="dash-sidebar-bottom"><div className="dash-user"><div className="dash-avatar">A</div><div><b>Administrator</b><small>Frontend preview</small></div></div><Link href="/login" className="dash-logout">↪ Sign out</Link></div></aside>
      <section className="dash-main">
        <header className="dash-topbar"><div><span className="dash-breadcrumb">Workspace /</span> <b>Employee Documents</b></div><span className="dash-date">DOCUMENT REGISTER</span></header>
        <div className="dash-content">
          <div className="employee-page-head"><div><span className="section-kicker">EMPLOYEE RECORDS</span><h1>Document Centre</h1><p>Prepare a joining-document checklist for each employee.</p></div><Link href="/admin/employees/new" className="dash-primary">＋ Add employee</Link></div>
          <div className="employee-metrics"><article><span>Employees</span><b>{employees.length}</b><small>In local directory</small></article><article><span>Selected files</span><b>{documents.length}</b><small>Current browser session</small></article><article><span>Required categories</span><b>{categories.length-1}</b><small>Checklist options</small></article><article><span>Storage</span><b>Preview</b><small>Server upload disabled</small></article></div>
          <section className="employee-directory">
            <div className="employee-directory-title"><div><h2>Add a document to preview</h2><p>Choose an employee, document category and a PDF or image file.</p></div><span>MAX 10 MB</span></div>
            <div className="employee-form-grid document-form">
              <label className="employee-form-field"><span>Employee<i>*</i></span><select value={employeeId} onChange={event=>setEmployeeId(event.target.value)}><option value="">Select employee</option>{employees.map(employee=><option key={employee.id} value={employee.id}>{employee.name} · {employee.id}</option>)}</select></label>
              <label className="employee-form-field"><span>Document category<i>*</i></span><select value={category} onChange={event=>setCategory(event.target.value)}>{categories.map(value=><option key={value}>{value}</option>)}</select></label>
              <label className="employee-form-field full"><span>Select file<i>*</i></span><input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={event=>selectFile(event.target.files?.[0]||null)} /></label>
            </div>
          </section>
          <section className="employee-directory" style={{marginTop:20}}>
            <div className="employee-directory-title"><div><h2>Document checklist</h2><p>Files selected in this browser session are listed below.</p></div><span>{filtered.length} files</span></div>
            <input className="dash-search" placeholder="Search employee or document..." value={query} onChange={event=>setQuery(event.target.value)} />
            <div className="dash-table-wrap"><table className="dash-table employee-table"><thead><tr><th>EMPLOYEE</th><th>DOCUMENT TYPE</th><th>FILE NAME</th><th>FILE SIZE</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{filtered.map(document=><tr key={document.id}><td><b>{document.employeeName}</b><small>{document.employeeId}</small></td><td>{document.category}</td><td>{document.fileName}</td><td>{sizeLabel(document.size)}</td><td><span className="status pending">Selected locally</span></td><td><button className="employee-view" onClick={()=>setDocuments(current=>current.filter(item=>item.id!==document.id))}>Remove</button></td></tr>)}</tbody></table>{!loading&&filtered.length===0&&<div className="employee-empty">No selected files. Choose an employee and file to build the preview checklist.</div>}</div>
          </section>
          {error&&<p className="employee-preview-message" role="alert" style={{background:"#fff0f0",color:"#a33"}}>{error}</p>}
          {notice&&<p className="employee-preview-message" role="status">{notice}</p>}
          <div className="dash-demo-note">SECURITY NOTE · This page does not upload or retain file contents. Real identity, bank and employee documents must be stored in private object storage with authentication, role checks, file scanning and audit logs before production.</div>
        </div>
      </section>
    </main>
  );
}
