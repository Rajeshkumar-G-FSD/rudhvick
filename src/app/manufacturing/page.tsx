import type { Metadata } from 'next';
import { ManufacturingPage } from '@/components/ManufacturingPage';
export const metadata: Metadata = { title: 'Manufacturing | Ridhvick Apparels', description: 'From fabric sourcing to cutting, stitching, finishing and packing.' };
export default function Page() { return <ManufacturingPage />; }
