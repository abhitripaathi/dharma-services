"use client";

import { useState } from "react";

const services = [
  { number: "01", title: "Manpower Outsourcing", text: "Reliable workforce support tailored to your operational requirements.", icon: "↗" },
  { number: "02", title: "Contractual Staffing", text: "Structured staffing solutions with clear coordination and accountability.", icon: "▤" },
  { number: "03", title: "Housekeeping Services", text: "Professional facility care focused on clean, safe and welcoming spaces.", icon: "✳" },
  { number: "04", title: "Workforce Management", text: "People, attendance and service operations organised with care.", icon: "◫" },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <main>
      <div className="top-strip"><div className="container strip-inner"><span>DEPENDABLE PEOPLE. PROFESSIONAL SERVICE.</span><span className="strip-right">Workforce solutions <i /> Built around your needs</span></div></div>
      <header className="site-header">
        <div className="container nav-wrap">
          <a className="brand" href="#home" aria-label="Dharma Services home"><span className="brand-mark">D<span>.</span></span><span className="brand-copy"><strong>DHARMA SERVICES</strong><small>MANPOWER &amp; WORKFORCE SOLUTIONS</small></span></a>
          <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? "✕" : "☰"}</button>
          <nav className={menuOpen ? "nav-links open" : "nav-links"}>
            <a className="active" href="/" onClick={() => setMenuOpen(false)}>Home</a><a href="/about" onClick={() => setMenuOpen(false)}>About Us</a><a href="/services" onClick={() => setMenuOpen(false)}>Services</a><a href="#process" onClick={() => setMenuOpen(false)}>Our Process</a><a href="/contact" onClick={() => setMenuOpen(false)}>Contact</a>
          </nav>
          <a className="login-link" href="/login">Portal Login <span>↗</span></a>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-grid" />
        <div className="container hero-layout">
          <div className="hero-copy">
            <div className="eyebrow"><span /> PEOPLE-FIRST WORKFORCE SOLUTIONS</div>
            <h1>Building stronger<br /><em>teams.</em> Delivering<br />better service.</h1>
            <p className="hero-description">The right people make every operation stronger. We help businesses build dependable teams and manage their workforce with confidence.</p>
            <div className="hero-actions"><a className="button button-gold" href="#contact">Discuss your requirement <span>↗</span></a><a className="text-link" href="#services">Explore our services <span>→</span></a></div>
            <div className="hero-note"><span className="note-line" /> A dependable partner for people and operations.</div>
          </div>
          <div className="hero-visual" aria-label="Workforce team illustration">
            <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
            <div className="visual-label label-top"><span className="label-dot" /> PEOPLE FIRST <b>01 / 04</b></div>
            <div className="team-art">
              <div className="sun-disc" />
              <div className="person person-back"><div className="head" /><div className="body" /></div>
              <div className="person person-left"><div className="head" /><div className="body" /></div>
              <div className="person person-right"><div className="head" /><div className="body" /></div>
              <div className="person person-front"><div className="head" /><div className="body" /></div>
              <div className="floor-shadow" />
            </div>
            <div className="floating-card card-quality"><span className="mini-icon">✦</span><span><b>Quality-led service</b><small>People you can rely on</small></span></div>
            <div className="floating-card card-workforce"><b>Workforce</b><small>Managed with care.</small><div className="avatar-row"><i> D </i><i> S </i><i> + </i></div></div>
            <div className="visual-caption">TRUST IS BUILT THROUGH EVERYDAY ACTIONS.</div>
          </div>
        </div>
        <div className="hero-bottom"><div className="container hero-bottom-inner"><span>OUR COMMITMENT</span><p>Dependability <b>·</b> Professionalism <b>·</b> Accountability</p><a href="#about">SCROLL TO DISCOVER ↓</a></div></div>
      </section>

      <section className="intro-section" id="about"><div className="container intro-grid"><div><div className="section-kicker">01 — WHO WE ARE</div><h2>Good work begins<br />with <em>good people.</em></h2></div><div className="intro-content"><p className="intro-lead">Dharma Services is focused on connecting people, processes and professional service.</p><p>We aim to make workforce support simpler for organisations through dependable manpower, thoughtful coordination and a commitment to doing things the right way.</p><a className="under-link" href="#contact">Get to know us <span>↗</span></a></div></div></section>

      <section className="services-section" id="services"><div className="container"><div className="section-heading"><div><div className="section-kicker">02 — WHAT WE DO</div><h2>Services that keep<br /><em>business moving.</em></h2></div><p>Practical workforce and facility support designed around the needs of your organisation.</p></div><div className="service-grid">{services.map((service) => <article className="service-card" key={service.number}><div className="service-top"><span>{service.number} / SERVICE</span><b>{service.icon}</b></div><h3>{service.title}</h3><p>{service.text}</p><a href="#contact" aria-label={"Enquire about " + service.title}>Learn more <span>↗</span></a></article>)}</div></div></section>

      <section className="process-section" id="process"><div className="container process-layout"><div><div className="section-kicker light-kicker">03 — HOW WE WORK</div><h2>A clear process.<br /><em>A stronger team.</em></h2><p className="process-intro">We start by understanding your requirements and stay focused on reliable execution.</p></div><div className="process-steps"><div><span>01</span><section><h3>Understand</h3><p>We listen to your workforce and service requirements.</p></section></div><div><span>02</span><section><h3>Plan</h3><p>We align the right people and practical approach.</p></section></div><div><span>03</span><section><h3>Deliver</h3><p>We coordinate service delivery with care and accountability.</p></section></div></div></div></section>

      <section className="contact-section" id="contact"><div className="container contact-box"><div><div className="section-kicker">04 — LET’S CONNECT</div><h2>Let’s build a team<br /><em>that works.</em></h2><p>Have a manpower or service requirement? Tell us what you need and our team can take it forward.</p></div><div className="contact-action"><a className="button button-dark" href="/contact">Contact Dharma Services <span>↗</span></a><small>Share your requirement through our enquiry page.</small></div></div></section>

      <footer className="site-footer"><div className="container footer-main"><a className="brand footer-brand" href="#home"><span className="brand-mark">D<span>.</span></span><span className="brand-copy"><strong>DHARMA SERVICES</strong><small>MANPOWER &amp; WORKFORCE SOLUTIONS</small></span></a><p>Dependable people. Professional service.</p><a href="/login">Authorised Portal Login ↗</a></div><div className="container footer-bottom"><span>© 2026 Dharma Services. All rights reserved.</span><span><a href="/about">About</a>　·　<a href="/services">Services</a>　·　<a href="/contact">Contact</a>　·　<a href="/login">Portal Login</a></span></div></footer>
    </main>
  );
}
