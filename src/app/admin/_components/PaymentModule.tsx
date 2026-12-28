"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type PayrollRow = { id: string; name: string; designation: string; monthlySalary: number; netPay: number };
type Payment = { id: string; employeeId: string; name: string; month: string; amount: number; method: "CASH" | "BANK" | "UPI"; date: string; reference: string };
const nav = [["⌂","Overview","/admin"],["♙","Employees","/admin/employees"],["✓","Attendance","/admin/attendance"],["◷","Leave","/admin/leave"],["₹","Payroll","/admin/payroll"],["⇄","Payments","/admin/payments"],["▤","Documents","/admin/documents"],["▥","Reports","/admin/reports"],["✉","Letter Pad","/admin/letters"],["▣","ID Card Maker","/admin/id-card"],["⚙","Settings","/admin/settings"]];
const money = (amount: number) => "₹" + Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const storageKey = "dharma-services-payment-preview-v1";

export default function PaymentModule() {
  const [month, setMonth] = useState("2026-12");
  const [payroll, setPayroll] = useState<PayrollRow[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<Payment["method"]>("BANK");
  const [date, setDate] = useState("");
  const [reference, setReference] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const today = new Date().toISOString().slice(0,10);
    setDate(today);
    setMonth(today.slice(0,7));
    try { setPayments(JSON.parse(localStorage.getItem(storageKey) || "[]") as Payment[]); }
    catch { setPayments([]); }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(storageKey, JSON.stringify(payments));
  }, [payments, ready]);

  useEffect(() => {
    let active = true;
    fetch("/api/payroll?month=" + encodeURIComponent(month))
      .then(async response => { const result = await response.json(); if (!response.ok) throw new Error(result.error || "Payroll could not be loaded."); return result.payroll as PayrollRow[]; })
      .then(rows => { if (active) setPayroll(rows); })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : "Unable to load payroll."); });
    return () => { active = false; };
  }, [month]);

  const monthPayments = payments.filter(payment => payment.month === month);
  const paidFor = (id: string) => monthPayments.filter(payment => payment.employeeId === id).reduce((sum, payment) => sum + payment.amount, 0);
  const rows = useMemo(() => payroll.filter(row => [row.name,row.id,row.designation].join(" ").toLowerCase().includes(query.toLowerCase())), [payroll,query]);
  const totalPayable = payroll.reduce((sum,row)=>sum+row.netPay,0);
  const totalPaid = monthPayments.reduce((sum,payment)=>sum+payment.amount,0);
  const outstanding = Math.max(0,totalPayable-totalPaid);
  const selected = payroll.find(row=>row.id===employeeId);
  const selectedBalance = selected ? Math.max(0,selected.netPay-paidFor(selected.id)) : 0;

  function recordPayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice("");
    const value = Number(amount);
    if (!selected) { setError("Select an employee first."); return; }
    if (!Number.isFinite(value) || value <= 0) { setError("Enter a valid payment amount."); return; }
    if (value > selectedBalance) { setError("Payment cannot exceed the outstanding balance of " + money(selectedBalance) + "."); return; }
    setSaving(true);
    const entry: Payment = { id: "PAY-" + Date.now(), employeeId, name: selected.name, month, amount: value, method, date, reference: reference.trim() };
    setPayments(current => [entry,...current]);
    setAmount(""); setReference(""); setSaving(false);
    setNotice("Manual payment entry saved in this browser only. No money was transferred.");
  }

  return (
    <main className="dashboard-shell">
      <aside className="dash-sidebar"><Link href="/" className="brand dash-brand"><span className="brand-mark">D<span>.</span></span><span className="brand-copy"><strong>DHARMA SERVICES</strong><small>MANAGEMENT PORTAL</small></span></Link><div className="dash-nav-label">WORKSPACE</div>{nav.map(([icon,label,url])=><Link key={url} href={url} className={"dash-nav "+(url==="/admin/payments"?"active":"")}><span>{icon}</span>{label}</Link>)}<div className="dash-sidebar-bottom"><div className="dash-user"><div className="dash-avatar">A</div><div><b>Administrator</b><small>Frontend preview</small></div></div><Link href="/login" className="dash-logout">↪ Sign out</Link></div></aside>
      <section className="dash-main">
        <header className="dash-topbar"><div><span className="dash-breadcrumb">Workspace /</span> <b>Salary Payments</b></div><span className="dash-date">PAYMENT REGISTER</span></header>
        <div className="dash-content">
          <div className="employee-page-head"><div><span className="section-kicker">SALARY MANAGEMENT</span><h1>Salary Payments</h1><p>Record manual salary payments and track each employee's remaining balance.</p></div><input type="month" value={month} onChange={event=>setMonth(event.target.value)} /></div>
          <div className="employee-metrics"><article><span>Net payable</span><b>{money(totalPayable)}</b><small>For selected month</small></article><article><span>Recorded payments</span><b>{money(totalPaid)}</b><small>Manual preview entries</small></article><article><span>Outstanding balance</span><b>{money(outstanding)}</b><small>Not yet recorded as paid</small></article><article><span>Transactions</span><b>{monthPayments.length}</b><small>In this browser</small></article></div>
          <section className="employee-directory">
            <div className="employee-directory-title"><div><h2>Record a manual payment</h2><p>Choose an employee and enter the amount paid.</p></div><span>MANUAL ENTRY</span></div>
            <form className="employee-form-grid payment-entry-form" onSubmit={recordPayment}>
              <label className="employee-form-field"><span>Employee<i>*</i></span><select required value={employeeId} onChange={event=>setEmployeeId(event.target.value)}><option value="">Select employee</option>{payroll.map(row=><option key={row.id} value={row.id}>{row.name} · {row.id}</option>)}</select></label>
              <label className="employee-form-field"><span>Amount paid (₹)<i>*</i></span><input required type="number" min="0.01" step="0.01" max={selectedBalance || undefined} value={amount} onChange={event=>setAmount(event.target.value)} placeholder="Enter amount" /></label>
              <label className="employee-form-field"><span>Payment method<i>*</i></span><select value={method} onChange={event=>setMethod(event.target.value as Payment["method"])}><option value="BANK">Bank transfer</option><option value="UPI">UPI</option><option value="CASH">Cash</option></select></label>
              <label className="employee-form-field"><span>Payment date<i>*</i></span><input required type="date" value={date} onChange={event=>setDate(event.target.value)} /></label>
              <label className="employee-form-field full"><span>Reference / transaction note</span><input value={reference} onChange={event=>setReference(event.target.value)} placeholder="UTR, UPI reference or cash receipt note" /></label>
              {selected && <div className="payment-balance-hint full">Employee net payable: <b>{money(selected.netPay)}</b> · Already recorded: <b>{money(paidFor(selected.id))}</b> · Balance: <b>{money(selectedBalance)}</b></div>}
              <div className="full"><button className="dash-primary" disabled={saving || !payroll.length}>{saving?"Recording...":"Record payment →"}</button></div>
            </form>
          </section>
          <section className="employee-directory" style={{marginTop:20}}>
            <div className="employee-directory-title"><div><h2>Employee payment ledger</h2><p>Balances are calculated from the payroll preview and browser-only manual entries.</p></div><span>{rows.length} employees</span></div>
            <input className="dash-search" placeholder="Search employee, ID or designation..." value={query} onChange={event=>setQuery(event.target.value)} />
            <div className="dash-table-wrap"><table className="dash-table employee-table"><thead><tr><th>EMPLOYEE</th><th>NET PAYABLE</th><th>PAID</th><th>BALANCE</th><th>STATUS</th></tr></thead><tbody>{rows.map(row=>{const paid=paidFor(row.id);const balance=Math.max(0,row.netPay-paid);return <tr key={row.id}><td><b>{row.name}</b><small>{row.id} · {row.designation}</small></td><td>{money(row.netPay)}</td><td>{money(paid)}</td><td><b>{money(balance)}</b></td><td><span className={"status "+(balance===0?"paid":paid>0?"pending":"absent")}>{balance===0?"Paid":paid>0?"Partial":"Pending"}</span></td></tr>})}</tbody></table>{payroll.length===0&&<div className="employee-empty">Add employee records and calculate payroll before recording salary payments.</div>}</div>
          </section>
          <section className="employee-directory" style={{marginTop:20}}><div className="employee-directory-title"><div><h2>Recent transactions</h2><p>Manual payment entries for {month}.</p></div><span>{monthPayments.length} entries</span></div>{monthPayments.length===0?<div className="employee-empty">No manual payments recorded for this month.</div>:<div className="dash-table-wrap"><table className="dash-table"><thead><tr><th>DATE</th><th>EMPLOYEE</th><th>METHOD</th><th>REFERENCE</th><th>AMOUNT</th></tr></thead><tbody>{monthPayments.map(payment=><tr key={payment.id}><td>{payment.date}</td><td><b>{payment.name}</b><small>{payment.id}</small></td><td>{payment.method}</td><td>{payment.reference||"—"}</td><td><b>{money(payment.amount)}</b></td></tr>)}</tbody></table></div>}</section>
          {error&&<p className="employee-preview-message" role="alert" style={{background:"#fff0f0",color:"#a33"}}>{error}</p>}
          {notice&&<p className="employee-preview-message" role="status">{notice}</p>}
          <div className="dash-demo-note">FRONTEND PREVIEW ONLY · Manual entries are saved in this browser's local storage and are not official payroll records. No bank or UPI transfer is made. Secure payment provider integration and audit logging are required before production.</div>
        </div>
      </section>
    </main>
  );
}
