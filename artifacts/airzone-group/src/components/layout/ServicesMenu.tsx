import { useEffect, useId, useRef, useState } from 'react';
import { m } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { Link, useLocale } from '@/site/locale';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { photos, photoSrcSet, photoUrl } from '@/config/photography';
import { serviceCatalog, type ServiceGroup } from '@/config/service-catalog';
import { QuoteLink } from './QuoteCta';

export type MenuBusiness = 'logistics' | 'travel';
type Item = [href: string, en: string, ar: string];
type Column = { en: string; ar: string; wide?: boolean; items: Item[] };

/** Shorter menu wording where the full service name would run over several lines. */
const SHORT: Partial<Record<string, Item>> = {
  '/logistics/customs-documentation': ['/logistics/customs-documentation', 'Customs documents and compliance', 'المستندات الجمركية والامتثال'],
  '/logistics/warehousing': ['/logistics/warehousing', 'Warehousing', 'التخزين'],
  '/logistics/container-destuffing': ['/logistics/container-destuffing', 'Container destuffing and handling', 'تفريغ الحاويات والمناولة'],
  '/logistics/heavy-transport': ['/logistics/heavy-transport', 'Heavy transport and trailers', 'النقل الثقيل والمقطورات'],
};
const fromCatalog = (g: ServiceGroup): Item[] => serviceCatalog.filter(s => s.group === g).map(s => SHORT[s.path] ?? [s.path, s.en.name, s.ar.name]);

/** Owner's design (29 Dec 2026): clear text columns on navy with one large picture. Every item is an existing page. */
const MENUS: Record<MenuBusiness, { en: string; ar: string; columns: Column[]; more: Item[] }> = {
  logistics: {
    en: 'Logistics', ar: 'الخدمات اللوجستية',
    columns: [
      { en: 'Customs and freight', ar: 'الجمارك والشحن', wide: true, items: fromCatalog('trade') },
      { en: 'Road transport', ar: 'النقل البري', items: fromCatalog('transport') },
      { en: 'Storage', ar: 'التخزين', items: fromCatalog('storage') },
    ],
    more: [
      ['/logistics', 'All logistics services', 'جميع الخدمات اللوجستية'],
      ['/logistics/industries', 'Industries we serve', 'القطاعات التي نخدمها'],
      ['/locations', 'Service locations', 'مواقع الخدمة'],
    ],
  },
  travel: {
    en: 'Travel & Tourism', ar: 'السفر والسياحة',
    columns: [
      { en: 'Services', ar: 'الخدمات', wide: true, items: [
        ['/travel/flights', 'Flights', 'الطيران'], ['/travel/hotels', 'Hotels', 'الفنادق'],
        ['/travel/holiday-packages', 'Holiday packages', 'باقات العطلات'], ['/travel/umrah', 'Umrah travel', 'رحلات العمرة'],
        ['/travel/visa-assistance', 'Visa guidance', 'إرشادات التأشيرات'], ['/travel/corporate-travel', 'Corporate travel', 'سفر الأعمال'],
        ['/travel/international-tours', 'International tours', 'الجولات الدولية'], ['/travel/airport-transfers', 'Airport transfers', 'التنقل من المطار وإليه'],
      ] },
      { en: 'Start here', ar: 'ابدأ من هنا', items: [
        ['/destinations', 'Destinations', 'الوجهات'], ['/travel#offers', 'Suggested trips', 'رحلات مقترحة'], ['/travel/enquiry', 'Trip request', 'طلب رحلة'],
      ] },
    ],
    more: [['/travel', 'All travel & tourism', 'كل خدمات السفر والسياحة']],
  },
};

/**
 * One business's services menu: a click-controlled disclosure (never hover-opened). It stays open while
 * the visitor moves into it and closes on trigger click, selection, outside click or Escape. Escape
 * closes only this disclosure and returns focus to its trigger. Closed content is inert immediately,
 * even while it fades out. The picture loads the first time the menu opens.
 */
export function ServicesMenu({ business, label, path, active, onNavigate, variant }: {
  business: MenuBusiness; label?: string; path: string; active: boolean; onNavigate: () => void; variant: 'desktop' | 'mobile';
}) {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const menu = MENUS[business];
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const focusFirst = useRef(false);
  const panelId = useId();

  useEffect(() => { setOpen(false); }, [path, locale]);

  useEffect(() => {
    if (!open) return;
    setOpened(true);
    let frame = 0;
    if (focusFirst.current) {
      frame = requestAnimationFrame(() => { focusFirst.current = false; root.current?.querySelector<HTMLElement>('.az-mm-link')?.focus(); });
    }
    const onDown = (e: Event) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault(); e.stopPropagation();
      setOpen(false); trigger.current?.focus();
    };
    // With two menus side by side, tabbing out of one closes it before the next is reached.
    const onFocus = (e: FocusEvent) => { if (variant === 'desktop' && root.current && !root.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocus);
    return () => { cancelAnimationFrame(frame); document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); document.removeEventListener('focusin', onFocus); };
  }, [open, variant]);

  const choose = () => { setOpen(false); onNavigate(); };
  const photo = business === 'logistics' ? photos.transportCover : photos.planeOverIsland;

  return <div className={`az-mm az-mm-${variant} is-${business} ${open ? 'is-open' : ''}`} ref={root} data-testid={`menu-${business}`}>
    <button ref={trigger} id={`${panelId}-t`} type="button" className="az-nav-link az-mm-trigger" data-current={active ? 'true' : undefined}
      aria-expanded={open} aria-controls={panelId}
      onClick={() => { focusFirst.current = false; setOpen(o => !o); }}
      onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); focusFirst.current = true; setOpen(true); if (open) root.current?.querySelector<HTMLElement>('.az-mm-link')?.focus(); } }}>
      {label ?? menu[locale]}<ChevronDown size={15} className="az-mm-chev" aria-hidden="true" />
    </button>
    <m.div id={panelId} className="az-mm-panel" role="region" aria-labelledby={`${panelId}-t`}
      aria-hidden={!open} inert={!open} data-lenis-prevent=""
      initial={false}
      animate={variant === 'mobile'
        ? (open ? { height: 'auto', opacity: 1, visibility: 'visible' } : { height: 0, opacity: 0, transitionEnd: { visibility: 'hidden' } })
        : (open ? { opacity: 1, y: 0, visibility: 'visible' } : { opacity: 0, y: -8, transitionEnd: { visibility: 'hidden' } })}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
      <div className="az-mm-inner">
        <div className="az-mm-text">
          <div className="az-mm-cols">
            {menu.columns.map((col, i) => <div key={col.en} className={`az-mm-col ${col.wide ? 'is-wide' : ''}`}>
              <p className="az-mm-heading" id={`${panelId}-${i}`}>{col[locale]}</p>
              <ul aria-labelledby={`${panelId}-${i}`}>
                {col.items.map(([href, en, a]) => <li key={href}><Link href={href} className="az-mm-link" onClick={choose} aria-current={path === href ? 'page' : undefined}>{ar ? a : en}</Link></li>)}
              </ul>
            </div>)}
          </div>
          <div className="az-mm-more">{menu.more.map(([href, en, a]) => <Link key={href} href={href} onClick={choose} aria-current={path === href ? 'page' : undefined}>{ar ? a : en}</Link>)}</div>
        </div>
        <div className="az-mm-picture">
          {opened && <img src={photoUrl(photo, 800)} srcSet={photoSrcSet(photo)} sizes="(min-width: 1024px) 560px, 100vw" width={photo.width} height={photo.height} alt="" decoding="async" />}
          {business === 'logistics'
            ? <span className="az-mm-plate"><BrandLogo sizes="76px" decorative /></span>
            : <span className="az-mm-plate is-text" aria-hidden="true">{ar ? <>إيرزون<br />للسفر والسياحة</> : <>Airzone<br />Travel & Tourism</>}</span>}
          <QuoteLink kind={business} className="az-mm-cta" onNavigate={choose}>{business === 'travel' ? (ar ? 'خطط لرحلة' : 'Plan a trip') : (ar ? 'اطلب عرض سعر' : 'Request a quote')}</QuoteLink>
        </div>
      </div>
    </m.div>
  </div>;
}
