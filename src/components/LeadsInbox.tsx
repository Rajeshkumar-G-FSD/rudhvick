'use client';
import { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot, updateDoc, deleteDoc, doc, type Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { COUNTRIES } from '@/components/ChatAssistant';
import { Trash2, Phone, MessageCircle, CalendarClock } from 'lucide-react';

/** Statuses must match the "whatsappLeads" update rule in firestore.rules. */
const STATUSES = ['New', 'Contacted', 'Meeting scheduled', 'Quoted', 'Closed'] as const;
type Lead = {
  id: string; name: string; country?: string; countryCode: string; phone: string; reason: string; brand: string; quantity: string;
  purpose: string; meetingDate: string; meetingTime: string; company?: string; city?: string; notes?: string; status: string; createdAt?: Timestamp;
};
const prettyDate = (s: string) => (s ? new Date(`${s}T00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export function LeadsInbox({ onError }: { onError: (e: unknown) => string }) {
  const [items, setItems] = useState<Lead[]>([]);
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');
  useEffect(() => onSnapshot(
    query(collection(db, 'whatsappLeads'), orderBy('createdAt', 'desc')),
    snap => { setItems(snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Lead, 'id'>) }))); setError(''); },
    e => setError(onError(e)),
  ), [onError]);

  const filters = ['All', 'Upcoming meetings', ...STATUSES];
  const match = (x: Lead, f: string) => f === 'All' || (f === 'Upcoming meetings' ? x.meetingDate >= today() && x.status !== 'Closed' : x.status === f);
  const shown = items.filter(x => match(x, filter));
  if (filter === 'Upcoming meetings') shown.sort((a, b) => (a.meetingDate + a.meetingTime).localeCompare(b.meetingDate + b.meetingTime));
  const count = (f: string) => items.filter(x => match(x, f)).length;
  const setStatus = (id: string, status: string) => updateDoc(doc(db, 'whatsappLeads', id), { status }).catch(e => alert(onError(e)));
  const remove = (x: Lead) => { if (confirm(`Delete the enquiry from ${x.name}? This cannot be undone.`)) deleteDoc(doc(db, 'whatsappLeads', x.id)).catch(e => alert(onError(e))); };

  return (
    <section className="admin-card">
      <h2>WhatsApp assistant enquiries & meetings {count('New') > 0 && <small style={{ color: 'var(--blue)' }}>({count('New')} new)</small>}</h2>
      <p>Submitted through the chat assistant on the website. New ones appear here automatically.</p>
      <div className="enquiry-filter">
        {filters.map(f => <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>{f} ({count(f)})</button>)}
      </div>
      {error && <p className="admin-error">{error}</p>}
      <div className="enquiry-list">
        {shown.length === 0 && <p>Nothing here yet.</p>}
        {shown.map(x => {
          const flag = COUNTRIES.find(c => c.code === x.countryCode)?.flag || '';
          const wa = `https://wa.me/${x.countryCode.replace(/\D/g, '')}${x.phone}?text=${encodeURIComponent(`Hello ${x.name}, this is Ridhvick Apparels regarding your enquiry.`)}`;
          return (
            <div key={x.id} className={`enquiry-item ${x.status === 'New' ? 'is-new' : ''}`}>
              <div className="enquiry-head">
                <b>{x.name}{x.company ? ` — ${x.company}` : ''}</b>
                <small>{x.createdAt ? x.createdAt.toDate().toLocaleString() : 'just now'}</small>
              </div>
              <div className="lead-meeting"><CalendarClock size={16} /> Meeting: <b>{prettyDate(x.meetingDate)}, {x.meetingTime}</b></div>
              <div className="enquiry-meta">
                <div><span>Phone: </span>{flag} {x.countryCode} {x.phone}</div>
                <div><span>Reason: </span>{x.reason}</div>
                <div><span>Brand: </span>{x.brand}</div>
                <div><span>Quantity: </span>{x.quantity}</div>
                <div><span>Purpose: </span>{x.purpose}</div>
                {x.city && <div><span>City: </span>{x.city}</div>}
              </div>
              {x.notes && <p className="enquiry-msg">{x.notes}</p>}
              <div className="enquiry-actions">
                <select value={x.status} onChange={e => setStatus(x.id, e.target.value)} aria-label="Status">{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
                <a className="btn outline-dark" href={wa} target="_blank" rel="noreferrer"><MessageCircle size={15} /> WhatsApp</a>
                <a className="btn outline-dark" href={`tel:${x.countryCode}${x.phone}`}><Phone size={15} /> Call</a>
                <button className="btn outline-dark" onClick={() => remove(x)}><Trash2 size={15} /> Delete</button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
