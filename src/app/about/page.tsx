import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

const values = [
  ["Dependability", "We take commitments seriously and aim to make service delivery consistent."],
  ["Professionalism", "We value respectful communication, clear coordination and responsible work."],
  ["Accountability", "We believe every task should have clear ownership and follow-through."],
];

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="inner-page">
        <section className="inner-hero">
          <div className="container inner-hero-grid"><div><span className="section-kicker">ABOUT DHARMA SERVICES</span><h1>People, processes and <em>professional service.</em></h1><p>We help organisations bring dependable people and practical workforce support together—so everyday operations can run with greater confidence.</p><Link href="/contact" className="button button-gold">Talk to our team <span>↗</span></Link></div><div className="inner-hero-art"><div className="inner-art-ring" /><div className="inner-art-card"><span>OUR APPROACH</span><strong>People first.<br/>Service always.</strong><small>Dependability · Professionalism · Accountability</small></div><div className="inner-art-mark">D<span>.</span></div></div></div>
        </section>
        <section className="inner-story"><div className="container inner-story-grid"><div><span className="section-kicker">OUR PURPOSE</span><h2>Good work begins<br/>with <em>good people.</em></h2></div><div><p className="inner-lead">Dharma Services is focused on connecting people, processes and professional service.</p><p>Our approach starts with understanding the requirement, planning practical workforce support and coordinating delivery with care. We aim to make it easier for organisations to manage the people and services that keep their work moving.</p><p>Every engagement is discussed and scoped according to the client's operational needs, site requirements and agreed responsibilities.</p><Link className="under-link" href="/services">Explore our services <span>↗</span></Link></div></div></section>
        <section className="values-section"><div className="container"><div className="section-kicker">WHAT GUIDES US</div><h2>Principles behind <em>everyday work.</em></h2><div className="values-grid">{values.map((value,index)=><article key={value[0]}><span>0{index+1}</span><h3>{value[0]}</h3><p>{value[1]}</p></article>)}</div></div></section>
        <section className="inner-cta"><div className="container inner-cta-box"><div><span className="section-kicker">LET’S WORK TOGETHER</span><h2>Have a workforce<br/>requirement?</h2><p>Tell us what your organisation needs. We can discuss the scope and next steps.</p></div><Link className="button button-dark" href="/contact">Send an enquiry <span>↗</span></Link></div></section>
      </main>
      <SiteFooter />
    </>
  );
}
