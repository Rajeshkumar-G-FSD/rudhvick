'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { MessageCircle, X, Send, ArrowRight } from 'lucide-react';
import { db } from '@/lib/firebase';
import { useSiteContent } from '@/components/Site';
import { brandHref, type SiteContent, type Brand } from '@/lib/content';

/* ---------- Options shown in the dropdowns (also checked by firestore.rules where noted) ---------- */
export const COUNTRIES = [
  { flag: '🇮🇳', name: 'India', code: '+91', digits: 10 },
  { flag: '🇦🇪', name: 'UAE', code: '+971', digits: 9 },
  { flag: '🇸🇦', name: 'Saudi Arabia', code: '+966', digits: 9 },
  { flag: '🇶🇦', name: 'Qatar', code: '+974', digits: 8 },
  { flag: '🇴🇲', name: 'Oman', code: '+968', digits: 8 },
  { flag: '🇰🇼', name: 'Kuwait', code: '+965', digits: 8 },
  { flag: '🇧🇭', name: 'Bahrain', code: '+973', digits: 8 },
  { flag: '🇸🇬', name: 'Singapore', code: '+65', digits: 8 },
  { flag: '🇲🇾', name: 'Malaysia', code: '+60', digits: 10 },
  { flag: '🇱🇰', name: 'Sri Lanka', code: '+94', digits: 9 },
  { flag: '🇺🇸', name: 'USA / Canada', code: '+1', digits: 10 },
  { flag: '🇬🇧', name: 'United Kingdom', code: '+44', digits: 10 },
];
const REASONS = ['New bulk order', 'Price quotation', 'Sample request', 'Custom branding / logo', 'Fabric supply', 'Dealership / partnership', 'Other'];
const QUANTITIES = ['Below 100 pieces', '100 – 500 pieces', '500 – 1,000 pieces', '1,000 – 5,000 pieces', '5,000+ pieces', 'Fabric by metre', 'Not sure yet'];
const PURPOSES = ['School uniforms', 'Corporate / office uniforms', 'Hospital / hotel uniforms', 'Industrial workwear & safety', 'Sports / marathon / events', 'Promotional T-shirts', 'Fabric purchase / resale', 'Other'];
const TIMES = (() => { const t: string[] = []; for (let m = 10 * 60; m <= 18 * 60; m += 30) { const h = Math.floor(m / 60), mm = m % 60; t.push(`${((h + 11) % 12) + 1}:${mm ? '30' : '00'} ${h < 12 ? 'AM' : 'PM'}`); } return t; })();

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
const prettyDate = (s: string) => new Date(`${s}T00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

type Step = 'chat' | 'name' | 'phone' | 'reason' | 'brand' | 'quantity' | 'purpose' | 'date' | 'time' | 'details' | 'review' | 'done';
type Lead = { name: string; country: string; countryCode: string; phone: string; reason: string; brand: string; quantity: string; purpose: string; meetingDate: string; meetingTime: string; company: string; city: string; notes: string };
const emptyLead: Lead = { name: '', country: 'India', countryCode: '+91', phone: '', reason: '', brand: '', quantity: '', purpose: '', meetingDate: '', meetingTime: '', company: '', city: '', notes: '' };
type Msg = { from: 'bot' | 'user'; body: ReactNode };
type Chip = { label: string; run: () => void };

/* ---------- Simple keyword answers from the site's own content ---------- */
function brandCard(b: Brand) {
  return <div><b>{b.name} – {b.tagline}</b><p>{b.description}</p><p><b>Products:</b> {b.categories.slice(1).map(c => c.title).join(', ')}</p><p><b>Ideal for:</b> {b.idealFor.slice(0, 4).join(', ')}</p><Link href={brandHref(b.slug)}>View {b.name} page <ArrowRight size={13} /></Link></div>;
}
function materialsAnswer(c: SiteContent) {
  const w = c.brands.find(b => b.slug === 'weavora');
  const fabrics = c.brands.map(b => b.benefits[0]).filter(Boolean).map(([t, d]) => `${t}: ${d}`);
  return <div><b>Materials & fabrics</b>{w && <p>{w.name} ({w.tagline}): {w.categories.slice(1).map(x => x.title).join(', ')}.</p>}<ul>{fabrics.slice(0, 5).map(f => <li key={f}>{f}</li>)}</ul></div>;
}
function search(q: string, c: SiteContent): ReactNode | null {
  const s = q.toLowerCase();
  const brand = c.brands.find(b => s.includes(b.name.toLowerCase()) || s.includes(b.slug));
  if (brand) return brandCard(brand);
  if (/fabric|material|cotton|polyester|knit|cloth|gsm|blend/.test(s)) return materialsAnswer(c);
  if (/price|cost|rate|quote|quotation/.test(s)) return <p>Prices depend on fabric, quantity and branding. Tap <b>📅 Book a meeting / Get a quote</b> and our team will send you a quotation.</p>;
  if (/contact|phone|call|email|address|location|where/.test(s)) return <p>📞 {c.company.phone}{c.company.phone2 && <><br />📞 {c.company.phone2}</>}<br />✉️ {c.company.email}<br />📍 {c.company.address}</p>;
  if (/minimum|moq|min order/.test(s)) return <p>We handle bulk and institutional orders. Share your quantity in the enquiry and we’ll confirm the minimum for your product.</p>;
  const words = s.split(/\W+/).filter(w => w.length > 3);
  const hits = c.brands.flatMap(b => b.categories.filter(cat => words.some(w => cat.title.toLowerCase().includes(w) || (cat.subtitle || '').toLowerCase().includes(w))).map(cat => ({ b, cat })));
  if (hits.length) return <div><b>Found these products:</b><ul>{hits.slice(0, 6).map(({ b, cat }) => <li key={b.slug + cat.title}>{cat.title} {cat.subtitle} – <Link href={brandHref(b.slug)}>{b.name}</Link></li>)}</ul></div>;
  const ideal = c.brands.filter(b => b.idealFor.some(x => words.some(w => x.toLowerCase().includes(w))));
  if (ideal.length) return <div><b>Brands that suit you:</b><ul>{ideal.map(b => <li key={b.slug}><Link href={brandHref(b.slug)}>{b.name}</Link> – {b.tagline}</li>)}</ul></div>;
  if (/^(hi|hello|hey|vanakkam|namaste)\b/.test(s)) return <p>Hello! 👋 How can I help you today?</p>;
  return null;
}

export function ChatAssistant() {
  const path = usePathname();
  const c = useSiteContent();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [step, setStep] = useState<Step>('chat');
  const [lead, setLead] = useState<Lead>(emptyLead);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [waLink, setWaLink] = useState('');
  const [brandChips, setBrandChips] = useState(false);
  const [pendingBrand, setPendingBrand] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, step, error]);

  const bot = (body: ReactNode) => setMsgs(m => [...m, { from: 'bot', body }]);
  const user = (body: ReactNode) => setMsgs(m => [...m, { from: 'user', body }]);
  const country = COUNTRIES.find(x => x.code === lead.countryCode) || COUNTRIES[0];

  function greet() {
    setMsgs([{ from: 'bot', body: <p>Hi! 👋 I’m the <b>{c.company.name}</b> assistant. Ask me about our brands, products or fabrics — or book a meeting with our team.</p> }]);
    setStep('chat');
  }
  function toggle() { if (!open && msgs.length === 0) greet(); setOpen(!open); }

  const brandOptions = [...c.brands.map(b => `${b.name} – ${b.tagline}`), 'Not sure / multiple brands'];
  function startEnquiry(brandName = '') {
    setLead({ ...emptyLead, brand: brandOptions.find(o => o.startsWith(brandName + ' ')) || '' });
    setError('');
    bot(<p>Great! I’ll take a few details and our team will confirm on WhatsApp. 📋<br /><br /><b>What is your name?</b></p>);
    setStep('name');
  }
  const menuChips: Chip[] = [
    { label: '🏷️ Our brands', run: () => { user('Our brands'); bot(<div><b>Our {c.brands.length} brands</b><ul>{c.brands.map(b => <li key={b.slug}><b>{b.name}</b> – {b.tagline}</li>)}</ul><p>Tap a brand below to know more.</p></div>); setStep('chat'); setBrandChips(true); } },
    { label: '👕 Products', run: () => { user('Products'); bot(<div><b>Product range</b>{c.brands.map(b => <p key={b.slug}><b>{b.name}:</b> {b.categories.slice(1, 5).map(x => x.title).join(', ')}…</p>)}</div>); } },
    { label: '🧵 Materials & fabrics', run: () => { user('Materials & fabrics'); bot(materialsAnswer(c)); } },
    { label: '📅 Book a meeting / Get a quote', run: () => { user('Book a meeting / Get a quote'); startEnquiry(); } },
    { label: '💬 Chat on WhatsApp now', run: () => window.open(`https://wa.me/${c.company.whatsapp}?text=${encodeURIComponent(`Hi ${c.company.name}, I have an enquiry.`)}`, '_blank') },
  ];
  const chips: Chip[] = step !== 'chat' && step !== 'done' ? [] : brandChips
    ? [...c.brands.map(b => ({ label: b.name, run: () => { user(b.name); bot(<div>{brandCard(b)}</div>); setBrandChips(false); bot(<p>Would you like a quote for <b>{b.name}</b>?</p>); setPendingBrand(b.name); } })), { label: '⬅ Menu', run: () => setBrandChips(false) }]
    : pendingBrand
      ? [{ label: `📅 Enquire about ${pendingBrand}`, run: () => { user(`Enquire about ${pendingBrand}`); const b = pendingBrand; setPendingBrand(''); startEnquiry(b); } }, { label: '⬅ Menu', run: () => setPendingBrand('') }]
      : menuChips;

  function ask(next: Step, question: ReactNode) { setError(''); bot(question); setStep(next); }
  function cancel() { user('Cancel'); bot(<p>No problem — enquiry cancelled. Anything else I can help with?</p>); setStep('chat'); setError(''); }

  /* ---------- Step handlers with validation ---------- */
  function submitName() {
    const n = lead.name.trim().replace(/\s+/g, ' ');
    if (!/^[A-Za-z][A-Za-z ]{1,59}$/.test(n)) return setError('Please enter your name using letters only (at least 2).');
    setLead(l => ({ ...l, name: n })); user(n);
    ask('phone', <p>Thanks, {n.split(' ')[0]}! 😊<br /><b>Your WhatsApp / phone number?</b></p>);
  }
  function submitPhone() {
    if (!new RegExp(`^[0-9]{${country.digits}}$`).test(lead.phone)) return setError(`Enter exactly ${country.digits} digits for ${country.name}.`);
    if (country.code === '+91' && !/^[6-9]/.test(lead.phone)) return setError('Indian mobile numbers start with 6, 7, 8 or 9.');
    user(`${country.flag} ${country.code} ${lead.phone}`);
    ask('reason', <p><b>What is the reason for your enquiry?</b></p>);
  }
  function submitSelect(key: 'reason' | 'brand' | 'quantity' | 'purpose', next: Step, question: ReactNode) {
    if (!lead[key]) return setError('Please choose an option.');
    user(lead[key]); ask(next, question);
  }
  function submitDate() {
    if (!lead.meetingDate || lead.meetingDate < addDays(1) || lead.meetingDate > addDays(60)) return setError('Please pick a date from tomorrow onwards.');
    if (new Date(`${lead.meetingDate}T00:00`).getDay() === 0) return setError('We are closed on Sundays — please pick another day.');
    user(`📅 ${prettyDate(lead.meetingDate)}`);
    ask('time', <p><b>Preferred meeting time?</b></p>);
  }
  function submitTime() {
    if (!lead.meetingTime) return setError('Please choose a time.');
    user(`🕒 ${lead.meetingTime}`);
    ask('details', <p>Almost done! <b>Any other important details?</b> (company, city, sizes, colours, logo, deadline…)</p>);
  }
  function submitDetails() {
    if (lead.company.length > 200 || lead.city.length > 200 || lead.notes.length > 2000) return setError('Details are too long.');
    user(lead.company || lead.city || lead.notes ? [lead.company, lead.city, lead.notes].filter(Boolean).join(' · ') : 'No other details');
    setError('');
    bot(<div><b>Please confirm your details:</b>{summary(lead)}</div>);
    setStep('review');
  }

  function summaryText(l: Lead) {
    return [
      `*New enquiry – ${c.company.name} website*`,
      `Name: ${l.name}`, `Phone: ${l.countryCode} ${l.phone}`, `Reason: ${l.reason}`, `Brand / product: ${l.brand}`,
      `Quantity: ${l.quantity}`, `Purpose: ${l.purpose}`, `Meeting: ${prettyDate(l.meetingDate)} at ${l.meetingTime}`,
      l.company && `Company: ${l.company}`, l.city && `City: ${l.city}`, l.notes && `Notes: ${l.notes}`,
    ].filter(Boolean).join('\n');
  }

  async function submitLead() {
    setBusy(true); setError('');
    // Open the tab now (inside the click) so pop-up blockers allow it; point it at WhatsApp after saving.
    const tab = window.open('', '_blank');
    try {
      const l = Object.fromEntries(Object.entries(lead).map(([k, v]) => [k, v.trim()])) as Lead;
      await addDoc(collection(db, 'whatsappLeads'), { ...l, status: 'New', createdAt: serverTimestamp() });
      const link = `https://wa.me/${c.company.whatsapp}?text=${encodeURIComponent(summaryText(l))}`;
      setWaLink(link);
      if (tab) tab.location.href = link;
      user('✅ Submit');
      bot(<p>🎉 Thank you, {l.name.split(' ')[0]}! Your enquiry is saved and your meeting request is for <b>{prettyDate(l.meetingDate)} at {l.meetingTime}</b>.<br /><br />WhatsApp has opened with your details — <b>tap Send</b> there so our team gets them instantly.</p>);
      setStep('done');
    } catch (err: any) {
      tab?.close();
      console.error('Assistant enquiry not saved:', err);
      setError(err?.code === 'permission-denied'
        ? 'Submission blocked by the server (Firestore rules for “whatsappLeads” are not published). Please tap “Chat on WhatsApp now” meanwhile.'
        : 'Could not submit right now. Please check your internet and try again, or tap “Chat on WhatsApp now”.');
    } finally { setBusy(false); }
  }

  if (path?.startsWith('/admin')) return null;

  const set = (k: keyof Lead) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { setError(''); setLead(l => ({ ...l, [k]: e.target.value })); };
  const select = (k: 'reason' | 'brand' | 'quantity' | 'purpose', opts: string[], next: Step, q: ReactNode, placeholder: string) => (
    <form className="chat-form" onSubmit={e => { e.preventDefault(); submitSelect(k, next, q); }}>
      <select value={lead[k]} onChange={set(k)} autoFocus><option value="">{placeholder}</option>{opts.map(o => <option key={o}>{o}</option>)}</select>
      <button className="chat-send" aria-label="Next"><Send size={18} /></button>
    </form>
  );

  let composer: ReactNode = null;
  if (step === 'chat' || step === 'done') composer = (
    <form className="chat-form" onSubmit={e => { e.preventDefault(); const q = text.trim(); if (!q) return; user(q); setText(''); const a = search(q, c); bot(a || <p>I’m not sure about that yet. Tap <b>📅 Book a meeting / Get a quote</b> or <b>💬 Chat on WhatsApp now</b> to talk to our team.</p>); if (step === 'done') setStep('chat'); }}>
      <input placeholder="Ask about brands, products, fabrics…" value={text} onChange={e => setText(e.target.value)} maxLength={300} />
      <button className="chat-send" aria-label="Send"><Send size={18} /></button>
    </form>
  );
  if (step === 'name') composer = (
    <form className="chat-form" onSubmit={e => { e.preventDefault(); submitName(); }}>
      <input autoFocus placeholder="Full name (letters only)" value={lead.name} maxLength={60} autoComplete="name"
        onChange={e => { setError(''); setLead(l => ({ ...l, name: e.target.value.replace(/[^A-Za-z ]/g, '') })); }} />
      <button className="chat-send" aria-label="Next"><Send size={18} /></button>
    </form>
  );
  if (step === 'phone') composer = (
    <form className="chat-form" onSubmit={e => { e.preventDefault(); submitPhone(); }}>
      <select className="chat-cc" value={lead.countryCode} aria-label="Country code" onChange={e => { const k = COUNTRIES.find(x => x.code === e.target.value)!; setError(''); setLead(l => ({ ...l, countryCode: k.code, country: k.name, phone: l.phone.slice(0, k.digits) })); }}>
        {COUNTRIES.map(x => <option key={x.code} value={x.code}>{x.flag} {x.code}</option>)}
      </select>
      <input autoFocus inputMode="numeric" autoComplete="tel-national" placeholder={`${country.digits}-digit number`} value={lead.phone} maxLength={country.digits}
        onChange={e => { setError(''); setLead(l => ({ ...l, phone: e.target.value.replace(/\D/g, '').slice(0, country.digits) })); }} />
      <button className="chat-send" aria-label="Next"><Send size={18} /></button>
    </form>
  );
  if (step === 'reason') composer = select('reason', REASONS, 'brand', <p><b>Which brand or product are you interested in?</b></p>, 'Select reason');
  if (step === 'brand') composer = select('brand', brandOptions, 'quantity', <p><b>Approximate quantity needed?</b></p>, 'Select brand / product');
  if (step === 'quantity') composer = select('quantity', QUANTITIES, 'purpose', <p><b>What is the purpose?</b></p>, 'Select quantity');
  if (step === 'purpose') composer = select('purpose', PURPOSES, 'date', <p><b>Pick a meeting date</b> (from tomorrow). Our team will call / WhatsApp you then.</p>, 'Select purpose');
  if (step === 'date') composer = (
    <form className="chat-form" onSubmit={e => { e.preventDefault(); submitDate(); }}>
      <input type="date" autoFocus min={addDays(1)} max={addDays(60)} value={lead.meetingDate} onChange={set('meetingDate')} />
      <button className="chat-send" aria-label="Next"><Send size={18} /></button>
    </form>
  );
  if (step === 'time') composer = (
    <form className="chat-form" onSubmit={e => { e.preventDefault(); submitTime(); }}>
      <select autoFocus value={lead.meetingTime} onChange={set('meetingTime')}><option value="">Select time</option>{TIMES.map(t => <option key={t}>{t}</option>)}</select>
      <button className="chat-send" aria-label="Next"><Send size={18} /></button>
    </form>
  );
  if (step === 'details') composer = (
    <form className="chat-form chat-form-col" onSubmit={e => { e.preventDefault(); submitDetails(); }}>
      <input placeholder="Company / institution (optional)" value={lead.company} maxLength={200} onChange={set('company')} />
      <input placeholder="City (optional)" value={lead.city} maxLength={200} onChange={set('city')} />
      <textarea placeholder="Sizes, colours, logo, deadline… (optional)" rows={2} value={lead.notes} maxLength={2000} onChange={set('notes')} />
      <button className="chat-btn">Review details <ArrowRight size={16} /></button>
    </form>
  );
  if (step === 'review') composer = (
    <div className="chat-form">
      <button className="chat-btn ghost" disabled={busy} onClick={() => { user('Edit'); ask('name', <p>Okay, let’s go again. <b>What is your name?</b></p>); }}>Edit</button>
      <button className="chat-btn" disabled={busy} onClick={submitLead}>{busy ? 'Sending…' : 'Submit & open WhatsApp'}</button>
    </div>
  );

  const inFlow = !['chat', 'done', 'review'].includes(step);
  return (
    <>
      {open && (
        <div className="chat-panel" role="dialog" aria-label="Chat assistant">
          <div className="chat-head">
            <span className="chat-avatar">{c.company.logoText?.[0] || 'R'}</span>
            <div><b>{c.company.name}</b><small>Assistant · replies on WhatsApp</small></div>
            <button onClick={() => setOpen(false)} aria-label="Close chat"><X size={20} /></button>
          </div>
          <div className="chat-body">
            {msgs.map((m, i) => <div key={i} className={`chat-msg ${m.from}`}>{m.body}</div>)}
            {step === 'done' && waLink && <a className="chat-btn wa" href={waLink} target="_blank" rel="noreferrer">Open WhatsApp again</a>}
            {chips.length > 0 && <div className="chat-chips">{chips.map(ch => <button key={ch.label} onClick={ch.run}>{ch.label}</button>)}</div>}
            <div ref={endRef} />
          </div>
          {error && <div className="chat-error">{error}</div>}
          {inFlow && <button className="chat-cancel" onClick={cancel}>Cancel enquiry</button>}
          <div className="chat-composer">{composer}</div>
        </div>
      )}
      <button className="chat-fab" onClick={toggle} aria-label={open ? 'Close chat' : 'Chat with us'}>{open ? <X size={26} /> : <MessageCircle size={28} />}</button>
    </>
  );
}

function summary(l: Lead) {
  const country = COUNTRIES.find(x => x.code === l.countryCode);
  const rows: [string, string][] = [
    ['Name', l.name], ['Phone', `${country?.flag || ''} ${l.countryCode} ${l.phone}`], ['Reason', l.reason], ['Brand', l.brand],
    ['Quantity', l.quantity], ['Purpose', l.purpose], ['Meeting', `${prettyDate(l.meetingDate)}, ${l.meetingTime}`],
    ['Company', l.company], ['City', l.city], ['Notes', l.notes],
  ];
  return <table className="chat-summary"><tbody>{rows.filter(r => r[1]).map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>;
}
