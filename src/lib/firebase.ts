import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { defaultContent, type SiteContent } from '@/lib/content';

// Firebase web config is public by design; access is controlled by firestore.rules.
const firebaseConfig = {
  apiKey: 'AIzaSyAFxfLi8HruUqDwCKLcH5QW5uJbYQ-yZdk',
  authDomain: 'rudhvickappearls.firebaseapp.com',
  projectId: 'rudhvickappearls',
  storageBucket: 'rudhvickappearls.firebasestorage.app',
  messagingSenderId: '215439418943',
  appId: '1:215439418943:web:db7d9d5760c21644dbfa8a',
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

/** Firestore document holding the whole website content object. */
export const contentRef = () => doc(db, 'site', 'content');

/** Admins log in with a username; Firebase Auth needs an email, so "admin" becomes admin@ridhvickapparels.in. */
export const ADMIN_EMAIL_DOMAIN = 'ridhvickapparels.in';
export const usernameToEmail = (u: string) => (u.includes('@') ? u.trim() : `${u.trim().toLowerCase()}@${ADMIN_EMAIL_DOMAIN}`);

/** AVRO was renamed RIDHVICK UNIFORMS. Saved copies still named "AVRO" get the new name; later edits in admin are kept. */
function renameAvro(brands: SiteContent['brands']): SiteContent['brands'] {
  const d = defaultContent.brands.find(b => b.slug === 'avro')!;
  return brands.map(b => (b.slug === 'avro' && b.name === 'AVRO'
    ? { ...b, name: d.name, logo: d.logo, rangeTitle: b.rangeTitle === 'AVRO Product Range' ? d.rangeTitle : b.rangeTitle }
    : b));
}

/** Menus saved before the Sustainability page was removed: drop that link and add Uniforms. Later menu edits in admin are kept. */
function updateNavigation(saved: SiteContent['navigation']): SiteContent['navigation'] {
  // Old saved menus used older labels ("About", "Contact", "Our Brands"); show the current ones.
  const renamed: Record<string, string> = { About: 'About us', Contact: 'Contact us', 'Our Brands': 'Our Products' };
  const nav = saved.map(n => (renamed[n.label] ? { ...n, label: renamed[n.label] } : n));
  if (!nav.some(n => n.href === '/sustainability')) return nav;
  const kept = nav.filter(n => n.href !== '/sustainability');
  if (kept.some(n => n.href === '/uniforms')) return kept;
  const at = kept.findIndex(n => n.href === '/brands') + 1 || kept.length;
  return [...kept.slice(0, at), { label: 'Uniforms', href: '/uniforms' }, ...kept.slice(at)];
}

/** Brands taken off the website; dropped even if still in the saved content. */
export const REMOVED_BRANDS = ['rezon'];

/** Fill in anything missing from the saved copy with the built-in defaults. */
export function mergeContent(saved: Partial<SiteContent> | undefined): SiteContent {
  if (!saved) return defaultContent;
  return {
    ...defaultContent,
    ...saved,
    navigation: updateNavigation(saved.navigation || defaultContent.navigation),
    company: { ...defaultContent.company, ...saved.company },
    home: { ...defaultContent.home, ...saved.home, stats: (saved.home?.stats || defaultContent.home.stats).map(s => (s === '6 Premium Brands' ? '5 Premium Brands' : s)) },
    about: { ...defaultContent.about, ...saved.about },
    uniforms: { ...defaultContent.uniforms, ...saved.uniforms },
    manufacturing: { ...defaultContent.manufacturing, ...saved.manufacturing },
    brands: renameAvro((saved.brands || defaultContent.brands).filter(b => !REMOVED_BRANDS.includes(b.slug))),
    pages: { ...defaultContent.pages, ...saved.pages },
  } as SiteContent;
}

export async function loadContent(): Promise<SiteContent> {
  const snap = await getDoc(contentRef());
  if (!snap.exists()) return defaultContent;
  // Stored as a JSON string because Firestore cannot hold nested arrays (e.g. brand benefits).
  const { json } = snap.data();
  return mergeContent(typeof json === 'string' ? (JSON.parse(json) as SiteContent) : undefined);
}

/**
 * Turn a pasted link into a URL a browser can show as an image.
 * Google Drive share links (…/file/d/ID/view, …open?id=ID, …uc?id=ID) become a direct image link;
 * the Drive file must be shared as "Anyone with the link".
 */
export function toImageUrl(input: string): string {
  const s = input.trim();
  if (!s) return '';
  if (/drive\.google\.com|docs\.google\.com/.test(s)) {
    const id = s.match(/\/d\/([\w-]{10,})/)?.[1] || s.match(/[?&]id=([\w-]{10,})/)?.[1];
    if (id) return `https://lh3.googleusercontent.com/d/${id}=w2000`;
  }
  return s;
}

/** Resolve once the browser has loaded the image, so broken links are caught before saving. */
export function checkImage(url: string) {
  return new Promise<void>((resolve, reject) => {
    const img = new Image();
    const timer = setTimeout(() => reject(new Error('Timed out loading the image.')), 15000);
    img.onload = () => { clearTimeout(timer); resolve(); };
    img.onerror = () => { clearTimeout(timer); reject(new Error('That link did not load as an image. For Google Drive, set sharing to "Anyone with the link".')); };
    img.src = url;
  });
}
