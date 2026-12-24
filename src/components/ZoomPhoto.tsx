'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/** A photo box that opens the full picture in a pop-up when clicked. Esc, the X or a click outside closes it. */
export function ZoomPhoto({ src, label, className }: { src: string; label: string; className: string }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const close = () => { setOpen(false); requestAnimationFrame(() => button.current?.focus({ preventScroll: true })); };
  return (
    <>
      <button ref={button} type="button" className={`${className} zoom-photo`} style={{ backgroundImage: `url("${src.replace(/"/g, '%22')}")` }} aria-label={`Enlarge image: ${label}`} onClick={() => setOpen(true)} />
      {open && createPortal(<Lightbox src={src} label={label} onClose={close} />, document.body)}
    </>
  );
}

function Lightbox({ src, label, onClose }: { src: string; label: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = overflow; dialog?.close(); };
  }, []);
  return (
    <dialog ref={ref} className="lightbox" aria-label={label} onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (!(e.target as HTMLElement).closest('img')) onClose(); }}>
      <button type="button" className="lightbox-close" aria-label="Close image"><X size={24} /></button>
      <figure><img src={src} alt={label} /><figcaption>{label}</figcaption></figure>
    </dialog>
  );
}
