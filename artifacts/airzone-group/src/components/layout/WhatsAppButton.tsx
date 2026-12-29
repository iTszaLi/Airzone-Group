import { useEffect, useRef } from 'react';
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
 * picks the right team: WhatsApp, call and email for each. It is a native <details>, so it opens
 * from the first moment, before (or without) the page's scripts; the scripts only add closing it
 * with Escape, a click outside or by moving focus away. Numbers, emails and messages live in config/business-contacts.ts.
 */
export function WhatsAppButton() {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const path = useBarePath();
  const box = useRef<HTMLDetailsElement>(null);
  const close = () => { if (box.current) box.current.open = false; };

  // Close on navigation, but not on first load: the visitor may have opened it before the scripts arrived.
  const shown = useRef(`${locale}${path}`);
  useEffect(() => {
    if (shown.current !== `${locale}${path}`) close();
    shown.current = `${locale}${path}`;
  }, [path, locale]);
  useEffect(() => {
    const onDown = (e: PointerEvent) => { if (box.current?.open && !box.current.contains(e.target as Node)) close(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && box.current?.open) { close(); box.current.querySelector('summary')?.focus(); } };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, []);

  const teams = [
    { key: 'logistics', name: ar ? 'إيرزون للخدمات اللوجستية' : 'Airzone Logistics', contact: businessContacts.logistics, phone: logisticsPanelPhone },
    { key: 'travel', name: ar ? 'إيرزون للسفر والسياحة' : 'Airzone Travel & Tourism', contact: businessContacts.travel, phone: businessContacts.travel.phone },
  ];
  // A labelled landmark, so the button is not left outside the page regions for screen-reader users.
  return <aside className="az-wa-dock" aria-label={ar ? 'محادثة واتساب' : 'WhatsApp chat'}>
    <details ref={box} onBlur={e => { if (e.relatedTarget && !box.current?.contains(e.relatedTarget as Node)) close(); }}>
    <summary className="az-wa" aria-label={ar ? 'تواصل معنا عبر واتساب' : 'Contact us on WhatsApp'}>
      <FaWhatsapp className="az-wa-logo" aria-hidden="true" focusable="false" /><X className="az-wa-close" aria-hidden="true" />
      <span className="az-wa-tip" aria-hidden="true">{ar ? 'تحدث معنا عبر واتساب' : 'Chat with us on WhatsApp'}</span>
    </summary>
    <div className="az-wa-panel">
      {teams.map(({ key, name, contact, phone }) => {
        const chat = whatsappLink(contact, locale);
        return <section key={key} aria-label={name} data-division={key}>
          <h2>{name}</h2>
          <ul>
            {chat && <li><a href={chat} target="_blank" rel="noopener noreferrer" onClick={close}>{ar ? 'واتساب' : 'WhatsApp'}<span className="sr-only"> — {name}</span></a></li>}
            {phone && <li><a href={phone.href}>{ar ? 'اتصل' : 'Call'} <span dir="ltr">{phone.label}</span></a></li>}
            <li><a href={`mailto:${contact.emails[0]}`}>{ar ? 'البريد الإلكتروني' : 'Email'}<span className="sr-only"> — {name}</span></a></li>
          </ul>
        </section>;
      })}
    </div>
    </details>
  </aside>;
}
