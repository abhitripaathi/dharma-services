"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

type EmployeeForm = {
  name: string;
  phone: string;
  email: string;
  address: string;
  designation: string;
  department: string;
  joiningDate: string;
  salary: string;
};

const initialForm: EmployeeForm = {
  name: "", phone: "", email: "", address: "",
  designation: "", department: "", joiningDate: "", salary: "",
};

export default function NewEmployeePage() {
  const router = useRouter();
  const [form, setForm] = useState<EmployeeForm>(initialForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function update<K extends keyof EmployeeForm>(key: K, value: EmployeeForm[K]) {
    setForm(current => ({ ...current, [key]: value }));
    setMessage("");
    setError("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, salary: Number(form.salary) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Employee could not be saved.");
      setMessage("Employee record saved in this computer's local preview.");
      router.push("/admin/employees");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const field = (label: string, key: keyof EmployeeForm, type = "text", required = false) => (
    <label className="employee-form-field">
      <span>{label}{required && <i>*</i>}</span>
      <input
        type={type}
        value={form[key]}
        onChange={event => update(key, event.target.value)}
        required={required}
        min={type === "number" ? "1" : undefined}
        step={type === "number" ? "0.01" : undefined}
        placeholder={label}
      />
    </label>
  );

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
        <header className="dash-topbar"><div><span className="dash-breadcrumb">Employees /</span> <b>Add employee</b></div><span className="dash-date">EMPLOYEE ONBOARDING</span></header>
        <div className="dash-content">
          <div className="employee-page-head"><div><span className="section-kicker">EMPLOYEE ONBOARDING</span><h1>Add new employee</h1><p>Enter the employee's personal and employment information.</p></div><Link className="employee-back" href="/admin/employees">← Back to directory</Link></div>
          <form className="employee-form" onSubmit={submit}>
            <section className="employee-form-section">
              <div className="employee-form-heading"><span>01</span><div><h2>Personal information</h2><p>Basic identity and contact information.</p></div></div>
              <div className="employee-form-grid">
                {field("Full name", "name", "text", true)}
                {field("Mobile number", "phone", "tel", true)}
                {field("Email address", "email", "email")}
                <label className="employee-form-field full"><span>Residential address</span><textarea value={form.address} onChange={event => update("address", event.target.value)} rows={3} placeholder="Enter complete address" /></label>
              </div>
            </section>
            <section className="employee-form-section">
              <div className="employee-form-heading"><span>02</span><div><h2>Employment details</h2><p>Designation, department and joining information.</p></div></div>
              <div className="employee-form-grid">
                <label className="employee-form-field"><span>Designation<i>*</i></span><select required value={form.designation} onChange={event => update("designation", event.target.value)}><option value="">Select designation</option>{["Room Boy", "Caretaker", "Sweeper", "Security Guard", "Housekeeping Staff", "Office Assistant", "Other"].map(value => <option key={value}>{value}</option>)}</select></label>
                <label className="employee-form-field"><span>Department<i>*</i></span><select required value={form.department} onChange={event => update("department", event.target.value)}><option value="">Select department</option>{["Housekeeping", "Facility", "Security", "Administration", "Other"].map(value => <option key={value}>{value}</option>)}</select></label>
                {field("Joining date", "joiningDate", "date", true)}
                {field("Fixed monthly salary (₹)", "salary", "number", true)}
              </div>
              <p className="employee-form-hint">The payroll plan uses a 30-day monthly basis. Designation rates and individual salary overrides will be configurable in the payroll settings.</p>
            </section>
            <section className="employee-form-section">
              <div className="employee-form-heading"><span>03</span><div><h2>Joining documents</h2><p>Document upload will be enabled after private storage and role-based access are configured.</p></div></div>
              <div className="employee-upload-placeholder"><span>＋</span><div><b>Employee document checklist</b><small>Photo, identity proof, bank proof and appointment/joining documents. Upload controls are intentionally disabled in this frontend stage.</small></div></div>
            </section>
            <div className="employee-form-actions"><Link href="/admin/employees" className="employee-cancel">Cancel</Link><button className="dash-primary" type="submit" disabled={saving}>{saving ? "Saving..." : "Save employee →"}</button></div>
            {error && <p className="employee-preview-message" role="alert" style={{background:"#fff0f0",color:"#a33"}}>{error}</p>}
            {message && <p className="employee-preview-message" role="status">{message}</p>}
          </form>
          <div className="dash-demo-note">LOCAL PREVIEW ONLY · This record is saved to a local JSON file on this development computer. It is not production storage. Do not enter real Aadhaar, bank or other sensitive documents until secure authentication and private storage are configured.</div>
        </div>
      </section>
    </main>
  );
}
