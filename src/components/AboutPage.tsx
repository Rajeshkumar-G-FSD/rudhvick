'use client';
import { PencilRuler, Layers, Shirt, Factory, GraduationCap, Building2, Tag, Target, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { Header, Footer, useSiteContent } from '@/components/Site';
import { AnimHeading, AnimText, AnimType } from '@/components/anim';

const doIcons: LucideIcon[] = [PencilRuler, Layers, Shirt, Factory];
const serveIcons: LucideIcon[] = [GraduationCap, Building2, Factory, Tag];

function IconRow({ items, icons }: { items: string[]; icons: LucideIcon[] }) {
  return <div className="about-icons">{items.map((t, i) => { const I = icons[i % icons.length]; return <div key={t}><I size={30} strokeWidth={1.6} /><span>{t}</span></div>; })}</div>;
}

export function AboutPage() {
  const c = useSiteContent();
  const a = c.about;
  return (
    <>
      <Header />
      <main className="about-page">
        <div className="breadcrumb"><Link href="/">Home</Link> › <b>About</b></div>
        <section className="about-hero">
          <div className="about-copy">
            <small><AnimType text={a.eyebrow}/></small>
            <AnimHeading as="h1" text={a.title}/>
            {a.paragraphs.map(p => <AnimText key={p} text={p}/>)}
          </div>
          <div className="about-photo" style={{ backgroundImage: `url("${a.heroImage.replace(/"/g, '%22')}")` }} role="img" aria-label="Apparel production and uniforms" />
        </section>
        <section className="about-cards">
          <div className="about-card"><AnimHeading text="What We Do"/><IconRow items={a.whatWeDo} icons={doIcons} /></div>
          <div className="about-card"><AnimHeading text="Who We Serve"/><IconRow items={a.whoWeServe} icons={serveIcons} /></div>
          <div className="about-card"><AnimHeading text={a.approachTitle}/><div className="about-approach"><Target size={34} strokeWidth={1.6} /><AnimText text={a.approach}/></div></div>
        </section>
      </main>
      <Footer />
    </>
  );
}
