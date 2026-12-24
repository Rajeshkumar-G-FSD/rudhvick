'use client';
import { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus, Save, Undo2, ExternalLink } from 'lucide-react';
import { checkImage, toImageUrl } from '@/lib/firebase';
import { brandHref, type SiteContent, type Category } from '@/lib/content';

type Props = { content: SiteContent; onSave: (next: SiteContent) => Promise<void>; onError: (e: unknown) => string };
type Status = { kind: '' | 'ok' | 'err'; text: string };

const bg = (url: string) => ({ backgroundImage: `url("${url.replace(/"/g, '%22')}")` });

/** Add, edit, reorder and remove the product cards shown in each brand's "Product Range" grid. */
export function BrandProductsEditor({ content, onSave, onError }: Props) {
  const [slug, setSlug] = useState(content.brands[0]?.slug || '');
  const brand = content.brands.find(b => b.slug === slug) || content.brands[0];
  const saved = brand?.categories || [];
  const [items, setItems] = useState<Category[]>(saved);
  const [links, setLinks] = useState<string[]>([]); // replacement image link per row
  const [add, setAdd] = useState({ link: '', title: '', subtitle: '' });
  const [status, setStatus] = useState<Status>({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);

  // Reload the draft when switching brand or when the saved content changes.
  const savedKey = JSON.stringify(saved);
  useEffect(() => { setItems(JSON.parse(savedKey)); setLinks([]); setStatus({ kind: '', text: '' }); }, [slug, savedKey]);

  const dirty = JSON.stringify(items) !== savedKey;
  const edit = (i: number, patch: Partial<Category>) => setItems(xs => xs.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i: number, d: -1 | 1) => setItems(xs => { const n = [...xs]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; });
  const remove = (i: number) => { if (confirm(`Remove “${items[i].title}” from ${brand.name}? (Takes effect when you save.)`)) setItems(xs => xs.filter((_, j) => j !== i)); };

  async function replaceImage(i: number) {
    const url = toImageUrl(links[i] || '');
    if (!url) return;
    setBusy(true); setStatus({ kind: '', text: 'Checking image…' });
    try { await checkImage(url); edit(i, { image: url }); setLinks(l => { const n = [...l]; n[i] = ''; return n; }); setStatus({ kind: '', text: 'Image replaced — click “Save product range” to publish.' }); }
    catch (e) { setStatus({ kind: 'err', text: onError(e) }); }
    finally { setBusy(false); }
  }

  async function addProduct() {
    const title = add.title.trim(), url = toImageUrl(add.link);
    if (!url || !title) return setStatus({ kind: 'err', text: 'Add an image link and a product name.' });
    if (items.some(x => x.title.toLowerCase() === title.toLowerCase())) return setStatus({ kind: 'err', text: `“${title}” already exists in ${brand.name}.` });
    setBusy(true); setStatus({ kind: '', text: 'Checking image…' });
    try {
      await checkImage(url);
      setItems(xs => [...xs, { title, subtitle: add.subtitle.trim(), image: url }]);
      setAdd({ link: '', title: '', subtitle: '' });
      setStatus({ kind: '', text: `Added “${title}” — click “Save product range” to publish.` });
    } catch (e) { setStatus({ kind: 'err', text: onError(e) }); }
    finally { setBusy(false); }
  }

  async function save() {
    const titles = items.map(x => x.title.trim().toLowerCase());
    if (titles.some(t => !t)) return setStatus({ kind: 'err', text: 'Every product needs a name.' });
    if (new Set(titles).size !== titles.length) return setStatus({ kind: 'err', text: 'Two products have the same name — please rename one.' });
    setBusy(true); setStatus({ kind: '', text: 'Saving…' });
    try {
      const clean = items.map(x => ({ ...x, title: x.title.trim(), subtitle: (x.subtitle || '').trim() }));
      await onSave({ ...content, brands: content.brands.map(b => (b.slug === brand.slug ? { ...b, categories: clean } : b)) });
      setStatus({ kind: 'ok', text: `Saved — ${brand.name} now shows ${clean.length} products.` });
    } catch (e) { setStatus({ kind: 'err', text: onError(e) }); }
    finally { setBusy(false); }
  }

  if (!brand) return null;
  return (
    <section className="admin-card">
      <h2>Brand product range</h2>
      <p>Add, edit, reorder or remove the product cards on each brand page. The grid grows automatically. The first product is shown highlighted.</p>
      <div className="enquiry-filter">
        {content.brands.map(b => <button key={b.slug} className={b.slug === slug ? 'active' : ''} onClick={() => { if (!dirty || confirm('Discard unsaved changes for this brand?')) setSlug(b.slug); }}>{b.name} ({b.categories.length})</button>)}
      </div>

      <div className="product-rows">
        {items.map((x, i) => (
          <div className="product-row" key={i}>
            <div className="product-thumb" style={bg(toImageUrl(links[i] || '') || x.image)} />
            <div className="product-fields">
              <input aria-label="Product name" placeholder="Product name" value={x.title} maxLength={80} onChange={e => edit(i, { title: e.target.value })} />
              <input aria-label="Sub-text" placeholder="Sub-text, e.g. (Boys & Girls)" value={x.subtitle || ''} maxLength={80} onChange={e => edit(i, { subtitle: e.target.value })} />
              <div className="product-replace">
                <input aria-label="New image link" placeholder="New image URL / Google Drive link (optional)" value={links[i] || ''} onChange={e => setLinks(l => { const n = [...l]; n[i] = e.target.value; return n; })} />
                <button className="btn outline-dark" disabled={busy || !(links[i] || '').trim()} onClick={() => replaceImage(i)}>Use image</button>
              </div>
            </div>
            <div className="product-actions">
              <button className="btn outline-dark" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={15} /></button>
              <button className="btn outline-dark" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown size={15} /></button>
              <button className="btn outline-dark" aria-label="Remove" onClick={() => remove(i)}><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
      </div>

      <div className="product-row product-add">
        <div className="product-thumb" style={bg(toImageUrl(add.link))} />
        <div className="product-fields">
          <b>Add a new product to {brand.name}</b>
          <input placeholder="Image URL or Google Drive link" value={add.link} onChange={e => setAdd(a => ({ ...a, link: e.target.value }))} />
          <input placeholder="Product name, e.g. Blazers" value={add.title} maxLength={80} onChange={e => setAdd(a => ({ ...a, title: e.target.value }))} />
          <input placeholder="Sub-text (optional), e.g. (School / Formal)" value={add.subtitle} maxLength={80} onChange={e => setAdd(a => ({ ...a, subtitle: e.target.value }))} />
        </div>
        <div className="product-actions"><button className="btn navy" disabled={busy} onClick={addProduct}><Plus size={16} /> Add</button></div>
      </div>

      <div className="save-row">
        <span className={`slot-status ${status.kind}`}>{status.text || (dirty ? 'You have unsaved changes.' : '')}</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a className="btn outline-dark" href={brandHref(brand.slug)} target="_blank" rel="noreferrer"><ExternalLink size={15} /> View page</a>
          {dirty && <button className="btn outline-dark" disabled={busy} onClick={() => { setItems(JSON.parse(savedKey)); setLinks([]); setStatus({ kind: '', text: '' }); }}><Undo2 size={15} /> Discard</button>}
          <button className="btn navy" disabled={busy || !dirty} onClick={save}><Save size={16} /> {busy ? 'Working…' : 'Save product range'}</button>
        </div>
      </div>
    </section>
  );
}
