import { useEffect, useId, useRef, useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { X } from 'lucide-react';
import { useBarePath, useLocale } from '@/site/locale';
import { businessContacts, logisticsPanelPhone, whatsappLink } from '@/config/business-contacts';

/** Travel & Tourism pages (with the destination guides and the Riyadh travel office); every other public page belongs to Airzone Logistics. */
export const travelDivisionPath = (path: string) => path === '/travel' || path.startsWith('/travel/') || path === '/destinations' || path.startsWith('/destinations/') || path === '/locations/riyadh';

/** The division the current page belongs to, for division-specific contacts and actions. */
export function useDivision(): 'travel' | 'logistics' {
  return travelDivisionPath(useBarePath()) ? 'travel' : 'logistics';
}

/**
 * Floating WhatsApp button. It opens a small panel with both businesses, so a visitor always
 * picks the right team: WhatsApp, call and email for each. Escape, a click outside or moving
 * focus away closes it. Numbers, emails and messages live in config/business-contacts.ts.
 */
export function WhatsAppButton() {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const id = useId();
  const path = useBarePath();
  const [open, setOpen] = useState(false);
  const dock = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const viaKeyboard = useRef(false);

  useEffect(() => setOpen(false), [path, locale]);
  useEffect(() => {
    if (!open) return;
    if (viaKeyboard.current) dock.current?.querySelector<HTMLAnchorElement>('.az-wa-panel a')?.focus();
    const onDown = (e: PointerEvent) => { if (!dock.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const teams = [
    { key: 'logistics', name: ar ? 'إيرزون للخدمات اللوجستية' : 'Airzone Logistics', contact: businessContacts.logistics, phone: logisticsPanelPhone },
    { key: 'travel', name: ar ? 'إيرزون للسفر والسياحة' : 'Airzone Travel & Tourism', contact: businessContacts.travel, phone: businessContacts.travel.phone },
  ];
  // A labelled landmark, so the button is not left outside the page regions for screen-reader users.
  return <aside ref={dock} className="az-wa-dock" aria-label={ar ? 'محادثة واتساب' : 'WhatsApp chat'}
    onBlur={e => { if (open && e.relatedTarget && !dock.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
    <button ref={button} type="button" className="az-wa" aria-expanded={open} aria-controls={id}
      aria-label={ar ? 'تواصل معنا عبر واتساب' : 'Contact us on WhatsApp'}
      onClick={e => { viaKeyboard.current = e.detail === 0; setOpen(o => !o); }}>
      {open ? <X aria-hidden="true" /> : <FaWhatsapp aria-hidden="true" focusable="false" />}
      {!open && <span className="az-wa-tip" aria-hidden="true">{ar ? 'تحدث معنا عبر واتساب' : 'Chat with us on WhatsApp'}</span>}
    </button>
    <div id={id} className="az-wa-panel" hidden={!open}>
      {teams.map(({ key, name, contact, phone }) => {
        const chat = whatsappLink(contact, locale);
        return <section key={key} aria-label={name} data-division={key}>
          <h2>{name}</h2>
          <ul>
            {chat && <li><a href={chat} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>{ar ? 'واتساب' : 'WhatsApp'}<span className="sr-only"> — {name}</span></a></li>}
            {phone && <li><a href={phone.href}>{ar ? 'اتصل' : 'Call'} <span dir="ltr">{phone.label}</span></a></li>}
            <li><a href={`mailto:${contact.emails[0]}`}>{ar ? 'البريد الإلكتروني' : 'Email'}<span className="sr-only"> — {name}</span></a></li>
          </ul>
        </section>;
      })}
    </div>
  </aside>;
}
