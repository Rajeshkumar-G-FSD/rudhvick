import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:'Ridhvick Apparels | Complete Apparel Solutions',description:'Uniforms, workwear, sportswear and branded fabrics for institutions and industries.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
