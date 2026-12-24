// Product catalogue (design and data model from github.com/Rajeshkumar-G-FSD/rudhivickmanufeactring), stored in Firestore "products".
// Firestore rules (already published) require: brand in AVRO/PARQUE/REZON/WEAVORA/CREWON/VAYRO, category, name, published (bool),
// imageUrl starting with https://. Public visitors can only read published products.
import { collection, getDocs, query, where, type Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export type Product = {
  id: string;
  name: string;
  brand: string;          // brand code = site brand slug in capitals, e.g. "AVRO" for RIDHVICK UNIFORMS
  mainCategory: string;   // e.g. School Uniforms
  subcategory: string;    // e.g. Knitted / Woven
  category: string;       // product type, e.g. Polo T-shirts
  description?: string;
  imageUrl: string;
  published: boolean;
  sortOrder?: number;
  fabric?: string;        // optional details used by the catalogue filters
  gsm?: string;
  sizes?: string;         // e.g. "S, M, L, XL"
  colours?: string;       // e.g. "Navy, White"
  createdAt?: Timestamp;
};

/** Brands shown in the catalogue, in order (REZON is not part of the approved catalogue list). */
export const CATALOGUE_BRANDS: { slug: string; description: string; note: string; categories: { name: string; subs: string[] }[] }[] = [
  { slug: 'avro', description: 'School & Institutional Apparel', note: 'School, college and institutional uniforms', categories: [{ name: 'School Uniforms', subs: ['Knitted', 'Woven'] }] },
  { slug: 'parque', description: 'Corporate & Formal Wear', note: 'Polished apparel for professional teams', categories: [{ name: 'Corporate Wear', subs: ['Formal Shirts', 'Corporate Trousers', 'Corporate Polos'] }, { name: 'Institutional Wear', subs: ['Staff Uniforms', 'Front Office Wear'] }] },
  { slug: 'weavora', description: 'Fabrics & Textiles', note: 'Woven and knitted fabrics', categories: [{ name: 'Fabrics & Textiles', subs: ['Woven Fabrics', 'Knitted Fabrics', 'Performance Fabrics'] }] },
  { slug: 'vayro', description: 'Sports & Performance Wear', note: 'Sportswear and active apparel', categories: [{ name: 'Performance Wear', subs: ['Sports Jerseys', 'Running T-shirts', 'Track Pants', 'Activewear'] }] },
  { slug: 'crewon', description: 'Corporate & Promotional Wear', note: 'Corporate, promotional and industrial T-shirts', categories: [{ name: 'Corporate & Promotional Wear', subs: ['Corporate T-shirts', 'Printed T-shirts', 'Industrial Wear', 'Team Uniforms'] }] },
];
export const brandCode = (slug: string) => slug.toUpperCase();

/** Built-in sample products, shown for a brand until a published product for that brand exists in Firestore. */
export const SAMPLE_PRODUCTS: Product[] = [
  ['Classic Polo Uniform', 'Knitted', 'Polo T-shirts', 'Premium polo shirts in breathable knitted fabrics for all-day comfort.', 'k1'],
  ['Performance Sports Set', 'Knitted', 'Sportswear', 'Lightweight, moisture-wicking sports uniforms for active use.', 'k2'],
  ['School Tracksuit', 'Knitted', 'Tracksuits', 'Durable and comfortable tracksuits for sports and daily activities.', 'k3'],
  ['House Colour Polo', 'Knitted', 'House T-shirts', 'House T-shirts in vibrant, long-lasting colours for school events and activities.', 'k4'],
  ['Formal Uniform Shirt', 'Woven', 'Uniform Shirts', 'School and institutional shirts in comfortable, durable woven fabrics.', 'w1'],
  ['Woven Uniform Bottoms', 'Woven', 'Trousers & Skirts', 'Trousers and skirts in sturdy, easy-care fabrics for everyday use.', 'w2'],
  ['School Blazer', 'Woven', 'Blazers', 'Smart and well-structured blazers for a formal and premium look.', 'w3'],
  ['Pinafore', 'Woven', 'Pinafores', 'Classic pinafores with a neat fit and comfortable wear.', 'w4'],
].map(([name, subcategory, category, description, img], i) => ({
  id: `sample-${i + 1}`, name, brand: 'AVRO', mainCategory: 'School Uniforms', subcategory, category, description,
  imageUrl: `/images/uniforms-${img}.jpg`, published: true, sortOrder: i,
}));

const bySort = (a: Product, b: Product) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name);

/** Published products for the public catalogue. Brands with none published fall back to the samples. */
export async function loadPublishedProducts(): Promise<Product[]> {
  let live: Product[] = [];
  try {
    const snap = await getDocs(query(collection(db, 'products'), where('published', '==', true)));
    // The same collection also holds the brand pages' "Product Range" tiles, which have no catalogue
    // categories: keep only real catalogue products, and make sure every text field is a string.
    live = snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }))
      .filter(p => typeof p.mainCategory === 'string' && p.mainCategory.trim() && typeof p.subcategory === 'string' && p.subcategory.trim())
      .map(p => ({ ...p, name: String(p.name ?? ''), category: String(p.category || p.name || ''), imageUrl: String(p.imageUrl ?? '') }));
  } catch (e) {
    console.warn('Catalogue: using sample products –', (e as Error)?.message);
  }
  const brandsWithLive = new Set(live.map(p => p.brand));
  return [...live, ...SAMPLE_PRODUCTS.filter(p => !brandsWithLive.has(p.brand))].sort(bySort);
}

/** Unique, trimmed, non-empty values in first-seen order. */
export const uniq = (xs: (string | undefined)[]) => [...new Set(xs.map(x => (x || '').trim()).filter(Boolean))];
/** Split "Navy, White" into ["Navy", "White"]. */
export const splitList = (s?: string) => (s || '').split(/[,/]/).map(x => x.trim()).filter(Boolean);
