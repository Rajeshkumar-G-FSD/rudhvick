'use client';
// "Our Products" as BounceCards: the product cards fan out in one row (no empty gap on phones),
// pop in with a bounce, and spread apart when one is pointed at or tapped.
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { BounceCards } from '@/components/BounceCards';
import { brandHref, type Brand } from '@/lib/content';

function ProductCard({ brand: b }: { brand: Brand }) {
  return (
    <Link className="pfan-card" href={brandHref(b.slug)} draggable={false}>
      <span className="pfan-cat">{b.tagline}</span>
      <span className="pfan-photo" style={{ backgroundImage: `url('${b.heroImage}')` }} />
      <span className="pfan-brand"><span><i>{b.logo}</i><span>{b.name}<sup>®</sup></span></span><ArrowRight size={16} /></span>
    </Link>
  );
}

export function ProductFan({ brands }: { brands: Brand[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = Math.max(1, brands.length);
  const phone = width < 640;
  const cardWidth = Math.round(Math.min(250, Math.max(140, phone ? width / 2.3 : width / 5.3)));
  const cardHeight = Math.round(cardWidth * 1.32);
  const spread = n > 1 ? Math.min(cardWidth * 0.95, (width - cardWidth - 24) / (n - 1)) : 0;
  const overlap = spread < cardWidth * 0.9;

  return (
    <div ref={ref} className="pfan">
      {width > 0 && (
        <BounceCards
          key={brands.map(b => b.slug).join()}
          items={brands.map(b => <ProductCard key={b.slug} brand={b} />)}
          containerWidth={width}
          containerHeight={cardHeight + (phone ? 70 : 80)}
          cardWidth={cardWidth}
          cardHeight={cardHeight}
          spread={spread}
          rotation={overlap ? 8 : 4}
          arc={overlap ? 18 : 10}
          pushDistance={overlap ? Math.min(cardWidth * 0.42, 70) : 24}
          hoverScale={overlap ? 1.1 : 1.06}
          bounciness={0.6}
          animationDelay={0.3}
          animationStagger={0.08}
        />
      )}
      {phone && width > 0 && <p className="pfan-hint">Tap a card to bring it forward, tap again to open</p>}
    </div>
  );
}
