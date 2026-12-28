import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

const services = [
  ["01", "Manpower Outsourcing", "Workforce support planned around the roles, site conditions and operating needs of your organisation.", "↗"],
  ["02", "Contractual Staffing", "Staffing coordination with clear role expectations, communication and service responsibilities.", "▤"],
  ["03", "Housekeeping Services", "Housekeeping support focused on clean, organised and welcoming work environments.", "✳"],
  ["04", "Facility Support", "Practical support for day-to-day facility operations and essential site requirements.", "⌂"],
  ["05", "Workforce Management", "A structured approach to employee records, attendance coordination and workforce administration.", "◫"],
];

export default function ServicesPage() {
  return (
    <>
      <SiteHeader />
      <main className="inner-page">
        <section className="inner-hero service-hero"><div className="container inner-hero-grid"><div><span className="section-kicker">OUR SERVICES</span><h1>Practical support for <em>people and operations.</em></h1><p>Workforce and facility services shaped around your organisation's real requirements—not a one-size-fits-all checklist.</p><Link href="/contact" className="button button-gold">Discuss your requirement <span>↗</span></Link></div><div className="service-hero-art"><div className="service-art-line line-a" /><div className="service-art-line line-b" /><div className="service-art-number">05</div><span>CONNECTED<br/>SERVICE SUPPORT</span></div></div></section>
        <section className="service-list-section"><div className="container"><div className="section-heading"><div><div className="section-kicker">WHAT WE CAN SUPPORT</div><h2>Services that keep<br/><em>business moving.</em></h2></div><p>Final scope, staffing levels and service arrangements are confirmed after understanding the site and requirement.</p></div><div className="service-list-grid">{services.map(service=><article className="service-list-card" key={service[0]}><div className="service-list-top"><span>{service[0]} / SERVICE</span><b>{service[3]}</b></div><h3>{service[1]}</h3><p>{service[2]}</p><Link href="/contact">Discuss this service <span>↗</span></Link></article>)}</div></div></section>
        <section className="service-process"><div className="container service-process-grid"><div><span className="section-kicker light-kicker">A CLEAR START</span><h2>First understand.<br/><em>Then deliver.</em></h2><p>We begin with your requirements, confirm the expected scope and coordinate the next steps with clarity.</p></div><div className="service-process-steps"><div><b>01</b><span><strong>Share your requirement</strong><small>Tell us about the location, roles and service expectations.</small></span></div><div><b>02</b><span><strong>Discuss the scope</strong><small>We review the details and agree on a practical approach.</small></span></div><div><b>03</b><span><strong>Plan the service</strong><small>Responsibilities and coordination are confirmed before work begins.</small></span></div></div></div></section>
      </main>
      <SiteFooter />
    </>
  );
}
