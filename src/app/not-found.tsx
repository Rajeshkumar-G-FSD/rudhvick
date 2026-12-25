import Link from 'next/link';
import { Header, Footer } from '@/components/Site';
export default function NotFound() {
  return <><Header /><main className="not-found"><h1>Page not found</h1><p>The page you are looking for does not exist.</p><Link className="btn navy" href="/">Back to home</Link></main><Footer /></>;
}
