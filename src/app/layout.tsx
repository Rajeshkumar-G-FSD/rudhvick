import type { Metadata } from 'next';
import './globals.css';
import { ChatAssistant } from '@/components/ChatAssistant';
export const metadata:Metadata={title:'Ridhvick Apparels | Complete Apparel Solutions',description:'Uniforms, workwear, sportswear and branded fabrics for institutions and industries.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}<ChatAssistant/></body></html>}
