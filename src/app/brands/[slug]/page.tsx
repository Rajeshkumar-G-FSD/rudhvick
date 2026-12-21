import {BrandPage} from '@/components/Site';
export function generateStaticParams(){return ['avro','parque','rezon','weavora','vayro','crewon'].map(slug=>({slug}))}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return <BrandPage slug={slug}/>}
