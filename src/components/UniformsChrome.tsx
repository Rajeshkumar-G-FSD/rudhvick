'use client';
// RIDHVICK UNIFORMS header and footer for the /uniforms page, copied from the brand site
// (rudhivickmanufeactring.vercel.app): own logo, Knitted / Woven range menus, Enquire Now, and its footer.
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Mail, Menu, Phone, MapPin, UserCog, X } from 'lucide-react';
import { useSiteContent } from '@/components/Site';

function Logo({ footer = false }: { footer?: boolean }) {
  return (
    <a className={'uh-brand' + (footer ? ' uh-brand-footer' : '')} href="#top" aria-label="Ridhvick Uniforms – top of page">
      <span className="uh-mark">R</span>
      <span className="uh-words"><strong>RIDHVICK</strong><b>UNIFORMS</b></span>
    </a>
  );
}

/** A range link ("Knitted Range ⌄") that opens a small list of its products on hover, tap or keyboard. */
function RangeMenu({ label, section, items, onNavigate }: { label: string; section: string; items: { title: string }[]; onNavigate: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  const go = () => { setOpen(false); onNavigate(); };
  return (
    <div ref={ref} className={'uh-drop' + (open ? ' open' : '')}
      onPointerEnter={e => { if (e.pointerType === 'mouse') setOpen(true); }}
      onPointerLeave={e => { if (e.pointerType === 'mouse') setOpen(false); }}
      onKeyDown={e => { if (e.key === 'Escape') setOpen(false); if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); } }}>
      <button type="button" className="uh-drop-btn" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(o => !o)}>
        {label} <ChevronDown size={15} className="uh-chevron" />
      </button>
      <div className="uh-drop-menu">
        <a href={`#${section}`} onClick={go}><b>All {label}</b></a>
        {items.map((it, i) => <a key={it.title} href={`#${section}-${i}`} onClick={go}>{it.title}</a>)}
      </div>
    </div>
  );
}

export function UniformsHeader() {
  const c = useSiteContent();
  const u = c.uniforms;
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="uh-header" id="top">
      <div className="uh-inner">
        <Logo />
        <button className="uh-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
        <nav className={'uh-nav' + (open ? ' open' : '')} aria-label="Ridhvick Uniforms">
          <a className="active" href="#top" onClick={close}>Home</a>
          <RangeMenu label="Knitted Range" section="knitted" items={u.knittedItems} onNavigate={close} />
          <RangeMenu label="Woven Range" section="woven" items={u.wovenItems} onNavigate={close} />
          <Link href="/manufacturing" onClick={close}>Manufacturing</Link>
          <Link href="/catalogue" onClick={close}>Catalogue</Link>
          <a href="#contact" onClick={close}>Contact</a>
        </nav>
        <div className="uh-actions">
          <a className="uh-cta" href={`mailto:${c.company.email}?subject=${encodeURIComponent('Ridhvick Uniforms enquiry')}`}><Mail size={17} /> <span>Enquire Now</span></a>
          <Link className="uh-admin" href="/admin" aria-label="Admin"><UserCog size={19} /></Link>
        </div>
      </div>
    </header>
  );
}

export function UniformsFooter() {
  const c = useSiteContent();
  const phones = [c.company.phone, c.company.phone2].filter(Boolean);
  return (
    <footer className="uh-footer" id="contact">
      <div className="uh-footer-inner">
        <Logo footer />
        <div className="uh-col">
          <h3>Quick Links</h3>
          <a href="#top">Home</a>
          <a href="#knitted">Knitted Range</a>
          <a href="#woven">Woven Range</a>
          <Link href="/catalogue">Product Catalogue</Link>
          <Link href="/manufacturing">Manufacturing</Link>
        </div>
        <div className="uh-col">
          <h3>Capabilities</h3>
          <a href="#capabilities">Fabrics &amp; Materials</a>
          <Link href="/manufacturing">Manufacturing</Link>
          <a href="#capabilities">Quality &amp; Compliance</a>
        </div>
        <div className="uh-col uh-contact">
          <h3>Contact Us</h3>
          {phones.map(n => <a key={n} href={`tel:${n.replace(/[^\d+]/g, '')}`}><Phone size={14} /> {n}</a>)}
          <a href={`mailto:${c.company.email}`}><Mail size={14} /> {c.company.email}</a>
          <span><MapPin size={14} /> {c.company.address}</span>
        </div>
      </div>
      <div className="uh-footer-base">
        <span>A brand of <Link href="/">{c.company.name}</Link></span>
        <span>© {new Date().getFullYear()} Ridhvick Apparels. All rights reserved.</span>
      </div>
    </footer>
  );
}
