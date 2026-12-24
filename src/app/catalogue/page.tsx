import type { Metadata } from 'next';
import { CataloguePage } from '@/components/CataloguePage';
export const metadata: Metadata = { title: 'Product Catalogue | Ridhvick Apparels', description: 'Browse products by brand, collection and product type.' };
export default function Page() { return <CataloguePage />; }
