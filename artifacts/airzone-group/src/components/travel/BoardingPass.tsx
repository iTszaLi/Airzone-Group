import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { ArrowRight, CalendarDays, MapPin, MessageCircle, PlaneTakeoff, Users } from 'lucide-react';
import { useLocale } from '@/site/locale';
import { Breadcrumbs, SplitWords } from '@/components/ui-kit/Primitives';
import { presetTravelForm } from '@/components/forms/TravelForm';
import { goToTravelForm } from '@/components/layout/QuoteCta';
import { TravelCta } from './TravelCta';
import { analyticsEvent } from '@/analytics/runtime';
import { usePrefersReducedMotion } from '@/motion/reduced-motion';
import { CabinWindows } from './CabinWindows';
import { cabinWindows, enquiryDestinations } from '@/config/travel-content';

const C = {
  en: {
    crumbs: ['Home', 'Travel & Tourism'],
    eyebrow: 'Airzone Travel & Tourism',
    h1: 'Travel, thoughtfully brought together.',
    lead: 'Thoughtfully planned holidays and business travel, from the first idea to your return.',
    wa: 'Plan your trip on WhatsApp', waFallback: 'Plan your trip',
    waHello: 'Hello Airzone Travel & Tourism, I would like help planning a trip.',
    pass: 'Boarding pass', planner: 'Trip planner', title: 'Start planning your trip',
    home: 'Saudi Arabia', open: 'Where to?', dateOpen: 'Any date',
    note: 'This fills in the travel request below for you. It is not a live booking search: our team confirms options and prices in a written proposal.',
    destination: 'Destination', choose: 'Choose a destination', from: 'From', to: 'To', fromPlaceholder: 'e.g. Riyadh',
    depart: 'Departure', return: 'Return', travellers: 'Travellers', cta: 'Plan my trip',
  },
  ar: {
    crumbs: ['الرئيسية', 'السفر والسياحة'],
    eyebrow: 'إيرزون للسفر والسياحة',
    h1: 'سفر يجتمع بعناية.',
    lead: 'عطلات وسفر أعمال مخطط بعناية، من الفكرة الأولى حتى عودتك.',
    wa: 'خطط لرحلتك عبر واتساب', waFallback: 'خطط لرحلتك',
    waHello: 'مرحباً إيرزون للسفر والسياحة، أرغب في المساعدة في التخطيط لرحلة.',
    pass: 'بطاقة صعود', planner: 'مخطط الرحلة', title: 'ابدأ التخطيط لرحلتك',
    home: 'السعودية', open: 'إلى أين؟', dateOpen: 'أي تاريخ',
    note: 'يملأ هذا طلب السفر أدناه نيابةً عنك. ليس بحث حجز مباشر: يؤكد فريقنا الخيارات والأسعار في عرض مكتوب.',
    destination: 'الوجهة', choose: 'اختر وجهة', from: 'من', to: 'إلى', fromPlaceholder: 'مثال: الرياض',
    depart: 'المغادرة', return: 'العودة', travellers: 'المسافرون', cta: 'خطط لرحلتي',
  },
};

/** Names the board flips through once, before the visitor has chosen anything. */
const PREVIEW = ['Maldives', 'Japan', 'Italy', 'Türkiye'];
const TEAR_MS = 520;

/** Departure-board text: each letter flips in. Arabic letters are joined, so the word flips as one. */
function Flap({ text, joined }: { text: string; joined: boolean }) {
  const words = text.split(' ');
  let n = 0;
  return <b className={`tv-flap ${text.length > 14 ? 'is-long' : ''}`} key={text}>
    {words.map((word, w) => <Fragment key={w}>{w > 0 && ' '}<span className="tv-flap-word">
      {(joined ? [word] : Array.from(word)).map((ch, i) => <span key={i} className="tv-flap-tile" style={{ '--i': n++ } as CSSProperties}>{ch}</span>)}
    </span></Fragment>)}
  </b>;
}

/**
 * Travel page opening: a boarding pass that is the trip planner. The large route line repeats the
 * fields, so it is decorative (aria-hidden); the labelled fields carry the information. It does not
 * search or book anything: "Plan my trip" hands the answers to the page's one enquiry form.
 * Motion is CSS (see .tv-gate) and off under reduced motion; without scripts the page still reads
 * normally and the enquiry form is below.
 */
export function BoardingPass() {
  const { locale } = useLocale();
  const c = C[locale];
  const ar = locale === 'ar';
  const reduced = usePrefersReducedMotion();
  const [destination, setDestination] = useState('');
  // The window that was chosen: the pass then shows its own name (Paris) while the form gets the country.
  const [view, setView] = useState('');
  const [from, setFrom] = useState('');
  const [depart, setDepart] = useState('');
  const [back, setBack] = useState('');
  const [people, setPeople] = useState('2');
  const [preview, setPreview] = useState(-1);
  const [tearing, setTearing] = useState(false);
  const timer = useRef(0);
  const pass = useRef<HTMLFormElement>(null);

  // Keep whatever was filled in before the page's code was ready.
  useLayoutEffect(() => {
    if (!pass.current) return;
    const early = new FormData(pass.current);
    const value = (name: string) => String(early.get(name) ?? '');
    setFrom(value('departureCity')); setDestination(value('destination'));
    setDepart(value('departureDate')); setBack(value('returnDate')); setPeople(value('travellers'));
  }, []);

  // Flip through a few names once (about five seconds), then rest on "Where to?".
  useEffect(() => {
    if (reduced || destination) { setPreview(-1); return; }
    let i = -1;
    const id = window.setInterval(() => {
      i += 1;
      if (i >= PREVIEW.length) { window.clearInterval(id); setPreview(-1); } else setPreview(i);
    }, 1150);
    return () => window.clearInterval(id);
  }, [reduced, destination]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const nameOf = (value: string) => { const d = enquiryDestinations.find(([en]) => en === value); return d ? d[ar ? 1 : 0] : value; };
  const cabin = cabinWindows.find(w => w.id === view);
  const chosen = cabin ? cabin[locale] : destination ? nameOf(destination) : '';
  const shown = chosen ? chosen : preview >= 0 ? nameOf(PREVIEW[preview]) : c.open;
  const origin = from.trim() || c.home;
  const day = (v: string) => { const [y, m, d] = v.split('-'); return y && m && d ? `${d}/${m}/${y}` : ''; };
  const dates = [day(depart), day(back)].filter(Boolean).join(' – ');

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (tearing) return;
    const n = Number(people);
    const go = () => {
      presetTravelForm({
        destination: destination || undefined, departureCity: from.trim() || undefined,
        departureDate: depart || undefined, returnDate: back || undefined,
        travellers: Number.isFinite(n) && n >= 1 ? Math.min(500, Math.round(n)) : undefined,
      });
      analyticsEvent('travel_planner_submit', { business_division: 'travel' });
      goToTravelForm();
    };
    if (reduced) { go(); return; }
    setTearing(true);
    timer.current = window.setTimeout(() => { go(); timer.current = window.setTimeout(() => setTearing(false), 900); }, TEAR_MS);
  };

  const pick = (id: string) => {
    const again = view === id;
    setView(again ? '' : id);
    setDestination(again ? '' : cabinWindows.find(w => w.id === id)!.enquiry);
    if (!again) analyticsEvent('travel_destination_click', { business_division: 'travel', travel_item: id });
  };

  return <><section id="tv-planner" className="tv-gate" aria-labelledby="tv-hero-title">
    <svg className="tv-gate-routes" viewBox="0 0 1440 620" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
      <path d="M-40 470C240 150 560 90 860 210S1300 330 1500 90" /><path d="M-40 160C260 330 620 380 930 250S1320 60 1500 250" />
    </svg>
    <div className="az-container">
      <Breadcrumbs items={[{ href: '/', label: c.crumbs[0] }, { label: c.crumbs[1] }]} />
      <div className="tv-gate-head">
        <div className="tv-gate-copy">
          <p className="az-eyebrow" data-hero-item="eyebrow">{c.eyebrow}</p>
          <h1 id="tv-hero-title"><SplitWords text={c.h1} start={1} /></h1>
        </div>
        <div className="tv-gate-side">
          <p className="tv-gate-lead" data-hero-item="text">{c.lead}</p>
          <TravelCta className="az-text-link tv-gate-wa" message={c.waHello} waLabel={<><MessageCircle size={18} aria-hidden="true" />{c.wa}</>} fallbackLabel={c.waFallback} fallbackHref="#travel-plan" />
        </div>
      </div>

      <form ref={pass} className={`tv-pass ${tearing ? 'is-tearing' : ''}`} onSubmit={submit} aria-labelledby="tv-planner-title" aria-describedby="tv-planner-note">
        <div className="tv-pass-main">
          <div className="tv-pass-strip"><span>{c.eyebrow}</span><span>{c.pass}</span></div>
          <div className="tv-pass-body">
            <h2 id="tv-planner-title" className="sr-only">{c.title}</h2>
            <div className="tv-route" aria-hidden="true">
              <div><small>{c.from}</small><Flap text={origin} joined={ar || Boolean(from.trim())} /></div>
              <svg key={view || destination || 'open'} className="tv-route-path" viewBox="0 0 320 70" focusable="false">
                <path className="tv-route-line" d="M10 58Q160 -26 310 58" /><circle cx="10" cy="58" r="5" /><circle cx="310" cy="58" r="5" />
                <g className="tv-route-plane"><path d="M15 0c0-1.700-2.200-2.600-4.500-2.600H4.200L-3.200-12h-3.600l3.300 9.400h-6L-12.200-6h-2.600l1.600 6-1.600 6h2.600l2.700-3.400h6L-6.800 12h3.600l7.400-9.400h6.300C12.800 2.600 15 1.700 15 0Z" /></g>
              </svg>
              <div className="is-to"><small>{c.to}</small><Flap text={shown} joined={ar} /></div>
            </div>
            <div className="tv-pass-fields">
              <label className="tv-planner-field">
                <span><PlaneTakeoff size={15} aria-hidden="true" />{c.from}</span>
                <input name="departureCity" maxLength={120} autoComplete="address-level2" placeholder={c.fromPlaceholder} value={from} onChange={e => setFrom(e.target.value)} />
              </label>
              <label className="tv-planner-field">
                <span><MapPin size={15} aria-hidden="true" />{c.destination}</span>
                <select name="destination" value={destination} onChange={e => { setDestination(e.target.value); setView(''); }}>
                  <option value="">{c.choose}</option>
                  {enquiryDestinations.map(([en, a]) => <option key={en} value={en}>{ar ? a : en}</option>)}
                </select>
              </label>
              <label className="tv-planner-field">
                <span><CalendarDays size={15} aria-hidden="true" />{c.depart}</span>
                <input name="departureDate" type="date" value={depart} onChange={e => { setDepart(e.target.value); if (back && e.target.value > back) setBack(''); }} />
              </label>
              <label className="tv-planner-field">
                <span><CalendarDays size={15} aria-hidden="true" />{c.return}</span>
                <input name="returnDate" type="date" min={depart || undefined} value={back} onChange={e => setBack(e.target.value)} />
              </label>
              <label className="tv-planner-field">
                <span><Users size={15} aria-hidden="true" />{c.travellers}</span>
                <input name="travellers" type="number" min={1} max={500} inputMode="numeric" value={people} onChange={e => setPeople(e.target.value)} />
              </label>
            </div>
          </div>
        </div>
        <div className="tv-pass-stub">
          <div className="tv-pass-strip"><span>{c.planner}</span></div>
          <div className="tv-pass-body">
            <dl aria-hidden="true">
              <div><dt>{c.to}</dt><dd>{chosen || c.open}</dd></div>
              <div><dt>{c.travellers}</dt><dd>{people || '–'}</dd></div>
              <div className="is-dates"><dt>{c.depart}{back && ` – ${c.return}`}</dt><dd>{dates ? <span dir="ltr">{dates}</span> : c.dateOpen}</dd></div>
            </dl>
            <span className="tv-barcode" aria-hidden="true" />
            <button type="submit" className="az-btn az-btn-primary tv-planner-cta">{c.cta}<ArrowRight size={17} aria-hidden="true" className="az-flip" /></button>
          </div>
        </div>
      </form>
      <p id="tv-planner-note" className="tv-planner-note">{c.note}</p>
    </div>
  </section>
  <CabinWindows selected={view} onSelect={pick} />
  </>;
}
