'use client';
import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { defaultContent } from '@/lib/content';
import { Send } from 'lucide-react';
import { AnimHeading } from '@/components/anim';

/** Field names must match the "enquiries" rule in firestore.rules. */
const empty = { company: '', name: '', email: '', phone: '', brand: '', product: '', quantity: '', location: '', message: '' };
type Form = typeof empty;
const limits: Record<keyof Form, number> = { company: 200, name: 200, email: 200, phone: 50, brand: 100, product: 200, quantity: 100, location: 200, message: 5000 };

export function EnquiryForm() {
  const [form, setForm] = useState<Form>(empty);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value.slice(0, limits[k]) }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('sending');
    setError('');
    try {
      const data = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]));
      await addDoc(collection(db, 'enquiries'), { ...data, status: 'New', createdAt: serverTimestamp() });
      setForm(empty);
      setState('sent');
    } catch (err: any) {
      setError(err?.code?.includes('permission-denied') ? 'Please fill in all required fields and try again.' : 'Could not send your enquiry. Please try again or email us directly.');
      setState('error');
    }
  }

  if (state === 'sent') return (
    <div className="enquiry-form enquiry-done">
      <AnimHeading text="Thank you!"/>
      <p>Your enquiry has been received. Our team will contact you shortly.</p>
      <button className="btn outline-dark" onClick={() => setState('idle')}>Send another enquiry</button>
    </div>
  );

  return (
    <form className="enquiry-form" onSubmit={submit}>
      <AnimHeading text="B2B Enquiry"/>
      <div className="enquiry-grid">
        <label>Company / Institution *<input required value={form.company} onChange={set('company')} /></label>
        <label>Your name *<input required autoComplete="name" value={form.name} onChange={set('name')} /></label>
        <label>Email *<input required type="email" autoComplete="email" value={form.email} onChange={set('email')} /></label>
        <label>Phone *<input required type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} /></label>
        <label>Brand
          <select value={form.brand} onChange={set('brand')}>
            <option value="">Not sure / Any</option>
            {defaultContent.brands.map(b => <option key={b.slug} value={b.name}>{b.name} – {b.tagline}</option>)}
          </select>
        </label>
        <label>Product<input placeholder="e.g. School uniforms, polos" value={form.product} onChange={set('product')} /></label>
        <label>Quantity<input placeholder="e.g. 500 pieces" value={form.quantity} onChange={set('quantity')} /></label>
        <label>Location<input placeholder="City, State" value={form.location} onChange={set('location')} /></label>
      </div>
      <label>Message<textarea rows={5} value={form.message} onChange={set('message')} /></label>
      {state === 'error' && <p className="admin-error">{error}</p>}
      <button className="btn navy" disabled={state === 'sending'}><Send size={17} /> {state === 'sending' ? 'Sending…' : 'Send Enquiry'}</button>
    </form>
  );
}
