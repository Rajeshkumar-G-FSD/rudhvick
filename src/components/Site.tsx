'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect,useRef,useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Mail, Menu, X, Factory, Layers, ShieldCheck, Leaf, Handshake, Shirt, Check, UserCog, ChevronLeft, ChevronRight, Phone } from 'lucide-react';
import { defaultContent, brandHref, type SiteContent, type Brand } from '@/lib/content';
import { loadContent } from '@/lib/firebase';
import { EnquiryForm } from '@/components/EnquiryForm';
import { ZoomPhoto } from '@/components/ZoomPhoto';
import { AnimHeading, AnimText, AnimType } from '@/components/anim';

export function useSiteContent(){
 const [content,setContent]=useState<SiteContent>(defaultContent);
 useEffect(()=>{let active=true;loadContent().then(c=>{if(active)setContent(c)}).catch(e=>console.warn('Using built-in content:',e?.message));return()=>{active=false}},[]);
 return content;
}
export function Header(){const c=useSiteContent();const [open,setOpen]=useState(false);return <header className="header"><Link className="logo" href="/" aria-label="Ridhvick Apparels home"><img className="logo-img" src="/ridhvick_apparels_logo.jpeg" alt="Ridhvick Apparels – Uniforms, Activewear, Institutional Apparel" width={1499} height={485}/></Link><button className="mobile-toggle" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button><nav className={open?'nav open':'nav'}>{c.navigation.map(n=>n.href==='/brands'?<BrandsMenu key={n.href} label={n.label} brands={c.brands} onNavigate={()=>setOpen(false)}/>:<Link key={n.href} href={n.href} onClick={()=>setOpen(false)}>{n.label}</Link>)}</nav><div className="header-actions"><Link className="nav-cta" href="/contact"><Mail size={18}/> B2B Enquiry</Link><Link className="admin-icon" href="/admin" aria-label="Admin panel" title="Admin panel"><UserCog size={20}/></Link></div></header>}
/** "Our Products" in the header (no arrow): opens on hover or the down-arrow key; brand list plus a large picture carousel (swipe, arrows, dots, or point at a brand). */
function BrandsMenu({label,brands,onNavigate}:{label:string;brands:Brand[];onNavigate:()=>void}){
 const [open,setOpen]=useState(false);
 const [active,setActive]=useState(0);
 const ref=useRef<HTMLDivElement>(null);
 const swipe=useRef<{x:number;id:number}|null>(null);
 const [drag,setDrag]=useState(0);
 const n=brands.length;
 const show=(i:number)=>setActive(((i%n)+n)%n);
 const items=()=>Array.from(ref.current?.querySelectorAll<HTMLAnchorElement>('.nav-drop-list a')||[]);
 useEffect(()=>{if(!open)return;const close=(e:MouseEvent)=>{if(!ref.current?.contains(e.target as Node))setOpen(false)};document.addEventListener('mousedown',close);return()=>document.removeEventListener('mousedown',close)},[open]);
 const openAndFocus=(i:number)=>{setOpen(true);requestAnimationFrame(()=>{const l=items();const k=(i+l.length)%l.length;l[k]?.focus();if(k<n)show(k)})};
 const onKey=(e:React.KeyboardEvent)=>{
  const l=items();const at=l.indexOf(document.activeElement as HTMLAnchorElement);
  if(e.key==='ArrowDown'){e.preventDefault();openAndFocus(at+1)}
  else if(e.key==='ArrowUp'&&open){e.preventDefault();openAndFocus(at<=0?l.length-1:at-1)}
  else if(e.key==='ArrowRight'&&open){e.preventDefault();show(active+1)}
  else if(e.key==='ArrowLeft'&&open){e.preventDefault();show(active-1)}
  else if(e.key==='Escape'&&open){e.preventDefault();setOpen(false);ref.current?.querySelector<HTMLAnchorElement>('.nav-drop-link')?.focus()}
 };
 const go=()=>{setOpen(false);onNavigate()};
 // In the phone menu the first tap on "Our Products" opens the brand list; tapping again goes to the brands page.
 const tapLink=(e:React.MouseEvent)=>{if(!open&&window.matchMedia('(max-width:1100px)').matches){e.preventDefault();setOpen(true);return}go()};
 // Swipe / drag the big picture left or right (touch, pen or mouse).
 const onDown=(e:React.PointerEvent)=>{swipe.current={x:e.clientX,id:e.pointerId};(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)};
 const onMove=(e:React.PointerEvent)=>{if(swipe.current)setDrag(e.clientX-swipe.current.x)};
 const onUp=(e:React.PointerEvent)=>{if(!swipe.current)return;const dx=e.clientX-swipe.current.x;swipe.current=null;setDrag(0);if(Math.abs(dx)>40)show(active+(dx<0?1:-1))};
 const b=brands[active];
 return <div ref={ref} className={'nav-drop'+(open?' open':'')} onPointerEnter={e=>{if(e.pointerType==='mouse')setOpen(true)}} onPointerLeave={e=>{if(e.pointerType==='mouse')setOpen(false)}} onKeyDown={onKey}>
  <Link href="/brands" onClick={tapLink} className="nav-drop-link" aria-haspopup="menu" aria-expanded={open}>{label}</Link>
  <div className="nav-drop-menu">
   <div className="nav-drop-list" role="menu">
    {brands.map((x,i)=><Link key={x.slug} role="menuitem" href={brandHref(x.slug)} onClick={go} onMouseEnter={()=>show(i)} onFocus={()=>show(i)} className={i===active?'active':''}><span className="nav-drop-logo">{x.logo}</span><span><b>{x.tagline}</b><small>{x.name}</small></span></Link>)}
    <Link role="menuitem" className="nav-drop-all" href="/brands" onClick={go}>View all products <ArrowRight size={15}/></Link>
   </div>
   {b&&<div className="nav-drop-preview">
    <div className="nav-drop-stage" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={()=>{swipe.current=null;setDrag(0)}}>
     <div className="nav-drop-track" style={{transform:`translateX(calc(${-active*100}% + ${drag}px))`,transition:drag?'none':undefined}}>
      {brands.map(x=><div key={x.slug} className="nav-drop-slide" style={{backgroundImage:`url('${x.heroImage}')`}} role="img" aria-label={x.name}/>)}
     </div>
     <button type="button" className="nav-drop-arrow prev" aria-label="Previous brand" onPointerDown={e=>e.stopPropagation()} onClick={()=>show(active-1)}><ChevronLeft size={20}/></button>
     <button type="button" className="nav-drop-arrow next" aria-label="Next brand" onPointerDown={e=>e.stopPropagation()} onClick={()=>show(active+1)}><ChevronRight size={20}/></button>
    </div>
    <div className="nav-drop-caption">
     <div><b>{b.tagline}</b><small>{b.name}</small></div>
     <Link href={brandHref(b.slug)} onClick={go}>View <ArrowRight size={14}/></Link>
    </div>
    <div className="nav-drop-dots">{brands.map((x,i)=><button type="button" key={x.slug} aria-label={`Show ${x.name}`} className={i===active?'on':''} onClick={()=>show(i)}/>)}</div>
   </div>}
  </div>
 </div>
}
/** Phone numbers as tap-to-call links (main number, plus the second one when set). */
function Phones({sep}:{sep:React.ReactNode}){const c=useSiteContent();const nums=[c.company.phone,c.company.phone2].filter(Boolean);return <>{nums.map((n,i)=><span key={n}>{i>0&&sep}<a href={`tel:${n.replace(/[^\d+]/g,'')}`}>{n}</a></span>)}</>}
export function Footer(){const c=useSiteContent();return <footer className="footer"><div><b>{c.company.name}</b><p>{c.company.tagline}</p></div><div><b>Contact us</b><p>{c.company.email}<br/><Phones sep={<br/>}/><br/>{c.company.address}</p></div><div><b>Explore</b><p><Link href="/brands">Our Products</Link><br/><Link href="/manufacturing">Manufacturing</Link><br/><Link href="/catalogue">Product Catalogue</Link></p></div><small>© {new Date().getFullYear()} Ridhvick Apparels. All rights reserved.</small></footer>}
export function HomePage(){const c=useSiteContent();return <><Header/><main><section className="home-hero"><div className="home-copy"><small><AnimType text={[c.company.name,'UNIFORMS · WORKWEAR','SPORTSWEAR · BRANDED FABRICS']}/></small><AnimHeading as="h1" text={c.home.title}/><AnimText text={c.home.subline}/><div className="hero-actions"><Link className="btn light" href="/brands">Explore Our Products <ArrowRight/></Link><Link className="btn outline" href="/about">Our Story</Link></div></div><ZoomPhoto className="home-photo" src={c.home.heroImage} label={c.home.title}/></section><section className="stats">{c.home.stats.map((s,i)=><div key={s}><span>{[<Factory/>,<Layers/>,<Factory/>,<ShieldCheck/>,<Leaf/>,<Handshake/>][i]}</span><b>{s}</b></div>)}</section><section className="section"><div className="section-heading"><AnimHeading text="Our Products" align="center"/><AnimText text={c.home.brandsIntro} align="center"/></div><div className="brand-grid">{c.brands.map(b=><BrandCard key={b.slug} brand={b}/>)}</div></section><section className="strength"><ZoomPhoto className="strength-photo" src={c.home.factoryImage} label={c.company.name}/><div className="strength-copy"><AnimHeading text={c.home.strengthTitle}/><AnimText text={c.home.strengthText}/><div className="strength-items">{['Cut to Pack Manufacturing','High Production Capacity','Quality & Compliance','Customization & Branding','B2B & Bulk Orders'].map((x,i)=><div key={x}><span>{[<Shirt/>,<Layers/>,<ShieldCheck/>,<Check/>,<Handshake/>][i]}</span>{x}</div>)}</div></div><div className="partner"><AnimHeading text="Partner with Ridhvick Apparels"/><AnimText text="Your trusted apparel manufacturing partner for institutions, industries and brands."/><Link className="btn light" href="/contact">Request a Quote <ArrowRight/></Link></div></section></main><Footer/></>}
/** Magnifier: a large, zoomed-in picture that follows the mouse over a brand card; moving across the card pans the zoomed view (mouse/pen only). Rendered on <body> so card hover transforms don't move it. */
const PREVIEW_W=300,PREVIEW_H=190,GAP=18;
function useCursorPreview({image,label}:{image:string;label:string}){
 const [pos,setPos]=useState<{x:number;y:number;ox:number;oy:number}|null>(null);
 const place=(e:React.PointerEvent)=>{
  if(e.pointerType==='touch')return;
  let x=e.clientX+GAP,y=e.clientY-PREVIEW_H-GAP;            // above and to the right of the pointer
  if(x+PREVIEW_W>window.innerWidth-8)x=e.clientX-PREVIEW_W-GAP; // flip left near the right edge
  if(y<8)y=e.clientY+GAP;                                       // flip below near the top
  const r=(e.currentTarget as HTMLElement).getBoundingClientRect();  // which part of the card the pointer is over
  const ox=Math.min(100,Math.max(0,((e.clientX-r.left)/r.width)*100)),oy=Math.min(100,Math.max(0,((e.clientY-r.top)/r.height)*100));
  setPos({x,y,ox,oy});
 };
 return {handlers:{onPointerEnter:place,onPointerMove:place,onPointerLeave:()=>setPos(null)},
  node:pos&&typeof document!=='undefined'?createPortal(<div className="cursor-preview" style={{left:pos.x,top:pos.y,width:PREVIEW_W,height:PREVIEW_H}} aria-hidden="true"><div style={{backgroundImage:`url("${image.replace(/"/g,'%22')}")`,transformOrigin:`${pos.ox}% ${pos.oy}%`}}/><span>{label}</span><em>2.5×</em></div>,document.body):null};
}
function BrandCard({brand:b}:{brand:Brand}){const preview=useCursorPreview({image:b.heroImage,label:b.name});return <Link className="brand-card" href={brandHref(b.slug)} {...preview.handlers}><div className="brand-cat">{b.tagline}</div>{preview.node}<div className="brand-card-media"><div className="brand-card-photo" style={{backgroundImage:`url('${b.heroImage}')`}}/></div><div className="brand-card-label"><span className="brand-card-brand"><i>{b.logo}</i><span>{b.name}<sup>®</sup></span></span><ArrowRight size={18}/></div></Link>}
export function BrandPage({slug}:{slug:string}){const c=useSiteContent();const b=c.brands.find(x=>x.slug===slug);if(!b)return <><Header/><main className="not-found"><h1>Product range not found</h1><Link href="/brands">Back to Our Products</Link></main><Footer/></>;return <><Header/><main className="brand-page"><div className="breadcrumb"><Link href="/">Home</Link> › <Link href="/brands">Our Products</Link> › <b>{b.name}</b></div><section className="brand-hero"><div className="brand-intro"><div className="brand-logo-block"><span>{b.logo}</span><b>{b.name}<sup>®</sup></b></div><div className="brand-title"><AnimHeading as="h1" text={b.tagline}/><AnimText text={b.description}/></div><div className="feature-row">{b.features.map((f,i)=><div key={f}><span>{[<Layers/>,<ShieldCheck/>,<Leaf/>,<Check/>,<Shirt/>,<Factory/>][i%6]}</span>{f}</div>)}</div></div><ZoomPhoto className="brand-hero-photo" src={b.heroImage} label={`${b.name} – ${b.tagline}`}/></section><section className="range-section"><div className="section-heading"><AnimHeading text={b.rangeTitle} align="center"/></div><div className="category-grid">{b.categories.map((cat,i)=><div className={'category-card '+(i===0?'featured':'')} key={cat.title}><ZoomPhoto className="category-photo" src={cat.image} label={cat.title}/><b>{cat.title}</b>{cat.subtitle&&<small>{cat.subtitle}</small>}</div>)}</div></section><section className="solution-grid"><div className="solution-main"><div className="solution-text"><AnimHeading text={b.solutionTitle}/><AnimText text={b.solutionText}/></div><div className="benefits">{b.benefits.map(([title,desc])=><div key={title}><span><Check/></span><div><b>{title}</b><small>{desc}</small></div></div>)}</div><ZoomPhoto className="solution-photo" src={b.showcaseImage} label={b.solutionTitle}/></div><div className="ideal-card"><h3>Ideal For</h3>{b.idealFor.map(x=><p key={x}><Check size={17}/>{x}</p>)}<Link className="btn navy" href="/contact">Request a Quote <ArrowRight/></Link></div><ZoomPhoto className="side-photo" src={b.sideImage} label={b.name}/></section><section className="explore"><b>Explore Other {b.name} Categories</b>{b.categories.slice(1).map(cat=><a key={cat.title} href="/contact">{cat.title}<ArrowRight size={16}/></a>)}</section></main><Footer/></>}
export function GenericPage({page}:{page:string}){const c=useSiteContent();const p=(c.pages as any)[page];if(!p)return <><Header/><main className="not-found"><h1>Page not found</h1></main><Footer/></>;return <><Header/><main className="generic-page"><div className="breadcrumb"><Link href="/">Home</Link> › {p.title}</div><section className="generic-panel"><small><AnimType text={['RIDHVICK APPARELS',p.title.toUpperCase()]}/></small><AnimHeading as="h1" text={p.title}/><AnimText text={p.description}/>{page==='catalogue'&&<div className="brand-grid">{c.brands.map(b=><BrandCard key={b.slug} brand={b}/>)}</div>}{page==='contact'&&<div className="contact-panel"><p><Mail/> {c.company.email}</p><p><Phone/> <span><Phones sep={<br/>}/></span></p><p>{c.company.address}</p></div>}{page==='contact'&&<EnquiryForm/>}</section></main><Footer/></>}
export function BrandsIndex(){const c=useSiteContent();return <><Header/><main className="generic-page"><div className="breadcrumb"><Link href="/">Home</Link> › Our Products</div><section className="section"><div className="section-heading"><AnimHeading as="h1" text="Our Products" align="center"/><AnimText text="Specialized apparel ranges for diverse needs." align="center"/></div><div className="brand-grid">{c.brands.map(b=><BrandCard key={b.slug} brand={b}/>)}</div></section></main><Footer/></>}
