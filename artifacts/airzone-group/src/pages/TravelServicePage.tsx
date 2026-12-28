import { ArrowRight, ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import { Link, useLocale } from '@/site/locale';
import { Layout } from '@/components/layout/Layout';
import { PageHero, SectionHead } from '@/components/ui-kit/Primitives';
import { TravelGuide } from '@/components/TravelGuide';
import type { PhotoKey } from '@/config/photography';
import { travelServices } from '@/config/travel-services';
import { destinationGuides } from '@/config/travel-destinations';
import type { MoreDestinationGuide } from '@/config/travel-destinations-more';
import { RelatedGuides } from '@/components/RelatedGuides';

/** Hero photo per travel service; illustrative third-party images from the photo library. */
const servicePhoto: Record<string, PhotoKey> = {
  '/travel/flights': 'airlinerWing',
  '/travel/holiday-packages': 'familyBeach',
  '/travel/international-tours': 'santorini',
  '/travel/domestic-tours': 'jubail',
  '/travel/hotels': 'luxuryPool',
  '/travel/visa-assistance': 'airportHall',
  '/travel/umrah': 'airportTerminal',
  '/travel/corporate-travel': 'riyadh',
  '/travel/airport-transfers': 'airportTerminal',
};

export type TravelServiceCopy = { title: string; lead: string; text: string };

/**
 * Travel & Tourism service pages (/travel/*) and destination guides (/destinations/*), on the shared design system.
 * Copy comes from App's travel overview or the destination guide; `parent` adds a crumb between Travel and the page.
 */
export function TravelServicePage({ path, copy, related, parent, moreGuide }: { path: string; copy: TravelServiceCopy; related: { href: string; label: string }[]; parent?: { href: string; label: string }; moreGuide?: MoreDestinationGuide }) {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const T = (en: string, a: string) => (ar ? a : en);
  const l = ar ? 'ar' : 'en';
  // Search-ready content (answer first, then what is arranged, steps, checklist, FAQs) where it exists.
  const guide = destinationGuides[path] ?? moreGuide;
  const c = travelServices[path] ?? guide;
  return <Layout closingCta={false}>
    <PageHero photo={servicePhoto[path] ?? guide?.photo ?? 'maldivesAtolls'} eyebrow={T('Airzone Travel & Tourism', 'إيرزون للسفر والسياحة')} title={c ? c.h1[l] : copy.title} intro={c ? c.answer[l] : copy.lead}
      crumbs={[{ href: '/', label: T('Home', 'الرئيسية') }, { href: '/travel', label: T('Travel & tourism', 'السفر والسياحة') }, ...(parent ? [parent] : []), { label: copy.title }]}>
      <Link href="/travel/enquiry" className="az-btn az-btn-primary">{T('Plan a journey', 'خطط لرحلة')}<ArrowRight size={16} aria-hidden="true" className="az-flip" /></Link>
      <Link href="/destinations" className="az-btn az-btn-outline-light">{T('Explore destinations', 'استكشف الوجهات')}</Link>
    </PageHero>

    <section className="az-section" aria-labelledby="tv-svc-plan">
      <div className="az-container az-split">
        <SectionHead eyebrow={T('Travel planning', 'تخطيط السفر')} title={T('A trip that fits you.', 'رحلة تناسبك أنت.')} id="tv-svc-plan" />
        <div className="az-split-body" data-reveal>
          {c ? <><p className="az-lead">{copy.lead}</p><p>{copy.text}</p></> : <p className="az-lead">{copy.text}</p>}
          <p className="az-muted">{T('Travel needs are personal. Share the dates, places and arrangements you are considering and our team can help you understand the options.', 'احتياجات السفر شخصية. شارك التواريخ والأماكن والترتيبات التي تفكر بها ويساعدك فريقنا على فهم الخيارات.')}</p>
          <ul className="az-checks">
            {[T('A clear starting point', 'بداية واضحة'), T('Planning around your dates', 'تخطيط وفق مواعيدك'), T('Help bringing trip details together', 'مساعدة في جمع تفاصيل الرحلة')]
              .map(p => <li key={p}><Check size={17} aria-hidden="true" />{p}</li>)}
          </ul>
          <div className="az-inline-actions">
            <Link href="/travel/enquiry" className="az-btn az-btn-navy">{T('Make a travel enquiry', 'أرسل استفسار سفر')}<ArrowRight size={16} aria-hidden="true" className="az-flip" /></Link>
          </div>
        </div>
      </div>
    </section>

    {c && <div className="svc">
      <section className="az-section-tight svc-sec" aria-label={c.arrange.title[l]}>
        <div className="az-container svc-two">
          <div className="az-card" data-reveal><h2>{c.arrange.title[l]}</h2><ul className="az-checks">{c.arrange.items.map(x => <li key={x.en}><Check size={16} aria-hidden="true" />{x[l]}</li>)}</ul></div>
          <div className="az-card" data-reveal data-delay="0.08"><h2>{T('What should I send?', 'ما المعلومات التي أرسلها؟')}</h2><ul className="az-checks">{c.send.map(x => <li key={x.en}><Check size={16} aria-hidden="true" />{x[l]}</li>)}</ul></div>
        </div>
      </section>
      <section className="az-section-tight svc-sec svc-process">
        <div className="az-container">
          <h2 data-reveal>{T('How does a travel request work?', 'كيف يتم طلب السفر؟')}</h2>
          <ol className="svc-steps" data-stagger>{c.steps.map((s, i) => <li key={s.title.en}><span className="az-step-n">0{i + 1}</span><h3>{s.title[l]}</h3><p>{s.text[l]}</p></li>)}</ol>
        </div>
      </section>
      {c.table && <section className="az-section-tight svc-sec">
        <div className="az-container">
          <h2 data-reveal>{c.table.title[l]}</h2>
          <div className="lg-cmp-wrap" data-reveal>
            <table className="lg-cmp az-guide-table">
              <caption className="sr-only">{c.table.caption[l]}</caption>
              <thead><tr>{c.table.head.map(h => <th key={h.en} scope="col">{h[l]}</th>)}</tr></thead>
              <tbody>{c.table.rows.map(([a, b]) => <tr key={a.en}><th scope="row">{a[l]}</th><td data-label={c.table!.head[1][l]}>{b[l]}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="az-muted">{c.table.caption[l]}</p>
        </div>
      </section>}
      <section className="az-section-tight svc-sec">
        <div className="az-container svc-faq-wrap">
          <h2 data-reveal>{T('Questions travellers ask', 'أسئلة يطرحها المسافرون')}</h2>
          <div className="svc-faq">{c.faqs.map(f => <details key={f.q.en}>
            <summary><span>{f.q[l]}</span><ChevronDown size={18} aria-hidden="true" /></summary>
            <p>{f.a[l]}</p>
          </details>)}</div>
        </div>
      </section>
    </div>}

    {path === '/travel/corporate-travel' && <TravelGuide locale={locale} corporate />}

    <section className="az-section-tight az-travel-more" aria-labelledby="tv-svc-more">
      <div className="az-container">
        <h2 id="tv-svc-more">{guide ? T('More destinations and travel services', 'وجهات وخدمات سفر أخرى') : T('Other travel services', 'خدمات سفر أخرى')}</h2>
        <ul className="az-link-tiles">
          {related.map(r => <li key={r.href}><Link href={r.href}><span>{r.label}</span><ArrowUpRight size={16} aria-hidden="true" className="az-flip" /></Link></li>)}
        </ul>
      </div>
    </section>
    <RelatedGuides path={path} />
  </Layout>;
}
