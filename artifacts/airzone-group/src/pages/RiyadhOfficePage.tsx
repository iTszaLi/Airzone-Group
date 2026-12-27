import { useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { Link, useLocale } from '@/site/locale';
import { Layout } from '@/components/layout/Layout';
import { PageHero, SectionHead } from '@/components/ui-kit/Primitives';
import { businessContacts, whatsappLink } from '@/config/business-contacts';
import { officeMapEmbedUrl, riyadhOffice } from '@/config/office-locations';

type Text = { en: string; ar: string };
// The single source for these is business-contacts.ts.
const phone = businessContacts.travel.phone?.label;
const email = businessContacts.travel.emails[0];
const whatsapp = businessContacts.travel.whatsappNumber;
const t = (en: string, ar: string): Text => ({ en, ar });

const services: [string, Text][] = [
  ['/travel/flights', t('Flight bookings', 'حجز الطيران')],
  ['/travel/hotels', t('Hotel bookings', 'حجز الفنادق')],
  ['/travel/holiday-packages', t('Holiday packages', 'باقات العطلات')],
  ['/travel/international-tours', t('International tours', 'الرحلات الدولية')],
  ['/travel/domestic-tours', t('Trips within Saudi Arabia', 'الرحلات الداخلية في المملكة')],
  ['/travel/airport-transfers', t('Airport transfers', 'التنقل من المطار وإليه')],
  ['/travel/corporate-travel', t('Corporate travel', 'سفر الأعمال')],
  ['/destinations', t('Destination guides', 'أدلة الوجهات')],
];

/** Phone numbers, coordinates, the plus code and the email stay left-to-right inside Arabic sentences. */
const LTR = /(\+966 \d{2} \d{3} \d{4}|\d+\.\d+, \d+\.\d+|MP3H\+FW|Ticketing@airzonetravel\.net)/;
const withLtr = (text: string) => text.split(LTR).map((part, i) => (i % 2 ? <bdi key={i} dir="ltr">{part}</bdi> : part));

/** Questions answered only from the office details on this page (no prices, availability or promises). */
const faqs: { q: Text; a: Text }[] = [
  { q: t('Where is Airzone Travel & Tourism located in Riyadh?', 'أين يقع مكتب إيرزون للسفر والسياحة في الرياض؟'),
    a: t('The office is in the Al Malaz district of Riyadh. The address is Prince Fahad Bin Ibrahim Al Saud, Al Malaz, Riyadh 12642, Saudi Arabia.',
      'يقع المكتب في حي الملز بمدينة الرياض، وعنوانه: الأمير فهد بن إبراهيم آل سعود، الملز، الرياض 12642، المملكة العربية السعودية.') },
  { q: t('What are the office opening hours?', 'ما ساعات عمل المكتب؟'),
    a: t('Saturday to Thursday, 9:00 am to 6:00 pm. The office is closed on Friday. Hours can change during Ramadan and public holidays, so please call before visiting.',
      'من السبت إلى الخميس، من 9:00 صباحاً حتى 6:00 مساءً، والمكتب مغلق يوم الجمعة. قد تتغير ساعات العمل في رمضان والإجازات الرسمية، لذا يُفضَّل الاتصال قبل الزيارة.') },
  { q: t('How can I contact the Riyadh office?', 'كيف أتواصل مع مكتب الرياض؟'),
    a: t(`Call ${phone}, email ${email}, send a WhatsApp message to ${whatsapp}, or use the online travel enquiry form.`,
      `اتصل على ${phone}، أو راسلنا على ${email}، أو أرسل رسالة واتساب إلى ${whatsapp}، أو استخدم نموذج استفسار السفر على الموقع.`) },
  { q: t('How do I get directions to the office?', 'كيف أصل إلى المكتب؟'),
    a: t('Open the "AirZone Travel & Tourism" listing on Google Maps from the directions button on this page. The office coordinates are 24.6536512, 46.7298481 (plus code MP3H+FW, Al Malaz, Riyadh).',
      'افتح موقع المكتب على خرائط Google من زر الاتجاهات في هذه الصفحة. إحداثيات المكتب 24.6536512, 46.7298481 (رمز الموقع MP3H+FW، الملز، الرياض).') },
  { q: t('What does the Riyadh office help with?', 'بماذا يساعد مكتب الرياض؟'),
    a: t('Flights, hotels, holiday packages, international and domestic trips, airport transfers and corporate travel. The team sends a written proposal, and nothing is booked until you approve it.',
      'الطيران والفنادق وباقات العطلات والرحلات الدولية والداخلية والتنقل من المطار وإليه وسفر الأعمال. يرسل الفريق عرضاً مكتوباً، ولا يُحجز شيء قبل موافقتك.') },
  { q: t('Do I need to visit the office to book a trip?', 'هل يلزم أن أزور المكتب لحجز رحلة؟'),
    a: t('No. Most requests are handled by phone, email, WhatsApp or the online enquiry form. Visiting is useful if you prefer to talk through a trip in person.',
      'لا. تُنجز معظم الطلبات عبر الهاتف أو البريد الإلكتروني أو واتساب أو نموذج الاستفسار على الموقع، والزيارة مفيدة إن كنت تفضّل مناقشة رحلتك وجهاً لوجه.') },
  { q: t('Is Airzone Travel & Tourism part of Airzone Group?', 'هل إيرزون للسفر والسياحة جزء من مجموعة إيرزون؟'),
    a: t('Yes. Airzone Travel & Tourism is the travel business of Airzone Group. The group’s logistics business, Airzone Logistics, has its own team and contact details.',
      'نعم. إيرزون للسفر والسياحة هي نشاط السفر في مجموعة إيرزون، أما نشاط الخدمات اللوجستية في المجموعة، إيرزون للخدمات اللوجستية، فله فريق وبيانات تواصل مستقلة.') },
];

/** Map preview that loads Google Maps only when the visitor asks for it (no third-party request before that). */
function OfficeMap({ locale }: { locale: 'en' | 'ar' }) {
  const [show, setShow] = useState(false);
  const T = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  return <div className="az-office-map">
    {show
      ? <iframe src={officeMapEmbedUrl(locale)} title={T('Map: Airzone Travel & Tourism, Al Malaz, Riyadh', 'خريطة: إيرزون للسفر والسياحة، الملز، الرياض')} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
      : <div className="az-office-map-preview">
        <MapPin size={34} aria-hidden="true" />
        <p><b>{T('Al Malaz, Riyadh', 'الملز، الرياض')}</b><span dir="ltr">{riyadhOffice.geo.latitude}, {riyadhOffice.geo.longitude}</span></p>
        <button type="button" className="az-btn az-btn-navy az-btn-sm" onClick={() => setShow(true)}>{T('Show the map', 'اعرض الخريطة')}</button>
        <small>{T('The map is provided by Google and loads when you select it.', 'الخريطة مقدّمة من Google وتُحمَّل عند اختيارها.')}</small>
      </div>}
  </div>;
}

/** /locations/riyadh: the Riyadh office of Airzone Travel & Tourism (Airzone Group). */
export function RiyadhOfficePage() {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const T = (en: string, a: string) => (ar ? a : en);
  const c = riyadhOffice.contact;
  const wa = whatsappLink(c, locale);
  const directions = <a href={riyadhOffice.mapsListingUrl} className="az-btn az-btn-primary" target="_blank" rel="noopener noreferrer">
    <Navigation size={16} aria-hidden="true" />{T('Get directions', 'احصل على الاتجاهات')}<span className="sr-only">{T(' on Google Maps (opens in a new tab)', ' عبر خرائط Google (يفتح في نافذة جديدة)')}</span></a>;
  return <Layout closingCta={false}>
    <PageHero compact photo="riyadh" eyebrow={T('Airzone Group · Riyadh office', 'مجموعة إيرزون · مكتب الرياض')}
      title={T('Airzone Travel & Tourism in Riyadh', 'إيرزون للسفر والسياحة في الرياض')}
      intro={withLtr(T(`Airzone Travel & Tourism, the travel business of Airzone Group, has its office in Al Malaz, Riyadh. Visit Saturday to Thursday from 9:00 am to 6:00 pm, call ${phone}, or send a travel enquiry online.`,
        `يقع مكتب إيرزون للسفر والسياحة، نشاط السفر في مجموعة إيرزون، في حي الملز بالرياض. تفضّل بزيارتنا من السبت إلى الخميس من 9:00 صباحاً حتى 6:00 مساءً، أو اتصل على ${phone}، أو أرسل استفسار سفر عبر الموقع.`))}
      crumbs={[{ href: '/', label: T('Home', 'الرئيسية') }, { href: '/locations', label: T('Service locations', 'مواقع الخدمة') }, { label: T('Riyadh office', 'مكتب الرياض') }]}>
      {directions}
      {c.phone && <a href={c.phone.href} className="az-btn az-btn-outline-light"><Phone size={16} aria-hidden="true" />{T('Call the office', 'اتصل بالمكتب')}</a>}
    </PageHero>

    <section className="az-section" aria-labelledby="office-details">
      <div className="az-container az-office-grid">
        <div className="az-card az-office-card">
          <h2 id="office-details">{T('Office details', 'بيانات المكتب')}</h2>
          <ul className="az-contact-list">
            <li><MapPin size={18} aria-hidden="true" /><span><b>{T('Address', 'العنوان')}</b>
              {ar && <span className="az-office-line">{riyadhOffice.addressAr}</span>}
              {c.officeAddress && <address dir="ltr" lang="en">{c.officeAddress}</address>}</span></li>
            <li><Clock size={18} aria-hidden="true" /><span><b>{T('Opening hours', 'ساعات العمل')}</b>
              <span className="az-office-line">{riyadhOffice.hoursText[locale]}</span>
              <span className="az-office-line">{T('Friday: closed', 'الجمعة: مغلق')}</span>
              <small className="az-muted">{T('As listed on Google Maps. Hours can change during Ramadan and public holidays, so please call before visiting.', 'كما تظهر في خرائط Google. قد تتغير ساعات العمل في رمضان والإجازات الرسمية، لذا يُفضَّل الاتصال قبل الزيارة.')}</small></span></li>
            {c.phone && <li><Phone size={18} aria-hidden="true" /><span><b>{T('Phone', 'الهاتف')}</b><a href={c.phone.href} dir="ltr">{c.phone.label}</a></span></li>}
            {c.emails.map(e => <li key={e}><Mail size={18} aria-hidden="true" /><span><b>{T('Email', 'البريد الإلكتروني')}</b><a href={`mailto:${e}`} dir="ltr">{e}</a></span></li>)}
            {wa && <li><MessageCircle size={18} aria-hidden="true" /><span><b>{T('WhatsApp', 'واتساب')}</b><a href={wa} target="_blank" rel="noopener noreferrer" dir="ltr">{c.whatsappNumber}</a></span></li>}
          </ul>
          <p className="az-muted">{ar
            ? <>يظهر المكتب في خرائط Google باسم <span lang="en" dir="ltr">{riyadhOffice.listingName}</span>.</>
            : <>On Google Maps the office is listed as “{riyadhOffice.listingName}”.</>}</p>
          <div className="az-inline-actions">
            {directions}
            <Link href="/travel/enquiry" className="az-btn az-btn-outline">{T('Send a travel enquiry', 'أرسل استفسار سفر')}<ArrowRight size={16} aria-hidden="true" className="az-flip" /></Link>
          </div>
        </div>
        <OfficeMap locale={locale} />
      </div>
    </section>

    <section className="az-section-tight" aria-labelledby="office-services">
      <div className="az-container">
        <SectionHead eyebrow={T('Airzone Travel & Tourism', 'إيرزون للسفر والسياحة')} id="office-services"
          title={T('What can the Riyadh office help with?', 'بماذا يساعدك مكتب الرياض؟')}
          text={T('The Riyadh team plans trips for people travelling from Saudi Arabia, from a single flight to a full holiday or a company trip. This office handles travel only; logistics enquiries go to the Airzone Logistics team.',
            'يخطط فريق الرياض الرحلات للمسافرين من المملكة، من رحلة طيران واحدة إلى عطلة كاملة أو رحلة عمل لشركة. يختص هذا المكتب بالسفر فقط، أما استفسارات الخدمات اللوجستية فيتولاها فريق إيرزون للخدمات اللوجستية.')} />
        <ul className="az-link-tiles">
          {services.map(([href, label]) => <li key={href}><Link href={href}><span>{label[locale]}</span><ArrowUpRight size={16} aria-hidden="true" className="az-flip" /></Link></li>)}
        </ul>
      </div>
    </section>

    <section className="az-section-tight svc-sec" aria-labelledby="office-faq">
      <div className="az-container svc-faq-wrap">
        <h2 id="office-faq">{T('Questions about the Riyadh office', 'أسئلة عن مكتب الرياض')}</h2>
        <div className="svc-faq">{faqs.map(f => <details key={f.q.en}>
          <summary><span>{f.q[locale]}</span><ChevronDown size={18} aria-hidden="true" /></summary>
          <p>{withLtr(f.a[locale])}</p>
        </details>)}</div>
      </div>
    </section>

    <section className="az-section-tight az-travel-more" aria-labelledby="office-more">
      <div className="az-container">
        <h2 id="office-more">{T('More about Airzone Group', 'المزيد عن مجموعة إيرزون')}</h2>
        <ul className="az-link-tiles">
          {([['/about', T('About Airzone Group', 'عن مجموعة إيرزون')], ['/travel', T('Airzone Travel & Tourism', 'إيرزون للسفر والسياحة')], ['/contact', T('Contact us', 'اتصل بنا')], ['/locations', T('All service locations', 'جميع مواقع الخدمة')], ['/logistics', T('Airzone Logistics', 'إيرزون للخدمات اللوجستية')]] as [string, string][])
            .map(([href, label]) => <li key={href}><Link href={href}><span>{label}</span><ArrowUpRight size={16} aria-hidden="true" className="az-flip" /></Link></li>)}
        </ul>
      </div>
    </section>
  </Layout>;
}
