'use client';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { setDoc, serverTimestamp, collection, query, orderBy, onSnapshot, updateDoc, deleteDoc, doc, type Timestamp } from 'firebase/firestore';
import { auth, db, contentRef, loadContent, toImageUrl, usernameToEmail, checkImage } from '@/lib/firebase';
import { BrandProductsEditor } from '@/components/BrandProductsEditor';
import { ProductCatalogueAdmin } from '@/components/ProductCatalogueAdmin';
import { CATALOGUE_BRANDS } from '@/lib/catalogue';
import { defaultContent, type SiteContent } from '@/lib/content';
import { Header, Footer } from '@/components/Site';
import { LeadsInbox } from '@/components/LeadsInbox';
import { Save, LogOut, RefreshCw, ExternalLink, Undo2, Trash2, Mail, Phone } from 'lucide-react';

/** Front-page image boxes: the image plus the text shown with it on the website. */
type Field = { label: string; multiline?: boolean; get: (c: SiteContent) => string; set: (c: SiteContent, v: string) => SiteContent };
type Slot = { key: string; label: string; image: Field; fields: Field[] };
const home = (k: keyof SiteContent['home'], label: string, multiline = false): Field => ({
  label, multiline,
  get: c => String(c.home[k] ?? ''),
  set: (c, v) => ({ ...c, home: { ...c.home, [k]: v } }),
});
const brand = (slug: string, k: 'heroImage' | 'name' | 'tagline' | 'description', label: string, multiline = false): Field => ({
  label, multiline,
  get: c => c.brands.find(x => x.slug === slug)?.[k] || '',
  set: (c, v) => ({ ...c, brands: c.brands.map(x => (x.slug === slug ? { ...x, [k]: v } : x)) }),
});
const about = (k: 'heroImage' | 'title' | 'approach', label: string, multiline = false): Field => ({
  label, multiline,
  get: c => String(c.about?.[k] ?? ''),
  set: (c, v) => ({ ...c, about: { ...c.about, [k]: v } }),
});
/** The About intro is a list of paragraphs; edit it as one text box with a blank line between paragraphs. */
const aboutIntro: Field = {
  label: 'Intro (blank line between paragraphs)', multiline: true,
  get: c => (c.about?.paragraphs || []).join('\n\n'),
  set: (c, v) => ({ ...c, about: { ...c.about, paragraphs: v.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean) } }),
};
const mfgPage = (k: 'heroTitle' | 'heroAccent' | 'heroText', label: string, multiline = false): Field => ({
  label, multiline,
  get: c => String(c.manufacturing[k] ?? ''),
  set: (c, v) => ({ ...c, manufacturing: { ...c.manufacturing, [k]: v } }),
});
const mfgImage: Field = {
  label: 'Image',
  get: c => c.manufacturing.heroImage,
  set: (c, v) => ({ ...c, manufacturing: { ...c.manufacturing, heroImage: v } }),
};
/** Photo for a brand's card in "Our Products" on the Catalogue page; falls back to the brand's main picture. */
const catalogueImage = (slug: string): Field => ({
  label: 'Image',
  get: c => { const b = c.brands.find(x => x.slug === slug); return b?.catalogueImage || b?.heroImage || ''; },
  set: (c, v) => ({ ...c, brands: c.brands.map(x => (x.slug === slug ? { ...x, catalogueImage: v } : x)) }),
});
const slots: Slot[] = [
  { key: 'home-hero', label: 'Home – main banner', image: home('heroImage', 'Image'), fields: [home('title', 'Heading', true), home('subline', 'Sub-line')] },
  { key: 'home-factory', label: 'Home – "Our Strength" section', image: home('factoryImage', 'Image'), fields: [home('strengthTitle', 'Heading'), home('strengthText', 'Description', true)] },
  { key: 'about', label: 'About page', image: about('heroImage', 'Image'), fields: [about('title', 'Heading', true), aboutIntro, about('approach', 'Our Approach text', true)] },
  { key: 'manufacturing', label: 'Manufacturing page', image: mfgImage, fields: [mfgPage('heroTitle', 'Heading'), mfgPage('heroAccent', 'Heading – green line'), mfgPage('heroText', 'Intro', true)] },
  ...defaultContent.brands.map<Slot>(b => ({
    key: `brand-${b.slug}`,
    label: `Brand card – ${b.name}`,
    image: brand(b.slug, 'heroImage', 'Image'),
    fields: [brand(b.slug, 'name', 'Brand name'), brand(b.slug, 'tagline', 'Title (shown on card)'), brand(b.slug, 'description', 'Description (brand page)', true)],
  })),
  ...CATALOGUE_BRANDS.map<Slot>(m => ({
    key: `catalogue-${m.slug}`,
    label: `Catalogue "Our Products" – ${defaultContent.brands.find(b => b.slug === m.slug)?.name || m.slug.toUpperCase()}`,
    image: catalogueImage(m.slug),
    fields: [],
  })),
];

function friendlyError(e: any): string {
  const code: string = e?.code || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found') || code.includes('invalid-email')) return 'Wrong username or password.';
  if (code.includes('too-many-requests')) return 'Too many attempts. Wait a few minutes and try again.';
  if (code.includes('permission-denied')) return 'Permission denied by Firestore. Check that (1) the latest firestore.rules are PUBLISHED in Firebase Console → Firestore → Rules, and (2) the "admins" collection has a document whose ID is your UID.';
  if (code.includes('operation-not-allowed')) return 'Email/Password sign-in is not enabled in Firebase Authentication.';
  return e?.message || 'Something went wrong.';
}

function ImageSlot({ slot, content, onSave }: { slot: Slot; content: SiteContent; onSave: (next: SiteContent) => Promise<void> }) {
  const current = slot.image.get(content);
  const [link, setLink] = useState('');
  const [texts, setTexts] = useState(() => slot.fields.map(f => f.get(content)));
  const [status, setStatus] = useState<{ kind: '' | 'ok' | 'err'; text: string }>({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);
  // Refresh the text boxes only when this box's saved text changes (so other boxes' saves don't wipe edits).
  const savedKey = JSON.stringify(slot.fields.map(f => f.get(content)));
  useEffect(() => { setTexts(JSON.parse(savedKey)); }, [savedKey]);
  const preview = toImageUrl(link) || current;
  const original = slot.image.get(defaultContent);
  const textChanged = slot.fields.some((f, i) => f.get(content) !== texts[i]);

  async function save(imageUrl?: string) {
    setBusy(true);
    setStatus({ kind: '', text: imageUrl ? 'Checking image…' : 'Saving…' });
    try {
      let next = content;
      if (imageUrl) {
        if (!/^(https?:\/\/|\/)/.test(imageUrl)) throw new Error('Paste a full link starting with https://');
        await checkImage(imageUrl);
        next = slot.image.set(next, imageUrl);
      }
      slot.fields.forEach((f, i) => { next = f.set(next, texts[i].trim()); });
      setStatus({ kind: '', text: 'Saving…' });
      await onSave(next);
      setLink('');
      setStatus({ kind: 'ok', text: 'Saved – live on the website.' });
    } catch (e: any) {
      setStatus({ kind: 'err', text: friendlyError(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="image-slot">
      <div className="image-slot-preview" style={{ backgroundImage: `url("${preview.replace(/"/g, "%22")}")` }} />
      <div className="image-slot-body">
        <b>{slot.label}</b>
        <label>New image<input placeholder="Paste image URL or Google Drive link" value={link} onChange={e => { setLink(e.target.value); setStatus({ kind: '', text: '' }); }} /></label>
        {slot.fields.map((f, i) => (
          <label key={f.label}>{f.label}
            {f.multiline
              ? <textarea rows={3} value={texts[i]} onChange={e => setTexts(t => t.map((x, j) => (j === i ? e.target.value : x)))} />
              : <input value={texts[i]} onChange={e => setTexts(t => t.map((x, j) => (j === i ? e.target.value : x)))} />}
          </label>
        ))}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn navy" disabled={busy || (!link.trim() && !textChanged)} onClick={() => save(link.trim() ? toImageUrl(link) : undefined)}><Save size={16} /> Save</button>
          {current !== original && <button className="btn outline-dark" disabled={busy} onClick={() => save(original)}><Undo2 size={16} /> Restore original image</button>}
        </div>
        <span className={`slot-status ${status.kind}`}>{status.text}</span>
      </div>
    </div>
  );
}

/** Enquiries submitted from the website's contact form, newest first, updating live. */
const STATUSES = ['New', 'Contacted', 'Quoted', 'Closed'] as const;
type Enquiry = { id: string; company: string; name: string; email: string; phone: string; brand?: string; product?: string; quantity?: string; location?: string; message?: string; status: string; createdAt?: Timestamp };

function EnquiriesInbox() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [filter, setFilter] = useState<string>('All');
  const [error, setError] = useState('');
  useEffect(() => onSnapshot(
    query(collection(db, 'enquiries'), orderBy('createdAt', 'desc')),
    snap => { setItems(snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Enquiry, 'id'>) }))); setError(''); },
    e => setError(friendlyError(e)),
  ), []);

  const shown = filter === 'All' ? items : items.filter(x => x.status === filter);
  const count = (s: string) => (s === 'All' ? items.length : items.filter(x => x.status === s).length);
  const setStatus = (id: string, status: string) => updateDoc(doc(db, 'enquiries', id), { status }).catch(e => alert(friendlyError(e)));
  const remove = (e: Enquiry) => { if (confirm(`Delete the enquiry from ${e.name} (${e.company})? This cannot be undone.`)) deleteDoc(doc(db, 'enquiries', e.id)).catch(err => alert(friendlyError(err))); };

  return (
    <section className="admin-card">
      <h2>Contact form enquiries {count('New') > 0 && <small style={{ color: 'var(--blue)' }}>({count('New')} new)</small>}</h2>
      <p>Submitted from the website’s Contact page. New enquiries appear here automatically.</p>
      <div className="enquiry-filter">
        {['All', ...STATUSES].map(s => <button key={s} className={filter === s ? 'active' : ''} onClick={() => setFilter(s)}>{s} ({count(s)})</button>)}
      </div>
      {error && <p className="admin-error">{error}</p>}
      <div className="enquiry-list">
        {shown.length === 0 && <p>No enquiries{filter !== 'All' ? ` with status “${filter}”` : ''} yet.</p>}
        {shown.map(e => (
          <div key={e.id} className={`enquiry-item ${e.status === 'New' ? 'is-new' : ''}`}>
            <div className="enquiry-head">
              <b>{e.company} — {e.name}</b>
              <small>{e.createdAt ? e.createdAt.toDate().toLocaleString() : 'just now'}</small>
            </div>
            <div className="enquiry-meta">
              <div><span>Email: </span><a href={`mailto:${e.email}`}>{e.email}</a></div>
              <div><span>Phone: </span><a href={`tel:${e.phone}`}>{e.phone}</a></div>
              {e.brand && <div><span>Brand: </span>{e.brand}</div>}
              {e.product && <div><span>Product: </span>{e.product}</div>}
              {e.quantity && <div><span>Quantity: </span>{e.quantity}</div>}
              {e.location && <div><span>Location: </span>{e.location}</div>}
            </div>
            {e.message && <p className="enquiry-msg">{e.message}</p>}
            <div className="enquiry-actions">
              <select value={e.status} onChange={ev => setStatus(e.id, ev.target.value)} aria-label="Status">
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
              <a className="btn outline-dark" href={`mailto:${e.email}?subject=${encodeURIComponent('Re: Your enquiry to Ridhvick Apparels')}`}><Mail size={15} /> Reply</a>
              <a className="btn outline-dark" href={`tel:${e.phone}`}><Phone size={15} /> Call</a>
              <button className="btn outline-dark" onClick={() => remove(e)}><Trash2 size={15} /> Delete</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [content, setContent] = useState<SiteContent>(defaultContent);
  const [json, setJson] = useState(JSON.stringify(defaultContent, null, 2));
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => onAuthStateChanged(auth, u => { setUser(u); setReady(true); }), []);
  useEffect(() => {
    if (!user) return;
    loadContent().then(c => { setContent(c); setJson(JSON.stringify(c, null, 2)); }).catch(e => setMessage(friendlyError(e)));
  }, [user]);

  async function publish(next: SiteContent) {
    await setDoc(contentRef(), { json: JSON.stringify(next), updatedAt: serverTimestamp(), updatedBy: auth.currentUser?.email || '' });
    setContent(next);
    setJson(JSON.stringify(next, null, 2));
  }

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    try { await signInWithEmailAndPassword(auth, usernameToEmail(username), password); setPassword(''); }
    catch (err) { setMessage(friendlyError(err)); }
    finally { setBusy(false); }
  }

  async function saveJson() {
    setBusy(true);
    try { await publish(JSON.parse(json) as SiteContent); setMessage('Website content saved successfully.'); }
    catch (e: any) { setMessage(e instanceof SyntaxError ? 'Could not save: the JSON is not valid.' : friendlyError(e)); }
    finally { setBusy(false); }
  }

  if (!ready) return <><Header /><main className="admin-wrap"><p>Loading…</p></main><Footer /></>;

  if (!user) return (
    <><Header /><main className="admin-wrap"><section className="admin-login">
      <h1>Website Admin</h1>
      <p>Sign in with your admin username and password.</p>
      <form onSubmit={login}>
        <label>Username<input autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} required /></label>
        <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
        <button className="btn navy" disabled={busy}>{busy ? 'Signing in…' : 'Sign In'}</button>
      </form>
      {message && <p className="admin-error">{message}</p>}
    </section></main><Footer /></>
  );

  return (
    <><Header /><main className="admin-wrap">
      <div className="admin-top">
        <div><small>RIDHVICK APPARELS</small><h1>Website Content Manager</h1><p>Signed in as {user.email} (UID: <code>{user.uid}</code>). Changes go live on the website as soon as you save.</p></div>
        <button className="btn outline-dark" onClick={() => signOut(auth)}><LogOut size={17} /> Sign out</button>
      </div>

      <LeadsInbox onError={friendlyError} />

      <EnquiriesInbox />

      <BrandProductsEditor content={content} onSave={publish} onError={friendlyError} />
      <ProductCatalogueAdmin content={content} onError={friendlyError} />

      <section className="admin-card">
        <h2>Front page images</h2>
        <p>Paste an image link or a Google Drive share link, edit the name and description, then click <b>Save</b>. Google Drive files must be shared as <b>“Anyone with the link”</b>.</p>
        <div className="image-slots">
          {slots.map(s => <ImageSlot key={s.key} slot={s} content={content} onSave={publish} />)}
        </div>
      </section>

      <section className="admin-card">
        <div className="editor-heading">
          <div><h2>Advanced: edit all website content</h2><p>Text, navigation, brand categories, feature lists and every image path.</p></div>
          <button className="btn outline-dark" onClick={() => setJson(JSON.stringify(defaultContent, null, 2))}><RefreshCw size={16} /> Reset draft</button>
        </div>
        <textarea className="json-editor" spellCheck={false} value={json} onChange={e => setJson(e.target.value)} />
        <div className="save-row"><span>{message}</span><button className="btn navy" disabled={busy} onClick={saveJson}><Save size={17} /> {busy ? 'Working…' : 'Save & Publish'}</button></div>
      </section>

      <section className="admin-card">
        <h2>Quick links</h2>
        <p><a href="/" target="_blank">Open live website <ExternalLink size={14} /></a>　<a href="/brands" target="_blank">View brand pages <ExternalLink size={14} /></a></p>
      </section>
    </main><Footer /></>
  );
}
