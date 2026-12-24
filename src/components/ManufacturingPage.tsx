'use client';
import Link from 'next/link';
import { ArrowRight, Check, Layers, Mail, Package, PencilRuler, Scissors, Shirt, Sparkles, type LucideIcon } from 'lucide-react';
import { Header, Footer, useSiteContent } from '@/components/Site';
import { ZoomPhoto } from '@/components/ZoomPhoto';
import { AnimHeading, AnimText } from '@/components/anim';

const stepIcons: LucideIcon[] = [Layers, PencilRuler, Scissors, Shirt, Sparkles, Package];

/** Title and intro: content.pages.manufacturing. Everything else: content.manufacturing. */
export function ManufacturingPage() {
  const c = useSiteContent();
  const m = c.manufacturing;
  const intro = c.pages.manufacturing;
  return (
    <>
      <Header />
      <main className="mfg-page">
        <div className="breadcrumb"><Link href="/">Home</Link> › <b>{intro.title}</b></div>

        <section className="mfg-hero">
          <div className="mfg-hero-copy">
            <AnimHeading as="h1" text={intro.title} />
            <AnimText text={intro.description} />
            <div className="hero-actions">
              <Link className="btn light" href="/contact">Request a Quote <ArrowRight size={18} /></Link>
              <a className="btn outline" href="#process">See Our Process</a>
            </div>
          </div>
          <ZoomPhoto className="mfg-hero-photo" src={m.heroImage} label="Finished garments on the production floor" />
        </section>

        <section className="mfg-section" id="process">
          <div className="mfg-head"><AnimHeading text={m.processTitle} /><AnimText text={m.processText} /></div>
          <ol className="mfg-steps">
            {m.steps.map(([title, text], i) => { const I = stepIcons[i % stepIcons.length]; return <li key={title}><span className="mfg-step-icon"><I size={26} strokeWidth={1.7} /></span><b>{i + 1}. {title}</b><p>{text}</p></li>; })}
          </ol>
        </section>

        <section className="mfg-section">
          <div className="mfg-head"><AnimHeading text={m.rangeTitle} /></div>
          <div className="mfg-cards">
            {m.range.map(x => (
              <div className="mfg-card" key={x.title}>
                <ZoomPhoto className="mfg-card-photo" src={x.image} label={x.title} />
                <div><b>{x.title}</b><p>{x.text}</p><Link href={x.href}>View range <ArrowRight size={15} /></Link></div>
              </div>
            ))}
          </div>
        </section>

        <section className="mfg-quality">
          <ZoomPhoto className="mfg-quality-photo" src={m.qualityImage} label={m.qualityTitle} />
          <div>
            <AnimHeading text={m.qualityTitle} />
            <ul>{m.quality.map(([title, text]) => <li key={title}><Check size={20} strokeWidth={3} /><div><b>{title}</b><p>{text}</p></div></li>)}</ul>
          </div>
        </section>

        <section className="mfg-cta">
          <div><AnimHeading text={m.ctaTitle} /><AnimText text={m.ctaText} /></div>
          <Link className="btn light" href="/contact"><Mail size={18} /> Start an Enquiry</Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
