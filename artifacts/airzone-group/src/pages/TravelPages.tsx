import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { PageHero, PhotoImg, SectionHead } from '@/components/ui-kit/Primitives';
import { moreDestinations } from '@/config/guide-index';
import { travelOverviewAr } from '@/config/page-localization';
import { travelCountries, travelOffers } from '@/config/travel-content';
import { destinationGuides } from '@/config/travel-destinations';
import { travelLinkNamesAr, travelOverview } from '@/config/travel-overview';
import { Link, useLocale } from '@/site/locale';
import { TravelServicePage } from './TravelServicePage';

/** Travel & Tourism service pages: copy from travelOverview / travelOverviewAr, layout in TravelServicePage. */
export function TravelService({ path }: { path: string }) {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const d = ar ? (travelOverviewAr[path] ?? travelOverview[path]) : travelOverview[path];
  const related = Object.keys(travelOverview).filter(p => p !== '/travel' && p !== path).map(p => ({
    href: p, label: ar ? (travelLinkNamesAr[p] ?? travelOverviewAr[p]?.[0] ?? travelOverview[p][0]) : travelOverview[p][0],
  }));
  // Holiday pages also point to the destination guides.
  if (path === '/travel/holiday-packages' || path === '/travel/international-tours') related.push(...Object.entries(destinationGuides).map(([href, g]) => ({ href, label: g.name[ar ? 'ar' : 'en'] })));
  return <TravelServicePage path={path} copy={{ title: d[0], lead: d[1], text: d[2] }} related={related} />;
}

/** Destination guides (/destinations/*): content from config/travel-destinations.ts, layout shared with the travel service pages. */
export function DestinationGuide({ path }: { path: string }) {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const g = destinationGuides[path];
  const l = ar ? 'ar' : 'en';
  const related = [
    ...Object.entries(destinationGuides).filter(([p]) => p !== path).map(([href, d]) => ({ href, label: d.name[l] })),
    ...['/travel/holiday-packages', '/travel/international-tours', '/travel/flights', '/travel/hotels'].map(href => ({ href, label: ar ? (travelLinkNamesAr[href] ?? travelOverview[href][0]) : travelOverview[href][0] })),
  ];
  return <TravelServicePage path={path} copy={{ title: g.name[l], lead: g.lead[l], text: g.text[l] }} related={related} parent={{ href: '/destinations', label: ar ? 'الوجهات' : 'Destinations' }} />;
}

export function Destinations() {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const T = (en: string, a: string) => (ar ? a : en);
  const l = ar ? 'ar' : 'en';
  const steps = [T('Share your destination', 'شارك وجهتك'), T('Tell us what you need', 'أخبرنا بما تحتاجه'), T('Plan with our team', 'خطط مع فريقنا')];
  return <Layout closingCta={false}>
    <PageHero photo="maldivesVillas" eyebrow={T('Airzone Travel & Tourism', 'إيرزون للسفر والسياحة')} title={T('Where will you go next?', 'إلى أين ستسافر تالياً؟')}
      intro={T('Start with a place in mind, or tell us the kind of journey you want to take.', 'ابدأ بمكان في ذهنك، أو أخبرنا بنوع الرحلة التي ترغب بها.')}
      crumbs={[{ href: '/', label: T('Home', 'الرئيسية') }, { href: '/travel', label: T('Travel & tourism', 'السفر والسياحة') }, { label: T('Destinations', 'الوجهات') }]}>
      <Link href="/travel/enquiry" className="az-btn az-btn-primary">{T('Plan your journey', 'خطط لرحلتك')}<ArrowRight size={16} aria-hidden="true" className="az-flip" /></Link>
      <Link href="/travel" className="az-btn az-btn-outline-light">{T('Travel services', 'خدمات السفر')}</Link>
    </PageHero>
    <section className="az-section" aria-labelledby="dest-start">
      <div className="az-container az-split">
        <SectionHead eyebrow={T('A personal starting point', 'بداية شخصية')} title={T('Every itinerary begins with a conversation.', 'كل برنامج سفر يبدأ بحوار.')} id="dest-start" />
        <div className="az-split-body" data-reveal>
          <p className="az-lead">{T('Tell us where you would like to go, when you are thinking of travelling, and what matters most. Our team can help you explore the next steps.', 'أخبرنا إلى أين تود الذهاب، ومتى تفكر بالسفر، وما الأهم بالنسبة لك. يساعدك فريقنا على استكشاف الخطوات التالية.')}</p>
          <ol className="az-step-list">{steps.map((s, i) => <li key={s}><b aria-hidden="true">{i + 1}</b><span>{s}</span></li>)}</ol>
          <Link href="/travel/enquiry" className="az-text-link">{T('Start planning', 'ابدأ التخطيط')}<ArrowRight size={16} aria-hidden="true" className="az-flip" /></Link>
        </div>
      </div>
    </section>
    <section className="az-section tv-offers" aria-labelledby="dest-guides">
      <div className="az-container">
        <SectionHead eyebrow={T('Destination guides', 'أدلة الوجهات')} title={T('Places our travel team plans trips to.', 'وجهات يخطط فريق السفر رحلاتها.')} id="dest-guides"
          text={T('Each guide covers what a trip can include, the seasons and what to send for a written proposal.', 'يشرح كل دليل ما قد تشمله الرحلة والمواسم والمعلومات المطلوبة لإعداد عرض مكتوب.')} />
        <ul className="tv-offer-grid is-three" data-stagger>
          {Object.entries(destinationGuides).map(([href, g]) => { const nights = travelOffers.find(o => o.id === g.offer)?.nights[l]; return <li key={href} className="tv-offer">
            <div className="tv-offer-media"><PhotoImg photo={g.photo} sizes="(min-width: 1100px) 33vw, (min-width: 700px) 50vw, 82vw" />{nights && <span className="tv-offer-length">{nights}</span>}</div>
            <div className="tv-offer-body">
              <h3>{g.name[l]}</h3>
              <p>{g.lead[l]}</p>
              <Link href={href} className="tv-offer-cta">{T('Read the guide', 'اقرأ الدليل')}<span className="sr-only"> — {g.name[l]}</span><ArrowUpRight size={16} aria-hidden="true" className="az-flip" /></Link>
            </div>
          </li>; })}
        </ul>
        <p className="tv-note">{T('Popular requests also include Georgia, Italy, Japan, Switzerland and the UAE. Trip lengths are suggestions; plans depend on the season and availability.', 'من الطلبات الشائعة أيضاً جورجيا وإيطاليا واليابان وسويسرا والإمارات. مدد الرحلات مقترحة، وتعتمد الخطط على الموسم والتوفر.')}</p>
      </div>
    </section>
    <section className="az-section tv-offers" aria-labelledby="dest-more-guides">
      <div className="az-container">
        <SectionHead eyebrow={T('More destination guides', 'أدلة وجهات أخرى')} title={T('From the Caucasus and Europe to Asia and Egypt.', 'من القوقاز وأوروبا إلى آسيا ومصر.')} id="dest-more-guides"
          text={T('Guides to more places the travel team plans trips to: what a trip can include, the seasons and what to send.', 'أدلة لوجهات أخرى يخطط فريق السفر رحلاتها: ما قد تشمله الرحلة والمواسم والمعلومات المطلوبة.')} />
        <ul className="tv-offer-grid is-three" data-stagger>
          {Object.entries(moreDestinations).map(([href, g]) => <li key={href} className="tv-offer">
            <div className="tv-offer-media"><PhotoImg photo={g.photo} sizes="(min-width: 1100px) 33vw, (min-width: 700px) 50vw, 82vw" /></div>
            <div className="tv-offer-body">
              <h3>{g.name[l]}</h3>
              <p>{g.lead[l]}</p>
              <Link href={href} className="tv-offer-cta">{T('Read the guide', 'اقرأ الدليل')}<span className="sr-only"> — {g.name[l]}</span><ArrowUpRight size={16} aria-hidden="true" className="az-flip" /></Link>
            </div>
          </li>)}
        </ul>
        <p className="tv-note"><Link href="/travel/guides/international-travel-checklist">{T('Before you fly, read the international travel checklist.', 'قبل السفر، اطّلع على قائمة التحقق للسفر الدولي.')}</Link></p>
      </div>
    </section>
    <section className="az-section tv-offers tv-countries" aria-labelledby="dest-countries">
      <div className="az-container">
        <SectionHead eyebrow={T('Popular countries', 'دول شائعة')} title={T('Countries to plan your next trip around.', 'دول تخطط حولها لرحلتك القادمة.')} id="dest-countries"
          text={T('Tell us which country interests you, and our team will help plan the flights, stays and experiences.', 'أخبرنا بالدولة التي تهمك، وسيساعدك فريقنا في التخطيط للطيران والإقامة والتجارب.')} />
        <ul className="tv-offer-grid is-five" data-stagger>
          {travelCountries.map(c => { const [name, brief] = c[l]; return <li key={c.id} className="tv-offer">
            <div className="tv-offer-media"><PhotoImg photo={c.photo} sizes="(min-width: 1201px) 20vw, (min-width: 1101px) 25vw, (min-width: 641px) 50vw, 80vw" /></div>
            <div className="tv-offer-body">
              <h3>{name}</h3>
              <p>{brief}</p>
              <Link href={`/travel/enquiry?destination=${encodeURIComponent(c.enquiry)}`} className="tv-offer-cta">{T('Plan a trip', 'خطط لرحلة')}<span className="sr-only"> — {name}</span><ArrowUpRight size={16} aria-hidden="true" className="az-flip" /></Link>
            </div>
          </li>; })}
        </ul>
      </div>
    </section>
  </Layout>;
}
