'use client';
import Link from 'next/link';
import { ArrowRight, LayoutGrid, Grid3x3, Feather, ShieldCheck, Factory, School, Mail, type LucideIcon } from 'lucide-react';
import { useSiteContent } from '@/components/Site';
import { UniformsHeader, UniformsFooter } from '@/components/UniformsChrome';
import { ZoomPhoto } from '@/components/ZoomPhoto';
import { AnimHeading, AnimText } from '@/components/anim';

type Item = { title: string; text: string; image: string };
const featureIcons: LucideIcon[] = [Grid3x3, Feather, ShieldCheck, Factory];

function ProductCards({ items, idPrefix }: { items: Item[]; idPrefix: string }) {
  return (
    <div className="uni-cards">
      {items.map((x, i) => (
        <div className="uni-card" key={x.title} id={`${idPrefix}-${i}`}>
          <ZoomPhoto className="uni-card-photo" src={x.image} label={x.title}/>
          <div className="uni-card-body">
            <b>{x.title}</b>
            <p>{x.text}</p>
            <Link href="/contact">Enquire Now <ArrowRight size={15} /></Link>
          </div>
        </div>
      ))}
    </div>
  );
}

/** RIDHVICK UNIFORMS (formerly AVRO): knitted + woven uniform ranges. Content: content.uniforms; full product list: brand "avro" categories. */
export function UniformsPage() {
  const c = useSiteContent();
  const u = c.uniforms;
  const brand = c.brands.find(b => b.slug === 'avro');
  return (
    <>
      <UniformsHeader />
      <main className="uni-page">
        <div className="breadcrumb"><Link href="/">Home</Link> › <Link href="/brands">Our Products</Link> › <b>{brand?.name || 'RIDHVICK UNIFORMS'}</b></div>

        <section className="uni-hero">
          <div className="uni-hero-copy">
            <h1><AnimHeading as="span" text={u.heroTitle} /><AnimHeading as="span" text={u.heroAccent} className="uni-accent" /></h1>
            <AnimText text={u.heroText} />
            <div className="uni-hero-actions">
              <a className="uni-btn green" href="#knitted"><LayoutGrid size={17} /> Explore Knitted Range <ArrowRight size={16} /></a>
              <a className="uni-btn outline" href="#woven"><LayoutGrid size={17} /> Explore Woven Range <ArrowRight size={16} /></a>
            </div>
          </div>
          <ZoomPhoto className="uni-hero-photo" src={u.heroImage} label="Students in Ridhvick uniforms" />
        </section>

        <section className="uni-features" id="capabilities">
          {u.features.map(([t, d], i) => { const I = featureIcons[i % featureIcons.length]; return <div key={t}><I size={40} strokeWidth={1.5} /><div><b>{t}</b><small>{d}</small></div></div>; })}
        </section>

        <section className="uni-section">
          <div className="uni-center">
            <AnimHeading text={u.rangesTitle} align="center" />
            <span className="uni-rule center" />
            <AnimText text={u.rangesText} align="center" />
          </div>
          <div className="uni-ranges">
            {[{ id: 'knitted', r: u.knitted, cls: 'knit' }, { id: 'woven', r: u.woven, cls: 'woven' }].map(({ id, r, cls }) => (
              <div key={id} className={`uni-range ${cls}`}>
                <div className="uni-range-copy">
                  <h3>{r.title}</h3>
                  <p>{r.text}</p>
                  <a className="uni-btn green" href={`#${id}`}>View {r.title} <ArrowRight size={16} /></a>
                </div>
                <ZoomPhoto className="uni-range-photo" src={r.image} label={r.title}/>
              </div>
            ))}
          </div>
        </section>

        <section className="uni-section" id="knitted">
          <div className="uni-head"><div><AnimHeading text={u.knittedTitle} /><span className="uni-rule" /></div><a href="#all-products">View All Knitted Products <ArrowRight size={16} /></a></div>
          <ProductCards items={u.knittedItems} idPrefix="knitted" />
        </section>

        <section className="uni-section" id="woven">
          <div className="uni-head"><div><AnimHeading text={u.wovenTitle} /><span className="uni-rule" /></div><a href="#all-products">View All Woven Products <ArrowRight size={16} /></a></div>
          <ProductCards items={u.wovenItems} idPrefix="woven" />
        </section>

        {brand && brand.categories.length > 0 && (
          <section className="uni-section" id="all-products">
            <div className="uni-head"><div><AnimHeading text={brand.rangeTitle} /><span className="uni-rule" /></div></div>
            <div className="category-grid">{brand.categories.map((cat, i) => <div className={'category-card ' + (i === 0 ? 'featured' : '')} key={cat.title}><ZoomPhoto className="category-photo" src={cat.image} label={cat.title}/><b>{cat.title}</b>{cat.subtitle && <small>{cat.subtitle}</small>}</div>)}</div>
          </section>
        )}

        <section className="uni-cta">
          <School size={64} strokeWidth={1.3} className="uni-cta-icon" />
          <div className="uni-cta-copy"><AnimHeading text={u.ctaTitle} /><AnimText text={u.ctaText} /></div>
          <Link className="uni-btn green" href="/contact"><Mail size={18} /> Start an Enquiry <ArrowRight size={16} /></Link>
        </section>
      </main>
      <UniformsFooter />
    </>
  );
}
