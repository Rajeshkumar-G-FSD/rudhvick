'use client';
// Four-stage product catalogue (design from github.com/Rajeshkumar-G-FSD/rudhivickmanufeactring):
// brands → collection tiles (main category – subcategory) → product-type tiles → product cards with filters.
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Header, Footer, useSiteContent } from '@/components/Site';
import { AnimHeading } from '@/components/anim';
import { CATALOGUE_BRANDS, SAMPLE_PRODUCTS, brandCode, loadPublishedProducts, splitList, uniq, type Product } from '@/lib/catalogue';

const titleCase = (v: string) => v.replace(/\b\w/g, ch => ch.toUpperCase());
const SWATCH: Record<string, string> = { navy: '#102d52', white: '#ffffff', yellow: '#e4b400', blue: '#1d5fd1', red: '#c8202b', green: '#2f8f2f', black: '#111', grey: '#8a939e', gray: '#8a939e', maroon: '#6b1020', orange: '#e8741a', sky: '#7cc0f0' };

function ProductCard({ p, email }: { p: Product; email: string }) {
  const subject = encodeURIComponent(`Product enquiry: ${p.name}`);
  const colours = splitList(p.colours);
  return (
    <article className="catalog-v2-product">
      <div className="catalog-v2-product-photo"><img src={p.imageUrl} alt={p.name} loading="lazy" /></div>
      <div className="catalog-v2-product-details">
        <h3>{p.name}</h3>
        <p>{p.description || 'Contact our team for product specifications and customisation.'}</p>
        <div className="catalog-v2-spec"><span>{p.category}</span><span>{p.gsm ? `${p.gsm} GSM` : p.fabric || 'Made to requirement'}</span></div>
        {colours.length > 0 && <div className="catalog-v2-colours">{colours.slice(0, 6).map(col => <i key={col} title={col} style={{ background: SWATCH[col.toLowerCase()] || col.toLowerCase() }} />)}</div>}
        <a href={`mailto:${email}?subject=${subject}`} className="catalog-v2-enquire">Enquire Now <b>→</b></a>
      </div>
    </article>
  );
}

export function CataloguePage() {
  const c = useSiteContent();
  const [products, setProducts] = useState<Product[]>(SAMPLE_PRODUCTS);
  const [brandSlug, setBrandSlug] = useState('');
  const [mainName, setMainName] = useState('');
  const [subName, setSubName] = useState('');
  const [type, setType] = useState('');
  const [filters, setFilters] = useState({ size: 'All', fabric: 'All', gsm: 'All', colour: 'All', sort: 'Featured' });
  useEffect(() => { loadPublishedProducts().then(setProducts); }, []);

  // Catalogue brands, using each brand's current name and photo from the site content.
  const brands = CATALOGUE_BRANDS.map(meta => { const b = c.brands.find(x => x.slug === meta.slug); return b && { ...meta, name: b.name, tagline: b.tagline, image: b.catalogueImage || b.heroImage, code: brandCode(meta.slug) }; }).filter(Boolean) as (typeof CATALOGUE_BRANDS[number] & { name: string; tagline: string; image: string; code: string })[];
  const brand = brands.find(b => b.slug === brandSlug);
  const brandProducts = useMemo(() => products.filter(p => brand && p.brand === brand.code), [products, brand]);

  // Collection tiles: every main category – subcategory pair (defaults first, then any added in admin).
  const collections = useMemo(() => {
    if (!brand) return [];
    const pairs = new Map<string, { main: string; sub: string }>();
    brand.categories.forEach(cat => cat.subs.forEach(sub => pairs.set(`${cat.name}|${sub}`, { main: cat.name, sub })));
    brandProducts.forEach(p => pairs.set(`${p.mainCategory}|${p.subcategory}`, { main: p.mainCategory, sub: p.subcategory }));
    return [...pairs.values()].map(x => ({ ...x, items: brandProducts.filter(p => p.mainCategory === x.main && p.subcategory === x.sub) }));
  }, [brand, brandProducts]);
  const collection = collections.find(x => x.main === mainName && x.sub === subName);
  const types = useMemo(() => uniq((collection?.items || []).map(p => p.category)).map(name => ({ name, items: collection!.items.filter(p => p.category === name) })), [collection]);
  const typeItems = useMemo(() => types.find(t => t.name === type)?.items || [], [types, type]);

  // Filters only offer values the products in this list actually have.
  const options = {
    size: uniq(typeItems.flatMap(p => splitList(p.sizes))),
    fabric: uniq(typeItems.map(p => p.fabric)),
    gsm: uniq(typeItems.map(p => p.gsm)),
    colour: uniq(typeItems.flatMap(p => splitList(p.colours))),
  };
  const visible = useMemo(() => {
    let list = typeItems;
    if (filters.size !== 'All') list = list.filter(p => splitList(p.sizes).includes(filters.size));
    if (filters.fabric !== 'All') list = list.filter(p => (p.fabric || '').trim() === filters.fabric);
    if (filters.gsm !== 'All') list = list.filter(p => (p.gsm || '').trim() === filters.gsm);
    if (filters.colour !== 'All') list = list.filter(p => splitList(p.colours).includes(filters.colour));
    if (filters.sort === 'A–Z') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (filters.sort === 'Newest') list = [...list].sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
    return list;
  }, [typeItems, filters]);

  const resetFilters = () => setFilters({ size: 'All', fabric: 'All', gsm: 'All', colour: 'All', sort: 'Featured' });
  const toBrands = () => { setBrandSlug(''); setMainName(''); setSubName(''); setType(''); };
  const toCollections = () => { setMainName(''); setSubName(''); setType(''); };
  const toTypes = () => setType('');
  const top = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const tileImage = (items: Product[], fallback: string) => items.find(p => p.imageUrl)?.imageUrl || fallback;
  const select = (key: keyof typeof filters, label: string, values: string[]) => values.length > 0 && (
    <select value={filters[key]} onChange={e => setFilters(f => ({ ...f, [key]: e.target.value }))} aria-label={label}>
      <option value="All">{label}: All</option>{values.map(v => <option key={v}>{v}</option>)}
    </select>
  );

  return (
    <>
      <Header />
      <main className="catalogue-v2">
        <section className="catalogue-v2-hero">
          <div>
            <span className="catalogue-v2-kicker">PRODUCT CATALOGUE</span>
            <h1>Explore Our<br />Apparel Collections</h1>
            <p>Discover our multi-brand range of uniforms, corporate wear, fabrics and performance apparel.</p>
          </div>
          <div className="catalogue-v2-hero-texture" aria-hidden="true" />
        </section>

        <nav className="catalogue-v2-breadcrumb" aria-label="Catalogue path">
          <button onClick={toBrands} aria-label="All brands">⌂</button><span>Catalogue</span>
          {brand && <><b>›</b><button onClick={toCollections}>{brand.name}</button></>}
          {mainName && <><b>›</b><button onClick={toTypes}>{mainName} – {subName}</button></>}
          {type && <><b>›</b><span>{type}</span></>}
        </nav>

        {!brand ? (
          <section className="catalogue-v2-brands">
            <div className="catalogue-v2-section-heading"><span>{brands.length} DISTINCT COLLECTIONS</span><AnimHeading text="Our Products" align="center" /><p>Choose a product range to explore its collections.</p></div>
            <div className="catalogue-v2-brand-grid">
              {brands.map(b => (
                <button className="catalogue-v2-brand-card" key={b.slug} onClick={() => { setBrandSlug(b.slug); top(); }}>
                  <div className="catalogue-v2-brand-photo"><img src={b.image} alt="" /></div>
                  <div className="catalogue-v2-brand-copy"><h3>{b.tagline}</h3><p>{b.description}</p><span>Explore collection <b>↗</b></span><small className="catalog-v2-brand-name">{b.name}<sup>®</sup></small></div>
                </button>
              ))}
            </div>
          </section>
        ) : (
          <>
            <section className="catalogue-v2-brand-banner">
              <div><span>BRAND COLLECTION</span><h2>{brand.name}</h2><p>{brand.description}</p><i /></div>
              <img src={brand.image} alt={`${brand.name} collection`} />
            </section>

            {!collection ? (
              <section className="catalogue-v2-stage">
                <div className="catalogue-v2-section-heading"><span>{brand.name.toUpperCase()}</span><h2>Explore Our {brand.slug === 'avro' ? 'School Uniform' : 'Product'} Collection</h2><p>{brand.note}</p></div>
                <div className="catalogue-v2-main-grid">
                  {collections.map(x => {
                    const fallback = brand.slug === 'avro' ? ((x.sub || '').toLowerCase() === 'knitted' ? '/images/uniforms-knitted.jpg' : '/images/uniforms-woven.jpg') : brand.image;
                    return (
                      <button className="catalogue-v2-main-tile" key={`${x.main}|${x.sub}`} onClick={() => { setMainName(x.main); setSubName(x.sub); setType(''); top(); }}>
                        <img src={tileImage(x.items, fallback)} alt="" />
                        <span className="catalogue-v2-tile-shade" />
                        <span className="catalogue-v2-main-tile-copy"><strong>{x.main} – {x.sub}</strong><small>{x.items.length ? `${x.items.length} product${x.items.length === 1 ? '' : 's'}` : 'Explore collection'}</small><b>→</b></span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : !type ? (
              <section className="catalogue-v2-stage">
                <div className="catalogue-v2-stage-banner"><div><span>{mainName.toUpperCase()} / {subName.toUpperCase()}</span><h2>{subName} Range</h2><p>Choose a product category to explore the collection.</p></div></div>
                {types.length ? (
                  <div className="catalogue-v2-sub-grid">
                    {types.map(t => (
                      <button className="catalogue-v2-sub-tile" key={t.name} onClick={() => { setType(t.name); resetFilters(); top(); }}>
                        <div><img src={tileImage(t.items, brand.image)} alt="" /><span className="catalogue-v2-sub-icon">↗</span></div>
                        <strong>{titleCase(t.name)}</strong><small>{t.items.length} product{t.items.length === 1 ? '' : 's'}</small>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="catalog-v2-empty"><h3>Product categories are being updated.</h3><p>Our team will add products to this collection soon.</p><Link href="/contact">Contact our team →</Link></div>
                )}
              </section>
            ) : (
              <section className="catalogue-v2-stage">
                <div className="catalogue-v2-product-heading"><div><span>{mainName.toUpperCase()} / {subName.toUpperCase()} / {type.toUpperCase()}</span><h2>{titleCase(type)}</h2><p>Explore our {type.toLowerCase()} collection.</p></div></div>
                <div className="catalogue-v2-filters">
                  {select('size', 'Size', options.size)}
                  {select('fabric', 'Fabric', options.fabric)}
                  {select('gsm', 'GSM', options.gsm)}
                  {select('colour', 'Colour', options.colour)}
                  <select className="catalogue-v2-sort" value={filters.sort} onChange={e => setFilters(f => ({ ...f, sort: e.target.value }))} aria-label="Sort"><option>Featured</option><option>Newest</option><option>A–Z</option></select>
                </div>
                {visible.length ? (
                  <div className="catalogue-v2-products">{visible.map(p => <ProductCard key={p.id} p={p} email={c.company.email} />)}</div>
                ) : (
                  <div className="catalog-v2-empty"><h3>No products match these filters.</h3><p>Try clearing a filter, or contact us for a custom requirement.</p><button className="catalog-v2-clear" onClick={resetFilters}>Clear filters</button></div>
                )}
              </section>
            )}

            <div className="catalogue-v2-back-row">
              <button onClick={() => { (type ? toTypes : collection ? toCollections : toBrands)(); top(); }}>← {type ? 'Back to product categories' : collection ? 'Back to brand collections' : 'All brands'}</button>
              <button onClick={() => { toBrands(); top(); }}>Browse all products</button>
            </div>
          </>
        )}

        <section className="catalogue-v2-footer-cta">
          <div><span>NEED A CUSTOM REQUIREMENT?</span><h2>Let’s create the right collection for you.</h2><p>Connect with our team for institutional, corporate and bulk apparel enquiries.</p></div>
          <Link href="/contact">Talk to our team <b>→</b></Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
