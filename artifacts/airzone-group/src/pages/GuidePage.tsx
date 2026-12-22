import { ArrowRight, ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import { Link, useLocale } from '@/site/locale';
import { Layout } from '@/components/layout/Layout';
import { PageHero, PhotoImg, SectionHead } from '@/components/ui-kit/Primitives';
import { logisticsGuides, moreDestinations, travelGuides, type GuideCard } from '@/config/guide-index';
import { guideDivision, guides, type GuideSection } from '@/config/guides';
import { guideHubSeo } from '@/config/guide-seo';
import { destinationGuides } from '@/config/travel-destinations';

/**
 * Logistics and travel guides (/logistics/guides/*, /travel/guides/*) and their hubs, added on 4 Nov 2026.
 * Built from the existing service-page classes (svc, lg-cmp, svc-faq, pk-meta, az-travel-more, tv-offer).
 * Logistics guides keep the logistics closing call to action; travel guides end with travel links only.
 */
const labels = {
  logistics: {
    crumb: ['Logistics services', 'الخدمات اللوجستية'], hub: ['Guides', 'الأدلة'], eyebrow: ['Airzone Logistics', 'إيرزون للخدمات اللوجستية'],
    by: ['By the Airzone Logistics team', 'بقلم فريق إيرزون للخدمات اللوجستية'], cta: ['Request a quote', 'اطلب عرض سعر', '/logistics/request-quote'],
    all: ['All logistics guides', 'جميع أدلة الخدمات اللوجستية'], more: ['More logistics guides', 'أدلة لوجستية أخرى'], faq: ['Questions shippers ask', 'أسئلة يطرحها الشاحنون'],
    legal: ['This guide is general information, not legal or customs advice. Requirements, availability, charges and timings are assessed case by case and confirmed in your quotation.', 'هذا الدليل معلومات عامة وليس مشورة قانونية أو جمركية. تُقيَّم المتطلبات والتوفر والرسوم والمدد لكل حالة وتُؤكَّد في عرض السعر.'],
  },
  travel: {
    crumb: ['Travel & tourism', 'السفر والسياحة'], hub: ['Travel guides', 'أدلة السفر'], eyebrow: ['Airzone Travel & Tourism', 'إيرزون للسفر والسياحة'],
    by: ['By the Airzone Travel & Tourism team', 'بقلم فريق إيرزون للسفر والسياحة'], cta: ['Plan a journey', 'خطط لرحلة', '/travel/enquiry'],
    all: ['All travel guides', 'جميع أدلة السفر'], more: ['More travel guides', 'أدلة سفر أخرى'], faq: ['Questions travellers ask', 'أسئلة يطرحها المسافرون'],
    legal: ['This guide is general information. Entry requirements, prices and availability depend on each trip and traveller, and are confirmed in your written proposal.', 'هذا الدليل معلومات عامة. تعتمد متطلبات الدخول والأسعار والتوفر على كل رحلة وكل مسافر، وتُؤكَّد في العرض المكتوب.'],
  },
} as const;
const hubPath = { logistics: '/logistics/guides', travel: '/travel/guides' } as const;
const divisionPath = { logistics: '/logistics', travel: '/travel' } as const;

function SectionBody({ s }: { s: GuideSection }) {
  const { locale } = useLocale();
  const l = locale;
  return <>
    {(s.paras || (s.points && !s.ordered)) && <div className="az-prose" data-reveal>
      {s.paras?.map(p => <p key={p.en}>{p[l]}</p>)}
      {s.points && !s.ordered && <ul className="az-checks">{s.points.map(x => <li key={x.en}><Check size={16} aria-hidden="true" />{x[l]}</li>)}</ul>}
    </div>}
    {s.points && s.ordered && <ol className="svc-steps az-guide-steps" data-stagger>{s.points.map((x, i) => <li key={x.en}><span className="az-step-n">{String(i + 1).padStart(2, '0')}</span><p>{x[l]}</p></li>)}</ol>}
    {s.table && <>
      <div className="lg-cmp-wrap" data-reveal>
        <table className="lg-cmp az-guide-table">
          <caption className="sr-only">{s.table.caption[l]}</caption>
          <thead><tr>{s.table.head.map(h => <th key={h.en} scope="col">{h[l]}</th>)}</tr></thead>
          <tbody>{s.table.rows.map(([first, ...rest]) => <tr key={first.en}><th scope="row">{first[l]}</th>{rest.map((c, i) => <td key={i} data-label={s.table!.head[i + 1][l]}>{c[l]}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p className="az-muted">{s.table.caption[l]}</p>
    </>}
  </>;
}

export function GuidePage({ path }: { path: string }) {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const l = locale;
  const g = guides[path];
  const division = guideDivision(path);
  const L = labels[division];
  const cards = division === 'logistics' ? logisticsGuides : travelGuides;
  const card = cards[path];
  const T = (pair: readonly [string, string, ...string[]]) => (ar ? pair[1] : pair[0]);
  const others = Object.entries(cards).filter(([p]) => p !== path);
  return <Layout closingCta={division === 'logistics'}>
    <PageHero photo={card.photo} eyebrow={T(L.eyebrow)} title={g.h1[l]} intro={g.answer[l]}
      crumbs={[{ href: '/', label: ar ? 'الرئيسية' : 'Home' }, { href: divisionPath[division], label: T(L.crumb) }, { href: hubPath[division], label: T(L.hub) }, { label: card.name[l] }]}>
      <Link href={L.cta[2]} className="az-btn az-btn-primary">{T(L.cta)}<ArrowRight size={16} aria-hidden="true" className="az-flip" /></Link>
      <Link href={hubPath[division]} className="az-btn az-btn-outline-light">{T(L.all)}</Link>
    </PageHero>

    <div className="svc az-guide">
      {g.sections.map((s, k) => <section key={s.id} id={s.id} className="az-section-tight svc-sec" aria-labelledby={`${s.id}-title`}>
        <div className="az-container">
          {k === 0 && <p className="az-muted az-guide-byline">{T(L.by)} · {ar ? 'آخر تحديث' : 'Updated'}: <time dateTime={g.updated}>{g.updated}</time></p>}
          <h2 id={`${s.id}-title`} data-reveal>{s.title[l]}</h2>
          <SectionBody s={s} />
        </div>
      </section>)}

      <section className="az-section-tight svc-sec" aria-labelledby="az-guide-faq">
        <div className="az-container svc-faq-wrap">
          <h2 id="az-guide-faq" data-reveal>{T(L.faq)}</h2>
          <div className="svc-faq">{g.faqs.map(f => <details key={f.q.en}>
            <summary><span>{f.q[l]}</span><ChevronDown size={18} aria-hidden="true" /></summary>
            <p>{f.a[l]}</p>
          </details>)}</div>
        </div>
      </section>
    </div>

    <section className="az-section-tight pk-meta" aria-label={ar ? 'روابط ذات صلة' : 'Related links'}>
      <div className="az-container pk-meta-grid">
        <div>
          <h2>{ar ? 'خدمات ذات صلة' : 'Related services'}</h2>
          <ul className="pk-related">{g.related.map(r => <li key={r.href}><Link href={r.href}>{r.label[l]}<ArrowUpRight size={16} aria-hidden="true" className="az-flip" /></Link></li>)}</ul>
        </div>
        {g.sources && <div>
          <h2>{ar ? 'مصادر رسمية' : 'Official sources'}</h2>
          <ul className="pk-related">{g.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label[l]}<ArrowUpRight size={16} aria-hidden="true" className="az-flip" /><span className="sr-only"> ({ar ? 'يفتح في نافذة جديدة' : 'opens in a new tab'})</span></a></li>)}</ul>
        </div>}
      </div>
      <div className="az-container"><p className="pk-legal">{T(L.legal)} {ar ? 'آخر تحديث' : 'Updated'}: <time dateTime={g.updated}>{g.updated}</time></p></div>
    </section>

    <section className="az-section-tight az-travel-more" aria-labelledby="az-guide-more">
      <div className="az-container">
        <h2 id="az-guide-more">{T(L.more)}</h2>
        <ul className="az-link-tiles">
          {[...others.map(([href, c]) => ({ href, label: c.name[l] })), { href: hubPath[division], label: T(L.all) }]
            .map(r => <li key={r.href}><Link href={r.href}><span>{r.label}</span><ArrowUpRight size={16} aria-hidden="true" className="az-flip" /></Link></li>)}
        </ul>
      </div>
    </section>
  </Layout>;
}

function GuideCards({ cards, cta, three = false }: { cards: [string, GuideCard][]; cta: string; three?: boolean }) {
  const { locale } = useLocale();
  return <ul className={`tv-offer-grid ${three ? 'is-three' : ''}`} data-stagger>
    {cards.map(([href, c]) => <li key={href} className="tv-offer">
      <div className="tv-offer-media"><PhotoImg photo={c.photo} sizes={three ? '(min-width: 1100px) 33vw, (min-width: 700px) 50vw, 82vw' : '(min-width: 1100px) 25vw, (min-width: 700px) 50vw, 82vw'} /></div>
      <div className="tv-offer-body">
        <h3>{c.name[locale]}</h3>
        <p>{c.lead[locale]}</p>
        <Link href={href} className="tv-offer-cta">{cta}<span className="sr-only"> — {c.name[locale]}</span><ArrowUpRight size={16} aria-hidden="true" className="az-flip" /></Link>
      </div>
    </li>)}
  </ul>;
}

/** /logistics/guides and /travel/guides: cards for every guide of one division. */
export function GuideHub({ path }: { path: string }) {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const l = locale;
  const division = path === '/logistics/guides' ? 'logistics' : 'travel';
  const L = labels[division];
  const h = guideHubSeo[path];
  const T = (pair: readonly [string, string, ...string[]]) => (ar ? pair[1] : pair[0]);
  const read = ar ? 'اقرأ الدليل' : 'Read the guide';
  const destinations: [string, GuideCard][] = [
    ...Object.entries(destinationGuides).map(([href, g]): [string, GuideCard] => [href, { name: g.name, lead: g.lead, photo: g.photo }]),
    ...Object.entries(moreDestinations),
  ];
  return <Layout closingCta={division === 'logistics'}>
    <PageHero photo={division === 'logistics' ? 'containerShip' : 'airportHall'} eyebrow={T(L.eyebrow)} title={h.h1[l]} intro={h.intro[l]}
      crumbs={[{ href: '/', label: ar ? 'الرئيسية' : 'Home' }, { href: divisionPath[division], label: T(L.crumb) }, { label: T(L.hub) }]}>
      <Link href={L.cta[2]} className="az-btn az-btn-primary">{T(L.cta)}<ArrowRight size={16} aria-hidden="true" className="az-flip" /></Link>
      <Link href={divisionPath[division]} className="az-btn az-btn-outline-light">{T(L.crumb)}</Link>
    </PageHero>
    {division === 'logistics'
      ? <section className="az-section" aria-labelledby="guides-logistics">
        <div className="az-container">
          <SectionHead eyebrow={T(L.hub)} title={ar ? 'إجابات عملية قبل أن تشحن.' : 'Practical answers before you ship.'} id="guides-logistics"
            text={ar ? 'يشرح كل دليل الخطوات والمستندات ويربطها بالمصادر الرسمية، ثم يقودك إلى الخدمة المناسبة.' : 'Each guide explains the steps and documents, links to the official sources and points to the service that fits.'} />
          <GuideCards cards={Object.entries(logisticsGuides)} cta={read} />
        </div>
      </section>
      : <>
        <section className="az-section tv-offers" aria-labelledby="guides-planning">
          <div className="az-container">
            <SectionHead eyebrow={ar ? 'قبل السفر' : 'Before you travel'} title={ar ? 'أدلة التخطيط.' : 'Planning guides.'} id="guides-planning"
              text={ar ? 'ما تتحقق منه قبل السفر، وما تحتاجه الشركات لسياسة سفر واضحة.' : 'What to check before you fly, and what a company needs for a clear travel policy.'} />
            <GuideCards cards={Object.entries(travelGuides)} cta={read} />
          </div>
        </section>
        <section className="az-section tv-offers tv-countries" aria-labelledby="guides-destinations">
          <div className="az-container">
            <SectionHead eyebrow={ar ? 'أدلة الوجهات' : 'Destination guides'} title={ar ? 'وجهات يخطط فريق السفر رحلاتها.' : 'Places our travel team plans trips to.'} id="guides-destinations"
              text={ar ? 'يشرح كل دليل ما قد تشمله الرحلة والمواسم والمعلومات المطلوبة لإعداد عرض مكتوب.' : 'Each guide covers what a trip can include, the seasons and what to send for a written proposal.'} />
            <GuideCards cards={destinations} cta={read} three />
          </div>
        </section>
      </>}
  </Layout>;
}
