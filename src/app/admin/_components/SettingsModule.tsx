"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const nav=[["⌂","Overview","/admin"],["♙","Employees","/admin/employees"],["✓","Attendance","/admin/attendance"],["◷","Leave","/admin/leave"],["₹","Payroll","/admin/payroll"],["⇄","Payments","/admin/payments"],["▤","Documents","/admin/documents"],["▥","Reports","/admin/reports"],["✉","Letter Pad","/admin/letters"],["▣","ID Card Maker","/admin/id-card"],["⚙","Settings","/admin/settings"]];
const key="dharma-services-settings-preview-v1";
type Settings={company:string;tagline:string;address:string;phone:string;email:string;salaryBasis:string;overtimeRate:string;rates:Record<string,string>};
const initial:Settings={company:"Dharma Services",tagline:"Manpower & Workforce Solutions",address:"",phone:"",email:"",salaryBasis:"30",overtimeRate:"",rates:{"Room Boy":"",Caretaker:"",Sweeper:"","Security Guard":""}};

export default function SettingsModule(){
 const [settings,setSettings]=useState<Settings>(initial);
 const [notice,setNotice]=useState("");
 const [error,setError]=useState("");
 const [loaded,setLoaded]=useState(false);
 useEffect(()=>{try{const stored=localStorage.getItem(key);if(stored)setSettings({...initial,...JSON.parse(stored)});}catch{setError("Saved browser settings could not be read.");}setLoaded(true);},[]);
 function update<K extends keyof Settings>(field:K,value:Settings[K]){setSettings(current=>({...current,[field]:value}));setNotice("");}
 function updateRate(role:string,value:string){setSettings(current=>({...current,rates:{...current.rates,[role]:value}}));setNotice("");}
 function save(event:React.FormEvent<HTMLFormElement>){event.preventDefault();try{localStorage.setItem(key,JSON.stringify(settings));setNotice("Settings saved in this browser. They are not yet shared with other users or stored in the company database.");setError("");}catch{setError("Browser storage is unavailable. Settings were not saved.");}}

 return <main className="dashboard-shell">
  <aside className="dash-sidebar"><Link href="/" className="brand dash-brand"><span className="brand-mark">D<span>.</span></span><span className="brand-copy"><strong>DHARMA SERVICES</strong><small>MANAGEMENT PORTAL</small></span></Link><div className="dash-nav-label">WORKSPACE</div>{nav.map(([icon,label,url])=><Link key={url} href={url} className={"dash-nav "+(url==="/admin/settings"?"active":"")}><span>{icon}</span>{label}</Link>)}<div className="dash-sidebar-bottom"><div className="dash-user"><div className="dash-avatar">A</div><div><b>Administrator</b><small>Frontend preview</small></div></div><Link href="/login" className="dash-logout">↪ Sign out</Link></div></aside>
  <section className="dash-main"><header className="dash-topbar"><div><span className="dash-breadcrumb">Workspace /</span> <b>Company Settings</b></div><span className="dash-date">ADMIN CONFIGURATION</span></header>
   <div className="dash-content"><div className="employee-page-head"><div><span className="section-kicker">PORTAL CONFIGURATION</span><h1>Company Settings</h1><p>Set company details and default payroll values for the portal preview.</p></div></div>
    <form className="employee-form settings-form" onSubmit={save}>
     <section className="employee-form-section"><div className="employee-form-heading"><span>01</span><div><h2>Company profile</h2><p>Used as the display details on public pages and letter templates.</p></div></div><div className="employee-form-grid">
      <label className="employee-form-field"><span>Company name *</span><input required value={settings.company} onChange={event=>update("company",event.target.value)}/></label>
      <label className="employee-form-field"><span>Tagline</span><input value={settings.tagline} onChange={event=>update("tagline",event.target.value)}/></label>
      <label className="employee-form-field"><span>Official phone</span><input type="tel" value={settings.phone} onChange={event=>update("phone",event.target.value)} placeholder="Add company contact number"/></label>
      <label className="employee-form-field"><span>Company email</span><input type="email" value={settings.email} onChange={event=>update("email",event.target.value)} placeholder="Add official email later"/></label>
      <label className="employee-form-field full"><span>Office address</span><textarea rows={3} value={settings.address} onChange={event=>update("address",event.target.value)} placeholder="Enter registered / office address"/></label>
     </div></section>
     <section className="employee-form-section"><div className="employee-form-heading"><span>02</span><div><h2>Designation salary rates</h2><p>Default monthly rates. An individual employee salary can override the designation rate.</p></div></div><div className="employee-form-grid">{Object.entries(settings.rates).map(([role,value])=><label className="employee-form-field" key={role}><span>{role} · Monthly salary (₹)</span><input type="number" min="0" step="0.01" value={value} onChange={event=>updateRate(role,event.target.value)} placeholder="Set monthly rate"/></label>)}</div></section>
     <section className="employee-form-section"><div className="employee-form-heading"><span>03</span><div><h2>Payroll rules</h2><p>These are the agreed preview rules. Production calculation must be tested before salary finalisation.</p></div></div><div className="employee-form-grid">
      <label className="employee-form-field"><span>Monthly salary basis</span><input value={settings.salaryBasis+" days"} readOnly/></label>
      <label className="employee-form-field"><span>Overtime rate (₹ per hour)</span><input type="number" min="0" step="0.01" value={settings.overtimeRate} onChange={event=>update("overtimeRate",event.target.value)} placeholder="To be configured"/></label>
     </div><div className="settings-rule-list"><p><b>Paid leave:</b> Admin-approved paid leave is payable and does not reduce salary.</p><p><b>Unpaid leave / absence:</b> Deducted according to approved payroll rules.</p><p><b>Half day:</b> Half-day deduction.</p><p><b>Weekly off / holidays:</b> Not automatically deducted.</p><p><b>Advances, mid-month joining/leaving and overtime:</b> Must be included in the reviewed payroll calculation before production use.</p></div></section>
     <div className="employee-form-actions"><button className="dash-primary" disabled={!loaded}>Save settings preview →</button></div>
     {notice&&<p className="employee-preview-message" role="status">{notice}</p>}
     {error&&<p className="employee-preview-message" role="alert" style={{background:"#fff0f0",color:"#a33"}}>{error}</p>}
    </form>
    <div className="dash-demo-note">SETTINGS PREVIEW · These values are saved in this browser only. Role permissions, company-wide configuration, payment provider credentials, SMTP settings and audit history will be connected securely in the backend phase. Never enter secrets here.</div>
   </div>
  </section>
 </main>;
}
