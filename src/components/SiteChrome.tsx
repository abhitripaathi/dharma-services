"use client";

import Link from "next/link";
import { useState } from "react";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <div className="top-strip"><div className="container strip-inner"><span>DEPENDABLE PEOPLE. PROFESSIONAL SERVICE.</span><span className="strip-right">Workforce solutions <i /> Built around your needs</span></div></div>
      <header className="site-header">
        <div className="container nav-wrap">
          <Link className="brand" href="/" aria-label="Dharma Services home" onClick={close}><span className="brand-mark">D<span>.</span></span><span className="brand-copy"><strong>DHARMA SERVICES</strong><small>MANPOWER &amp; WORKFORCE SOLUTIONS</small></span></Link>
          <button className="menu-toggle" type="button" onClick={() => setOpen(value => !value)} aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open}>{open ? "✕" : "☰"}</button>
          <nav className={open ? "nav-links open" : "nav-links"} aria-label="Main navigation">
            <Link href="/" onClick={close}>Home</Link><Link href="/about" onClick={close}>About Us</Link><Link href="/services" onClick={close}>Services</Link><Link href="/#process" onClick={close}>Our Process</Link><Link href="/contact" onClick={close}>Contact</Link>
          </nav>
          <Link className="login-link" href="/login">Portal Login <span>↗</span></Link>
        </div>
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <Link className="brand footer-brand" href="/"><span className="brand-mark">D<span>.</span></span><span className="brand-copy"><strong>DHARMA SERVICES</strong><small>MANPOWER &amp; WORKFORCE SOLUTIONS</small></span></Link>
        <p>Dependable people. Professional service.</p>
        <Link href="/login">Authorised Portal Login ↗</Link>
      </div>
      <div className="container footer-bottom"><span>© 2026 Dharma Services. All rights reserved.</span><span><Link href="/about">About</Link>　·　<Link href="/services">Services</Link>　·　<Link href="/contact">Contact</Link>　·　<Link href="/login">Portal Login</Link></span></div>
    </footer>
  );
}
