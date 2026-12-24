'use client';
// Manufacturing page design from github.com/Rajeshkumar-G-FSD/rudhivickmanufeactring, using this site's header, footer and editable content.
import Link from 'next/link';
import { ArrowRight, Layers, Scissors, Shirt, Package, type LucideIcon } from 'lucide-react';
import { Header, Footer, useSiteContent } from '@/components/Site';
import { AnimHeading, AnimText } from '@/components/anim';

const stepIcons: LucideIcon[] = [Layers, Scissors, Shirt, Package];
const pad = (n: number) => String(n).padStart(2, '0');

/** All text and the photo come from content.manufacturing (editable in admin). */
export function ManufacturingPage() {
  const c = useSiteContent();
  const m = c.manufacturing;
  return (
    <>
      <Header />
      <main className="inner-page manufacturing-page">
        <section className="inner-hero manufacturing-hero">
          <div className="inner-hero-content">
            <p className="eyebrow">{m.eyebrow}</p>
            <h1><AnimHeading as="span" text={m.heroTitle} /> <AnimHeading as="em" text={m.heroAccent} /></h1>
            <AnimText text={m.heroText} />
            <Link href="/contact" className="inner-primary">Discuss a manufacturing requirement <span>→</span></Link>
            <div className="hero-proof">{m.proof.map((p, i) => <span key={p} className="hero-proof-item">{i > 0 && <i />}<span>{p}</span></span>)}</div>
          </div>
          <div className="manufacturing-hero-art">
            <div className="factory-photo-main" style={{ backgroundImage: `linear-gradient(0deg,#06172dd9,transparent 70%),url("${m.heroImage.replace(/"/g, '%22')}")` }}>
              <span>APPAREL<br />MANUFACTURING</span>
            </div>
            <div className="factory-photo-small"><b>01</b><span>DEVELOPMENT<br />TO DELIVERY</span></div>
          </div>
        </section>

        <section className="manufacturing-intro">
          <div><p className="eyebrow">OUR APPROACH</p><h2>{m.approachTitle} <em>{m.approachAccent}</em></h2></div>
          <p>{m.approachText}</p>
        </section>

        <section className="manufacturing-process" id="process">
          <div className="section-title-dark"><p className="eyebrow">OUR WORKFLOW</p><AnimHeading text={m.processTitle} align="center" /><p>{m.processText}</p></div>
          <div className="process-grid">
            {m.steps.map(([title, text], i) => { const I = stepIcons[i % stepIcons.length]; return (
              <article className="process-card" key={title}>
                <div className="process-top"><span>{pad(i + 1)}</span><I size={28} strokeWidth={1.5} /></div>
                <h3>{title}</h3><p>{text}</p>
              </article>
            ); })}
          </div>
        </section>

        <section className="manufacturing-capabilities">
          <div className="section-title"><p className="eyebrow">WHAT WE MAKE</p><AnimHeading text={m.capabilitiesTitle} align="center" /><p>{m.capabilitiesText}</p></div>
          <div className="capability-grid">
            {m.capabilities.map((cap, i) => (
              <article className="capability-card" key={cap.title}>
                <span className="capability-number">{pad(i + 1)}</span>
                <h3>{cap.title}</h3>
                <div className="capability-tags">{cap.tags.map(t => <span key={t}>{t}</span>)}</div>
              </article>
            ))}
          </div>
        </section>

        <section className="quality-band">
          <div><p className="eyebrow">QUALITY THROUGH THE PROCESS</p><AnimHeading text={m.qualityTitle} /><p>{m.qualityText}</p></div>
          <div className="quality-points">{m.quality.map((q, i) => <span key={q}>{pad(i + 1)} <b>{q}</b></span>)}</div>
        </section>

        <section className="manufacturing-cta">
          <p className="eyebrow">{m.ctaEyebrow}</p>
          <AnimHeading text={m.ctaTitle} align="center" />
          <p>{m.ctaText}</p>
          <Link href="/contact" className="inner-primary">Start a manufacturing enquiry <ArrowRight size={18} /></Link>
        </section>
        {m.note && <p className="manufacturing-note">{m.note}</p>}
      </main>
      <Footer />
    </>
  );
}
