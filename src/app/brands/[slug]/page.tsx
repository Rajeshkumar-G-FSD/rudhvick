import { redirect } from 'next/navigation';
import {BrandPage} from '@/components/Site';
export function generateStaticParams(){return ['avro','parque','weavora','vayro','crewon','rezon'].map(slug=>({slug}))}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(slug==='avro')redirect('/uniforms');if(slug==='rezon')redirect('/brands');return <BrandPage slug={slug}/>}
