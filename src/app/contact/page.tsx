"use client";

import { useState } from "react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", company: "", phone: "", email: "", service: "", message: "" });
  function update(key: keyof typeof form, value: string) {
    setForm(current => ({ ...current, [key]: value }));
    setSent(false);
  }
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <>
      <SiteHeader />
      <main className="inner-page">
        <section className="inner-hero contact-hero"><div className="container inner-hero-grid"><div><span className="section-kicker">CONTACT DHARMA SERVICES</span><h1>Tell us what your <em>team needs.</em></h1><p>Share a few details about your manpower or service requirement. We can review the scope and discuss the next step.</p><div className="contact-promise"><span /> A clear conversation. A practical next step.</div></div><div className="contact-hero-note"><span>START A CONVERSATION</span><strong>Let's make<br/>work work better.</strong><small>MANPOWER · FACILITY · WORKFORCE SUPPORT</small></div></div></section>
        <section className="contact-form-section"><div className="container contact-page-grid"><div className="contact-side-copy"><span className="section-kicker">SEND AN ENQUIRY</span><h2>We’re ready<br/>to <em>listen.</em></h2><p>Use the form to outline your requirement. Please do not submit confidential employee, identity or bank information here.</p><div className="contact-side-line" /><small>DHARMA SERVICES<br/>MANPOWER &amp; WORKFORCE SOLUTIONS</small></div>
          <form className="contact-form-card" onSubmit={submit}>
            <div className="contact-form-heading"><h2>Requirement details</h2><p>Fields marked * are required.</p></div>
            <div className="contact-form-grid">
              <label><span>Your name *</span><input required value={form.name} onChange={event => update("name",event.target.value)} placeholder="Enter your name" /></label>
              <label><span>Company / organisation</span><input value={form.company} onChange={event => update("company",event.target.value)} placeholder="Organisation name" /></label>
              <label><span>Mobile number *</span><input required type="tel" pattern="[0-9+()\-\s]{7,20}" value={form.phone} onChange={event => update("phone",event.target.value)} placeholder="Enter contact number" /></label>
              <label><span>Email address</span><input type="email" value={form.email} onChange={event => update("email",event.target.value)} placeholder="name@example.com" /></label>
              <label className="full"><span>Service required</span><select value={form.service} onChange={event => update("service",event.target.value)}><option value="">Select a service</option><option>Manpower Outsourcing</option><option>Contractual Staffing</option><option>Housekeeping Services</option><option>Facility Support</option><option>Workforce Management</option><option>Other</option></select></label>
              <label className="full"><span>Tell us about your requirement *</span><textarea required rows={5} value={form.message} onChange={event => update("message",event.target.value)} placeholder="Location, number of people, roles or service expectations..." /></label>
            </div>
            <button className="button button-dark" type="submit">Submit enquiry <span>↗</span></button>
            {sent && <p className="contact-form-success" role="status">Your details have passed the form check. The enquiry is not sent or stored yet; a company contact channel will be connected during backend setup.</p>}
            <small className="contact-form-note">This form is currently a frontend preview. Do not enter sensitive personal information.</small>
          </form>
        </div></section>
      </main>
      <SiteFooter />
    </>
  );
}
