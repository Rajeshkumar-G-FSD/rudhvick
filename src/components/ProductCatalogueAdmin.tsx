'use client';
// Admin: add, edit, publish/unpublish and delete catalogue products (Firestore "products").
import { useEffect, useMemo, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, onSnapshot, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Eye, EyeOff, Pencil, Plus, Save, Trash2, X, ExternalLink } from 'lucide-react';
import { db, checkImage, toImageUrl } from '@/lib/firebase';
import { CATALOGUE_BRANDS, brandCode, uniq, type Product } from '@/lib/catalogue';
import type { SiteContent } from '@/lib/content';

type Form = { id: string | null; name: string; brand: string; mainCategory: string; subcategory: string; category: string; description: string; image: string; published: boolean; sortOrder: string; fabric: string; gsm: string; sizes: string; colours: string };
const empty: Form = { id: null, name: '', brand: 'AVRO', mainCategory: 'School Uniforms', subcategory: 'Knitted', category: '', description: '', image: '', published: true, sortOrder: '0', fabric: '', gsm: '', sizes: '', colours: '' };
const bg = (url: string) => ({ backgroundImage: `url("${url.replace(/"/g, '%22')}")` });

export function ProductCatalogueAdmin({ content, onError }: { content: SiteContent; onError: (e: unknown) => string }) {
  const [items, setItems] = useState<Product[]>([]);
  const [form, setForm] = useState<Form>(empty);
  const [filter, setFilter] = useState('ALL');
  const [status, setStatus] = useState<{ kind: '' | 'ok' | 'err'; text: string }>({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);
  useEffect(() => onSnapshot(collection(db, 'products'),
    s => setItems(s.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }))),
    e => setStatus({ kind: 'err', text: onError(e) })), [onError]);

  const brands = CATALOGUE_BRANDS.map(m => ({ ...m, code: brandCode(m.slug), name: content.brands.find(b => b.slug === m.slug)?.name || m.slug.toUpperCase() }));
  const brandName = (code: string) => brands.find(b => b.code === code)?.name || code;
  const meta = brands.find(b => b.code === form.brand);
  // Suggestions: the brand's default categories plus anything already used.
  const sameBrand = items.filter(p => p.brand === form.brand);
  const suggest = {
    main: uniq([...(meta?.categories.map(c => c.name) || []), ...sameBrand.map(p => p.mainCategory)]),
    sub: uniq([...(meta?.categories.find(c => c.name === form.mainCategory)?.subs || []), ...sameBrand.filter(p => p.mainCategory === form.mainCategory).map(p => p.subcategory)]),
    type: uniq(sameBrand.filter(p => p.mainCategory === form.mainCategory && p.subcategory === form.subcategory).map(p => p.category)),
  };
  const shown = useMemo(() => {
    const list = filter === 'ALL' ? items : filter === 'DRAFT' ? items.filter(p => !p.published) : items.filter(p => p.brand === filter);
    return [...list].sort((a, b) => a.brand.localeCompare(b.brand) || (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name));
  }, [items, filter]);
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value }));

  function edit(p: Product) {
    setForm({ id: p.id, name: p.name, brand: p.brand, mainCategory: p.mainCategory || '', subcategory: p.subcategory || '', category: p.category, description: p.description || '', image: p.imageUrl, published: p.published, sortOrder: String(p.sortOrder ?? 0), fabric: p.fabric || '', gsm: p.gsm || '', sizes: p.sizes || '', colours: p.colours || '' });
    setStatus({ kind: '', text: `Editing “${p.name}”.` });
    document.getElementById('product-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const url = toImageUrl(form.image);
    const need = { 'Product name': form.name, 'Main category': form.mainCategory, Subcategory: form.subcategory, 'Product type': form.category, Image: url };
    const missing = Object.entries(need).filter(([, v]) => !v.trim()).map(([k]) => k);
    if (missing.length) return setStatus({ kind: 'err', text: `Please fill in: ${missing.join(', ')}.` });
    if (!/^https:\/\/.+/.test(url)) return setStatus({ kind: 'err', text: 'The image must be an https:// link or a Google Drive link.' });
    setBusy(true); setStatus({ kind: '', text: 'Checking image…' });
    try {
      await checkImage(url);
      const record = {
        name: form.name.trim().slice(0, 200), brand: form.brand, mainCategory: form.mainCategory.trim(), subcategory: form.subcategory.trim(),
        category: form.category.trim().slice(0, 200), description: form.description.trim().slice(0, 2000), imageUrl: url,
        published: form.published, sortOrder: Number(form.sortOrder) || 0,
        fabric: form.fabric.trim(), gsm: form.gsm.trim(), sizes: form.sizes.trim(), colours: form.colours.trim(),
      };
      if (form.id) await updateDoc(doc(db, 'products', form.id), record);
      else await addDoc(collection(db, 'products'), { ...record, createdAt: serverTimestamp() });
      setStatus({ kind: 'ok', text: `${form.id ? 'Updated' : 'Added'} “${record.name}”${record.published ? ' — live in the catalogue.' : ' as a draft (not shown on the website).'}` });
      setForm(f => ({ ...empty, brand: f.brand, mainCategory: f.mainCategory, subcategory: f.subcategory, category: f.category }));
    } catch (err) { setStatus({ kind: 'err', text: onError(err) }); }
    finally { setBusy(false); }
  }

  const toggle = (p: Product) => updateDoc(doc(db, 'products', p.id), { published: !p.published }).catch(e => setStatus({ kind: 'err', text: onError(e) }));
  const remove = (p: Product) => { if (confirm(`Delete “${p.name}”? This cannot be undone.`)) deleteDoc(doc(db, 'products', p.id)).then(() => form.id === p.id && setForm(empty)).catch(e => setStatus({ kind: 'err', text: onError(e) })); };

  return (
    <section className="admin-card">
      <h2>Product catalogue</h2>
      <p>Products shown on the <a href="/catalogue" target="_blank" rel="noreferrer">Product Catalogue <ExternalLink size={13} /></a> page: Brand → Main category → Subcategory → Product type. Use the same spelling for categories so products group together. A brand with no published products shows the built-in sample products (RIDHVICK UNIFORMS only).</p>

      <form id="product-form" className="pc-form" onSubmit={save}>
        <div className="pc-preview" style={form.image ? bg(toImageUrl(form.image)) : undefined}>{!form.image && <span>Image preview</span>}</div>
        <div className="pc-fields">
          <label>Product name *<input value={form.name} onChange={set('name')} maxLength={200} placeholder="e.g. Classic School Polo" /></label>
          <label>Brand *<select value={form.brand} onChange={e => { const m = brands.find(b => b.code === e.target.value); setForm(f => ({ ...f, brand: e.target.value, mainCategory: m?.categories[0]?.name || '', subcategory: m?.categories[0]?.subs[0] || '' })); }}>{brands.map(b => <option key={b.code} value={b.code}>{b.name}</option>)}</select></label>
          <label>Main category *<input list="pc-main" value={form.mainCategory} onChange={set('mainCategory')} maxLength={100} /></label>
          <label>Subcategory *<input list="pc-sub" value={form.subcategory} onChange={set('subcategory')} maxLength={100} /></label>
          <label>Product type *<input list="pc-type" value={form.category} onChange={set('category')} maxLength={200} placeholder="e.g. Polo T-shirts" /></label>
          <label>Image URL or Google Drive link *<input value={form.image} onChange={set('image')} placeholder="https://…" /></label>
          <label className="pc-wide">Description<textarea rows={2} value={form.description} onChange={set('description')} maxLength={2000} /></label>
          <label>Fabric<input value={form.fabric} onChange={set('fabric')} placeholder="e.g. Cotton Blend" /></label>
          <label>GSM<input value={form.gsm} onChange={set('gsm')} inputMode="numeric" placeholder="e.g. 180" /></label>
          <label>Sizes<input value={form.sizes} onChange={set('sizes')} placeholder="e.g. S, M, L, XL" /></label>
          <label>Colours<input value={form.colours} onChange={set('colours')} placeholder="e.g. Navy, White" /></label>
          <label>Sort order<input type="number" value={form.sortOrder} onChange={set('sortOrder')} /></label>
          <label className="pc-check"><input type="checkbox" checked={form.published} onChange={set('published')} /> Publish on website</label>
          <datalist id="pc-main">{suggest.main.map(v => <option key={v} value={v} />)}</datalist>
          <datalist id="pc-sub">{suggest.sub.map(v => <option key={v} value={v} />)}</datalist>
          <datalist id="pc-type">{suggest.type.map(v => <option key={v} value={v} />)}</datalist>
          <div className="pc-actions pc-wide">
            <span className={`slot-status ${status.kind}`}>{status.text}</span>
            {form.id && <button type="button" className="btn outline-dark" onClick={() => { setForm(empty); setStatus({ kind: '', text: '' }); }}><X size={15} /> Cancel edit</button>}
            <button className="btn navy" disabled={busy}>{form.id ? <Save size={16} /> : <Plus size={16} />} {busy ? 'Saving…' : form.id ? 'Save changes' : 'Add product'}</button>
          </div>
        </div>
      </form>

      <div className="enquiry-filter" style={{ marginTop: 18 }}>
        <button className={filter === 'ALL' ? 'active' : ''} onClick={() => setFilter('ALL')}>All ({items.length})</button>
        {brands.map(b => <button key={b.code} className={filter === b.code ? 'active' : ''} onClick={() => setFilter(b.code)}>{b.name} ({items.filter(p => p.brand === b.code).length})</button>)}
        <button className={filter === 'DRAFT' ? 'active' : ''} onClick={() => setFilter('DRAFT')}>Drafts ({items.filter(p => !p.published).length})</button>
      </div>
      <div className="pc-list">
        {shown.length === 0 && <p>No products here yet. Add one above.</p>}
        {shown.map(p => (
          <div key={p.id} className={`pc-item ${p.published ? '' : 'draft'}`}>
            <div className="pc-thumb" style={bg(p.imageUrl)} />
            <div className="pc-info"><b>{p.name}</b><span>{p.mainCategory ? `${brandName(p.brand)} › ${p.mainCategory} › ${p.subcategory} › ${p.category}` : `${brandName(p.brand)} › Brand page "Product Range" tile (not in catalogue)`}</span>{!p.published && <em>Draft – hidden</em>}</div>
            <div className="pc-buttons">
              <button className="btn outline-dark" onClick={() => edit(p)} aria-label={`Edit ${p.name}`}><Pencil size={15} /></button>
              <button className="btn outline-dark" onClick={() => toggle(p)} title={p.published ? 'Unpublish' : 'Publish'}>{p.published ? <EyeOff size={15} /> : <Eye size={15} />} {p.published ? 'Unpublish' : 'Publish'}</button>
              <button className="btn outline-dark" onClick={() => remove(p)} aria-label={`Delete ${p.name}`}><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
