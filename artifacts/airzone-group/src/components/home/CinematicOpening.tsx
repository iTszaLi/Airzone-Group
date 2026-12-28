import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import { ArrowRight, Phone } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { Link, useLocale } from '@/site/locale';
import { photoSrcSet, photoUrl, photos, type Photo } from '@/config/photography';
import { businessContacts, logisticsQuickCall, whatsappLink } from '@/config/business-contacts';
import { loadGsap } from '@/motion/gsap';
import { usePrefersReducedMotion } from '@/motion/reduced-motion';
import { createFrameSequence } from './frame-sequence';
import { CINEMATIC_SETS, PORTRAIT_QUERY, cine } from './cinematic-assets';

const SETS = CINEMATIC_SETS;

// Owner's wording and structure (28 Dec 2026): Airzone Group is the parent identity, always as plain
// text, never as a logo; Logistics and Travel & Tourism are its two divisions. The only logo is the
// Airzone Logistics one in the header and footer, so the cards carry none.
const C = {
  en: {
    scene: 'A commercial airliner flies over a tropical island through dense clouds.',
    eyebrow: 'Airzone Group',
    title: 'Two specialist divisions. One group.',
    lead: 'Airzone brings together two dedicated business divisions, providing professional logistics solutions and travel services through one unified group identity.',
    services: 'services', direct: 'direct contact',
    whatsapp: 'WhatsApp', call: 'Call',
    newTab: '(opens in a new tab)',
    logistics: {
      name: 'Airzone Logistics', href: '/logistics',
      text: 'Comprehensive freight forwarding, customs clearance, transportation, warehousing and exhibition logistics solutions.',
      links: [
        [['Freight Forwarding', '/logistics/freight-forwarding']], [['Customs Clearance', '/logistics/customs-clearance']],
        [['Air', '/logistics/air-freight', 'Air Freight'], ['Sea Freight', '/logistics/sea-freight']], [['GCC Transportation', '/logistics/gcc-transportation']],
        [['Warehousing', '/logistics/warehousing']], [['Exhibition Logistics', '/logistics/exhibition-event-logistics']],
      ],
      explore: 'Explore Logistics',
      actions: [['Request a Quote', '/logistics/request-quote'], ['Contact Logistics', '/contact#logistics-team']],
    },
    travel: {
      name: 'Travel & Tourism', href: '/travel',
      text: 'Travel assistance and personalised arrangements for holidays, flights, hotels, Umrah and international travel.',
      links: [
        [['Flights', '/travel/flights']], [['Hotels', '/travel/hotels']],
        [['Holiday Packages', '/travel/holiday-packages']], [['Visa Assistance', '/travel/visa-assistance']],
        [['Umrah', '/travel/umrah']], [['International Tours', '/travel/international-tours']],
      ],
      explore: 'Explore Travel & Tourism',
      actions: [['Plan a Trip', '/travel/enquiry'], ['Contact Travel Team', '/contact#travel-team']],
    },
  },
  ar: {
    scene: 'طائرة ركاب تحلق فوق جزيرة استوائية بين سحب كثيفة.',
    eyebrow: 'مجموعة إيرزون',
    title: 'قسمان متخصصان. مجموعة واحدة.',
    lead: 'تجمع إيرزون قسمين متخصصين يقدمان حلولاً لوجستية احترافية وخدمات سفر ضمن هوية موحدة لمجموعة واحدة.',
    services: 'الخدمات', direct: 'تواصل مباشر',
    whatsapp: 'واتساب', call: 'اتصال',
    newTab: '(يفتح في نافذة جديدة)',
    logistics: {
      name: 'إيرزون للخدمات اللوجستية', href: '/logistics',
      text: 'حلول شاملة في شحن البضائع والتخليص الجمركي والنقل والتخزين ولوجستيات المعارض.',
      links: [
        [['شحن البضائع', '/logistics/freight-forwarding']], [['التخليص الجمركي', '/logistics/customs-clearance']],
        [['الشحن الجوي', '/logistics/air-freight'], ['البحري', '/logistics/sea-freight', 'الشحن البحري']], [['النقل الخليجي', '/logistics/gcc-transportation']],
        [['التخزين', '/logistics/warehousing']], [['لوجستيات المعارض', '/logistics/exhibition-event-logistics']],
      ],
      explore: 'استكشف الخدمات اللوجستية',
      actions: [['اطلب عرض سعر', '/logistics/request-quote'], ['تواصل مع الفريق اللوجستي', '/contact#logistics-team']],
    },
    travel: {
      name: 'السفر والسياحة', href: '/travel',
      text: 'مساعدة في السفر وترتيبات مخصصة للعطلات والرحلات الجوية والفنادق والعمرة والسفر الدولي.',
      links: [
        [['الطيران', '/travel/flights']], [['الفنادق', '/travel/hotels']],
        [['باقات العطلات', '/travel/holiday-packages']], [['مساعدة التأشيرات', '/travel/visa-assistance']],
        [['العمرة', '/travel/umrah']], [['الجولات الدولية', '/travel/international-tours']],
      ],
      explore: 'استكشف السفر والسياحة',
      actions: [['خطط لرحلة', '/travel/enquiry'], ['تواصل مع فريق السفر', '/contact#travel-team']],
    },
  },
};

/**
 * Homepage opening: a full-screen, scroll-driven airplane scene followed by the
 * group's two divisions.
 *
 * Structure: a tall wrapper holds a CSS `position: sticky` stage, so the scene
 * stays in place for the length of the wrapper without a pin spacer (no layout
 * shift, no extra reflow on mobile address-bar resizes, and it already works in
 * the server-rendered HTML before any script runs). GSAP ScrollTrigger scrubs one
 * timeline across the wrapper: frames of the animation drawn to a canvas, a slow
 * push-in, and a navy veil as the divisions section rises over the scene
 * (it overlaps the last viewport of the wrapper via a negative margin).
 *
 * Layers inside the stage, back to front: the scene (a sharp still of the
 * opening shot, then the canvas frames), a contrast shade, the homepage hero
 * copy passed in as `children` (headline, description, CTAs), and the veil.
 * The copy is fully visible at the top of the page and lifts away early in the
 * scroll so the rest of the flight plays unobstructed; scrolling back restores
 * it. The site header floats over the stage (transparent, then a navy glass,
 * then the standard solid header once the divisions arrive).
 *
 * Without scripts, under reduced motion, or if frames fail to load, the sharp
 * still and the hero copy are shown and the page scrolls normally.
 */
export function CinematicOpening({ children }: { children: ReactNode }) {
  const { locale } = useLocale();
  const c = C[locale];
  const reduced = usePrefersReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const poster = useRef<HTMLImageElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const divisions = useRef<HTMLElement>(null);

  // The header's look over the scene (transparent, then glass that follows the section underneath)
  // is handled by the Header itself (data-lift).

  useEffect(() => {
    if (reduced) return;
    const w = wrap.current, cv = canvas.current, v = veil.current, d = divisions.current;
    const po = poster.current, sh = shade.current, co = copy.current;
    if (!w || !cv || !v || !d || !po || !sh || !co) return;
    let cancelled = false;
    let revert: (() => void) | undefined;
    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      const mm = gsap.matchMedia();
      revert = () => mm.revert();
      mm.add({ motion: '(prefers-reduced-motion: no-preference)', portrait: PORTRAIT_QUERY, desktop: '(min-width: 901px)' }, ctx => {
        if (!ctx.conditions?.motion) return;
        const { portrait, desktop } = ctx.conditions;
        const set = SETS[portrait ? 'm' : 'd'];
        const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
        const seq = createFrameSequence(cv, set, { coarseOnly: saveData });
        // f: frame position (fractional; the renderer blends neighbouring frames).
        // z: slow camera push-in, applied by the renderer when it crops the source
        // frame, so the picture is resampled once instead of again by a CSS scale.
        const state = { f: 0, z: 1 };
        // Frames run through the first ~70% of the scroll; the rest belongs to the reveal.
        // The sharp opening still hands over to the frames in the first few percent
        // (the frame drawn there is the same picture), and the hero copy lifts away
        // by ~20% so the flight is unobstructed. autoAlpha also sets visibility, so
        // the faded-out links cannot receive focus.
        // Lenis already smooths wheel input, so the scrub only needs a short catch-up
        // (0.35 s): the scene follows the scroll closely without a sluggish lag.
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: w, start: 'top top', end: 'bottom bottom', scrub: 0.35, invalidateOnRefresh: true },
          onUpdate: () => seq.render(state.f, state.z),
        });
        tl.to(state, { f: set.count - 1, duration: 0.7 }, 0)
          .to(state, { z: desktop ? 1.08 : 1.05, duration: 1 }, 0)
          .fromTo(po, { opacity: 1 }, { opacity: 0, duration: 0.03 }, 0.005)
          .fromTo(co, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -70, duration: 0.15 }, 0.04)
          .fromTo(sh, { opacity: 1 }, { opacity: 0, duration: 0.18 }, 0.04)
          .fromTo(v, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.62);

        // The section rises over the scene: the group's name and heading, then the two cards. Only
        // position and opacity move, and a card is solid well before it is in full view, so a photo is
        // never left covered or half visible. Scrubbed like the scene: scrolling back plays it in reverse.
        const q = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, d);
        gsap.from(q('.az-div-head > *'), { y: 28, opacity: 0, ease: 'none', stagger: 0.06, scrollTrigger: { trigger: d, start: 'top 92%', end: 'top 45%', scrub: 0.5 } });
        q('.az-div-panel').forEach((p, i) => gsap.from(p, {
          y: desktop ? 64 + i * 28 : 48, opacity: 0, ease: 'none', scrollTrigger: { trigger: p, start: 'top 100%', end: 'top 72%', scrub: 0.5 },
        }));
        seq.ready.then(() => { if (!cancelled) seq.render(state.f, state.z); });
        const refresh = () => ScrollTrigger.refresh();
        window.addEventListener('load', refresh, { once: true });
        return () => {
          window.removeEventListener('load', refresh);
          seq.dispose();
        };
      });
    }).catch(() => { /* the poster frame stays visible */ });
    return () => { cancelled = true; revert?.(); };
    // Rebuilt on a language switch: the page stays mounted (client-side route change) with new text and heights.
  }, [reduced, locale]);

  return <>
    <div className="az-cine" ref={wrap}>
      <div className="az-cine-stage">
        <div className="az-cine-zoom" role="img" aria-label={c.scene}>
          <canvas ref={canvas} className="az-cine-canvas" aria-hidden="true" />
          <picture>
            <source media="(max-aspect-ratio: 3/4)" srcSet={cine('poster-p.webp')} width={640} height={821} />
            <source media={PORTRAIT_QUERY} srcSet={cine('poster-m.webp')} width={1077} height={821} />
            <img ref={poster} className="az-cine-poster" src={cine('poster-d.webp')} width={1915} height={821} alt="" fetchPriority="high" decoding="async" />
          </picture>
        </div>
        <div className="az-cine-shade" ref={shade} aria-hidden="true" />
        <div className="az-cine-copy" ref={copy}>{children}</div>
        <div className="az-cine-veil" ref={veil} aria-hidden="true" />
      </div>
    </div>

    <section className="az-divisions" ref={divisions} aria-labelledby="az-div-title">
      <div className="az-div-glow" aria-hidden="true" />
      <div className="az-container az-div-inner">
        <div className="az-div-head">
          <p className="az-eyebrow az-eyebrow-light">{c.eyebrow}</p>
          <h2 id="az-div-title">{c.title}</h2>
          <p className="az-div-lead">{c.lead}</p>
        </div>
        <div className="az-div-grid">
          <DivisionCard id="logistics" c={c} copy={c.logistics} photo={photos.portCranes} ar={locale === 'ar'}
            whatsapp={whatsappLink(businessContacts.logistics, locale)} phone={logisticsQuickCall} />
          <DivisionCard id="travel" c={c} copy={c.travel} photo={photos.maldivesVillas} ar={locale === 'ar'}
            whatsapp={whatsappLink(businessContacts.travel, locale)} phone={businessContacts.travel.phone} />
        </div>
      </div>
    </section>
  </>;
}

type Copy = (typeof C)['en'] | (typeof C)['ar'];

/**
 * One division of the group. Both cards share this one layout: photo, name, description, six services,
 * one main button, two secondary ones and the division's own WhatsApp / phone. Only the photo, the words
 * and the accent colour differ. data-division keeps the click analytics attributed to the right team.
 */
function DivisionCard({ id, c, copy, photo, ar, whatsapp, phone }: {
  id: 'travel' | 'logistics'; c: Copy;
  /** links: one entry per row; a row may hold two services. Third value: full name for screen readers when the visible one is short. */
  copy: { name: string; href: string; text: string; links: readonly (readonly (readonly string[])[])[]; explore: string; actions: readonly (readonly string[])[] };
  photo: Photo; ar: boolean; whatsapp: string | null; phone: { label: string; href: string } | null;
}) {
  // Scroll animation moves the article; the inner card carries the surface and the hover lift
  // (GSAP writes inline transforms on what it animates, which would cancel a CSS hover transform).
  return <article className={`az-div-panel az-div-${id}`} aria-labelledby={`az-div-${id}`} data-division={id}>
    <div className="az-div-card">
      {/* Pointer-only layer that makes the photo and empty areas open the division's page. Keyboard and
          screen-reader users have the same link on the main button below. */}
      <Link href={copy.href} className="az-div-cover" tabIndex={-1} aria-hidden="true" />
      <div className="az-div-media">
        <img className="az-div-img" src={photoUrl(photo, 800)} srcSet={photoSrcSet(photo)} sizes="(min-width: 1360px) 620px, (min-width: 701px) 48vw, 100vw"
          width={photo.width} height={photo.height} alt={ar ? photo.altAr ?? photo.alt : photo.alt} loading="lazy" decoding="async" />
      </div>
      <div className="az-div-body">
        <h3 id={`az-div-${id}`}>{copy.name}</h3>
        <p className="az-div-text">{copy.text}</p>
        <ul className="az-div-links" aria-label={`${copy.name}: ${c.services}`}>
          {copy.links.map(row => <li key={row[0][1]}>
            {row.map(([label, href, full], i) => <Fragment key={href}>{i > 0 && <span aria-hidden="true">{ar ? 'و' : '&'}</span>}<Link href={href} aria-label={full}>{label}</Link></Fragment>)}
            <ArrowRight size={15} aria-hidden="true" className="az-flip" />
          </li>)}
        </ul>
        <div className="az-div-actions">
          <Link href={copy.href} className="az-btn az-div-primary">{copy.explore}<ArrowRight size={18} aria-hidden="true" className="az-flip" /></Link>
          <div className="az-div-secondary">{copy.actions.map(([label, href]) => <Link key={href} href={href} className="az-div-chip">{label}</Link>)}</div>
          <div className="az-div-direct" role="group" aria-label={`${copy.name}: ${c.direct}`}>
            {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer">
              <FaWhatsapp size={17} aria-hidden="true" focusable="false" />{c.whatsapp}<span className="sr-only"> {copy.name} {c.newTab}</span>
            </a>}
            {phone && <a href={phone.href}>
              <Phone size={15} aria-hidden="true" /><span className="sr-only">{c.call} {copy.name}: </span><span className="az-div-num" dir="ltr">{phone.label}</span>
            </a>}
          </div>
        </div>
      </div>
    </div>
  </article>;
}
