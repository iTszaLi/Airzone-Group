import { Suspense, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Router, useLocation } from 'wouter';
import { LazyMotion, MotionConfig } from 'motion/react';
import { ArrowRight, FileText, Star } from 'lucide-react';
import { useListMyEnquiries } from '@workspace/api-client-react';
import { t } from './lib/i18n';
import { destinationPaths, logisticsContentPaths, pillarPaths, travelServicePaths } from './config/route-paths';
import { lazyPage } from './site/lazy-page';
import { legacyRedirects } from './config/service-catalog';
import { Seo } from './seo/Seo';
import { AnalyticsRuntime, analyticsEvent } from './analytics/runtime';
import { LocaleProvider, Link, useLocale } from './site/locale';
import { Layout } from './components/layout/Layout';
import { PageHero } from './components/ui-kit/Primitives';
import { guideHubs, guidePaths, moreDestinations } from './config/guide-index';
import { SmoothScroll } from './motion/SmoothScroll';
import { useSiteSettings } from './components/ReviewInvitation';
import { HomePage } from './pages/HomePage';

// Every page except the homepage loads on demand (route-level code splitting). See lazy-page.tsx.
const ServicePage = lazyPage(() => import('./pages/LogisticsPages').then(m => m.ServicePage));
const LogisticsHub = lazyPage(() => import('./pages/LogisticsHub').then(m => m.LogisticsHub));
const PillarRoute = lazyPage(() => import('./components/logistics/PillarRoute').then(m => m.PillarRoute));
const AboutPage = lazyPage(() => import('./pages/CompanyPages').then(m => m.AboutPage));
const ContactPage = lazyPage(() => import('./pages/CompanyPages').then(m => m.ContactPage));
const LocationsPage = lazyPage(() => import('./pages/CompanyPages').then(m => m.LocationsPage));
const QuotePage = lazyPage(() => import('./pages/CompanyPages').then(m => m.QuotePage));
const TravelLanding = lazyPage(() => import('./pages/TravelLanding').then(m => m.TravelLanding));
const TravelEnquiryPage = lazyPage(() => import('./pages/TravelLanding').then(m => m.TravelEnquiryPage));
const TrackPage = lazyPage(() => import('./pages/UtilityPages').then(m => m.TrackPage));
const CallbackPage = lazyPage(() => import('./pages/UtilityPages').then(m => m.CallbackPage));
const TravelService = lazyPage(() => import('./pages/TravelPages').then(m => m.TravelService));
const DestinationGuide = lazyPage(() => import('./pages/TravelPages').then(m => m.DestinationGuide));
const Destinations = lazyPage(() => import('./pages/TravelPages').then(m => m.Destinations));
const Privacy = lazyPage(() => import('./pages/LegalPages').then(m => m.Privacy));
const Terms = lazyPage(() => import('./pages/LegalPages').then(m => m.Terms));
const RiyadhOfficePage = lazyPage(() => import('./pages/RiyadhOfficePage').then(m => m.RiyadhOfficePage));
const GuidePage = lazyPage(() => import('./pages/GuidePage').then(m => m.GuidePage));
const GuideHub = lazyPage(() => import('./pages/GuidePage').then(m => m.GuideHub));
const AdminPage = lazyPage(() => import('./pages/StaffPages').then(m => m.AdminPage));
const AuthPage = lazyPage(() => import('./pages/StaffPages').then(m => m.AuthPage));
const MoreDestinationGuide = lazyPage(() => import('./pages/MoreDestinationGuide').then(m => m.MoreDestinationGuide));
const lazyPages = [ServicePage, LogisticsHub, PillarRoute, AboutPage, ContactPage, LocationsPage, QuotePage, TravelLanding, TravelEnquiryPage, TrackPage, CallbackPage, TravelService, DestinationGuide, Destinations, Privacy, Terms, RiyadhOfficePage, GuidePage, GuideHub, MoreDestinationGuide, AdminPage, AuthPage];
const pillarSet = new Set<string>(pillarPaths);
const logisticsContentSet = new Set<string>(logisticsContentPaths);
const travelServiceSet = new Set<string>(travelServicePaths);
const destinationSet = new Set<string>(destinationPaths);
const guideSet = new Set<string>(guidePaths);
import './index.css';
import './styles/airzone.css';

const loadMotionFeatures = () => import('./motion/features').then(m => m.default);

const client = new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false } } });

function trackEvent(event: string, division?: string) {
  // Link interactions are tracked once by the consent-aware delegated listener.
  if (event === 'google_review_click') analyticsEvent(event, { business_division: division || 'group' });
}

function Reviews() {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const settings = useSiteSettings();
  const url = settings.data?.googleReviewUrl;
  return <Layout closingCta={false}>
    <PageHero compact eyebrow={ar ? 'ملاحظات العملاء' : 'Customer feedback'} title={t(locale, 'reviews.title')} intro={t(locale, 'reviews.body')}
      crumbs={[{ href: '/', label: ar ? 'الرئيسية' : 'Home' }, { label: t(locale, 'reviews.title') }]} />
    <section className="az-section-tight"><div className="az-container az-prose">
      {url
        ? <a href={url} className="az-btn az-btn-navy" target="_blank" rel="noreferrer" onClick={() => trackEvent('google_review_click')}>{t(locale, 'common.review')}<Star size={16} aria-hidden="true" /><span className="sr-only">{ar ? ' (يفتح في نافذة جديدة)' : ' (opens in a new tab)'}</span></a>
        : <>
          <p className="az-lead">{ar ? 'أرسل ملاحظاتك عبر نموذج التواصل واختر «موضوع آخر». اذكر مرجع الشحنة أو تواريخ السفر لنتمكن من العثور على الطلب.' : 'Send your feedback through the contact form and choose “Something else”. Include your shipment reference or travel dates so we can find the job.'}</p>
          <p>{ar ? 'لا ننشر تقييمات العملاء على هذا الموقع حالياً. وعندما نفعل ذلك ستكون تقييمات حقيقية تُعرض بإذن أصحابها.' : 'We do not publish customer reviews on this website yet. When we do, they will be genuine and shown with the customer’s permission.'}</p>
        </>}
      <div className="az-inline-actions"><Link href="/contact" className="az-text-link">{t(locale, 'common.contact')}<ArrowRight size={16} aria-hidden="true" className="az-flip" /></Link></div>
    </div></section>
  </Layout>;
}

/** Until articles are published, English visitors get the practical guides that already exist on the site. */
const guides: [href: string, label: string, title: string, text: string][] = [
  ['/logistics/customs-clearance', 'Customs clearance', 'Customs clearance, step by step', 'Who lodges the declaration, which documents are needed and what the authorities decide.'],
  ['/logistics/customs-documentation', 'Customs documents', 'Import and export documents', 'What SABER, SFDA, SASO and other bodies cover, and when they apply.'],
  ['/logistics/air-freight', 'Air freight', 'Planning an air shipment', 'Documents, cargo details and what affects space and timing.'],
  ['/logistics/sea-freight', 'Sea freight', 'Planning a sea shipment', 'Full and shared containers, documents and delivery from the port.'],
  ['/logistics/gcc-transportation', 'GCC transportation', 'Road freight across the GCC', 'Countries served by road and what has to be confirmed for each route.'],
  ['/logistics/warehousing', 'Warehousing', 'Choosing storage', 'Storage types and the details a warehouse needs before it can quote.'],
];

const guidesAr: Record<string, [label: string, title: string, text: string]> = {
  '/logistics/customs-clearance': ['التخليص الجمركي', 'التخليص الجمركي خطوة بخطوة', 'من يقدّم البيان الجمركي، وما المستندات المطلوبة، وما الذي تقرره الجهات المختصة.'],
  '/logistics/customs-documentation': ['المستندات الجمركية', 'مستندات الاستيراد والتصدير', 'ما الذي تغطيه سابر وهيئة الغذاء والدواء وهيئة المواصفات وغيرها، ومتى تنطبق متطلباتها.'],
  '/logistics/air-freight': ['الشحن الجوي', 'التخطيط لشحنة جوية', 'المستندات وتفاصيل البضاعة وما يؤثر في المساحة والمواعيد.'],
  '/logistics/sea-freight': ['الشحن البحري', 'التخطيط لشحنة بحرية', 'الحاويات الكاملة والمشتركة والمستندات والتسليم من الميناء.'],
  '/logistics/gcc-transportation': ['النقل البري الخليجي', 'الشحن البري في دول الخليج', 'الدول التي نصل إليها براً وما يلزم تأكيده لكل مسار.'],
  '/logistics/warehousing': ['التخزين', 'اختيار التخزين المناسب', 'أنواع التخزين والتفاصيل التي يحتاج إليها المستودع قبل تقديم عرض السعر.'],
};

function Insights() {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  return <Layout>
    <PageHero compact eyebrow={ar ? 'إيرزون للخدمات اللوجستية' : 'Airzone Logistics'} title={ar ? 'أدلة لوجستية للشركات في المملكة العربية السعودية' : 'Logistics guides for businesses in Saudi Arabia'}
      intro={ar ? 'نقاط بداية عملية للاستيراد والتصدير ونقل البضائع وتخزينها.' : 'Practical starting points for importing, exporting, moving and storing cargo.'}
      crumbs={[{ href: '/', label: ar ? 'الرئيسية' : 'Home' }, { label: ar ? 'الأدلة اللوجستية' : 'Logistics guides' }]} />
    <section className="az-section-tight" aria-label={ar ? 'الأدلة' : 'Guides'}><div className="az-container">
      <ul className="pk-cards cols-3">{guides.map(([href, ...en]) => { const [label, title, text] = ar ? guidesAr[href] : en; return <li key={href} className="pk-card"><div className="pk-card-body">
        <h2 className="az-guide-title">{title}</h2><p>{text}</p>
        <div className="pk-links"><Link href={href} className="az-text-link">{label}<ArrowRight size={16} aria-hidden="true" className="az-flip" /></Link></div>
      </div></li>; })}</ul>
    </div></section>
  </Layout>;
}

function Portal() {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const enquiries = useListMyEnquiries({ query: { queryKey: ['portal-enquiries'], retry: false } });
  return <Layout closingCta={false}>
    <PageHero compact eyebrow={ar ? 'بوابة العملاء' : 'Client portal'} title={t(locale, 'portal.title')} intro={t(locale, 'portal.signIn')}
      crumbs={[{ href: '/', label: ar ? 'الرئيسية' : 'Home' }, { label: ar ? 'بوابة العملاء' : 'Client portal' }]} />
    <section className="az-section-tight"><div className="az-container az-prose" aria-live="polite">
      {enquiries.isLoading
        ? <p className="az-muted">{ar ? 'جارٍ التحميل…' : 'Loading enquiries…'}</p>
        : enquiries.isError
          ? <><p>{ar ? 'يجري إعداد تسجيل الدخول الآمن للبوابة. تواصل مع فريقنا للحصول على مساعدة بشأن طلبك.' : 'Secure portal sign-in is still being configured. Contact our team for help with your enquiry.'}</p>
              <Link href="/contact" className="az-text-link">{t(locale, 'common.contact')}<ArrowRight size={16} aria-hidden="true" className="az-flip" /></Link></>
          : enquiries.data?.length
            ? <ul className="az-prose-list">{enquiries.data.map(enquiry => <li key={enquiry.id}><FileText size={20} aria-hidden="true" /><span><b dir="ltr">{enquiry.reference}</b><br />{enquiry.status} · {new Date(enquiry.createdAt).toLocaleDateString(ar ? 'ar' : 'en')}</span></li>)}</ul>
            : <p>{ar ? 'لا توجد طلبات مرتبطة ببريدك الموثق.' : 'No enquiries are linked to your verified email.'}</p>}
    </div></section>
  </Layout>;
}

function NotFound() {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  return <Layout closingCta={false}>
    <PageHero compact eyebrow={ar ? 'الصفحة غير موجودة' : 'Page not found'} title={ar ? 'لم نعثر على هذه الصفحة.' : 'We could not find that page.'}
      intro={ar ? 'ربما نُقلت الصفحة أو أن العنوان غير مكتمل.' : 'The page may have moved, or the address may be incomplete.'}
      crumbs={[{ href: '/', label: ar ? 'الرئيسية' : 'Home' }, { label: '404' }]}>
      <Link href="/" className="az-btn az-btn-primary">{ar ? 'العودة إلى الرئيسية' : 'Back to home'}<ArrowRight size={16} aria-hidden="true" className="az-flip" /></Link>
      <Link href="/logistics" className="az-btn az-btn-outline-light">{ar ? 'الخدمات اللوجستية' : 'Logistics services'}</Link>
      <Link href="/contact" className="az-btn az-btn-outline-light">{ar ? 'اتصل بنا' : 'Contact'}</Link>
    </PageHero>
  </Layout>;
}

/** Client-side fallback for consolidated legacy URLs (the server answers with 301s). */
function LegacyRedirect({ to }: { to: string }) {
  const { locale } = useLocale();
  const [, navigate] = useLocation();
  useEffect(() => { navigate(locale === 'ar' ? `/ar${to}` : to, { replace: true }); }, [to, locale, navigate]);
  return null;
}

const barePath = (raw: string) => (raw.split(/[?#]/)[0].replace(/^\/ar(?=\/|$)/, '').replace(/\/+$/, '')) || '/';

/** The on-demand page a path needs, if any (used before hydration and for link prefetching). */
function lazyPageFor(location: string) {
  if (location.startsWith('/sign-in') || location.startsWith('/sign-up')) return AuthPage;
  switch (location) {
    case '/admin': return AdminPage;
    case '/track': return TrackPage;
    case '/contact': return ContactPage;
    case '/callback': return CallbackPage;
    case '/about': return AboutPage;
    case '/locations': return LocationsPage;
    case '/locations/riyadh': return RiyadhOfficePage;
    case '/logistics': return LogisticsHub;
    case '/logistics/request-quote': return QuotePage;
    case '/travel': return TravelLanding;
    case '/travel/enquiry': return TravelEnquiryPage;
    case '/destinations': return Destinations;
    case '/privacy': return Privacy;
    case '/terms': return Terms;
  }
  if (pillarSet.has(location)) return PillarRoute;
  if (logisticsContentSet.has(location)) return ServicePage;
  if (travelServiceSet.has(location)) return TravelService;
  if (destinationSet.has(location)) return DestinationGuide;
  if (location in moreDestinations) return MoreDestinationGuide;
  if (guideSet.has(location)) return GuidePage;
  if (location in guideHubs) return GuideHub;
  return null;
}
export const preloadRoute = (raw: string) => lazyPageFor(barePath(raw))?.preload() ?? Promise.resolve();
export const preloadAll = () => Promise.all(lazyPages.map(p => p.preload()));

/** Start loading a page's code as soon as the visitor shows intent (hover, focus, touch). */
function RoutePrefetch() {
  useEffect(() => {
    const seen = new Set<string>();
    const onIntent = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="/"]');
      const href = a?.getAttribute('href');
      if (!href || seen.has(href)) return;
      seen.add(href);
      void preloadRoute(href);
    };
    document.addEventListener('pointerover', onIntent, { passive: true });
    document.addEventListener('focusin', onIntent);
    document.addEventListener('touchstart', onIntent, { passive: true });
    return () => { document.removeEventListener('pointerover', onIntent); document.removeEventListener('focusin', onIntent); document.removeEventListener('touchstart', onIntent); };
  }, []);
  return null;
}

/**
 * Carries out a press made before the page's code was ready (public/early-clicks.js). It sits next to
 * the page inside the same Suspense boundary, because that is what becomes ready last.
 */
function EarlyPress() {
  // One step later, so a form has first taken over what was already typed into it.
  useEffect(() => {
    const id = window.setTimeout(() => (window as Window & { airzoneReady?: () => void }).airzoneReady?.(), 0);
    return () => window.clearTimeout(id);
  }, []);
  return null;
}

/** Shown only while a not-yet-loaded page's code arrives: the site shell stays in place. */
function RouteFallback() {
  return <Layout closingCta={false}><div className="az-route-wait" aria-busy="true" /></Layout>;
}

function Routes() {
  const [rawLocation] = useLocation();
  const location = barePath(rawLocation);
  if (location.startsWith('/sign-in') || location.startsWith('/sign-up')) return <AuthPage/>;
  if (location === '/admin') return <AdminPage/>;
  if (location === '/track') return <TrackPage/>;
  if (location === '/contact') return <ContactPage/>;
  if (location === '/callback') return <CallbackPage/>;
  if (location === '/reviews') return <Reviews/>;
  if (location === '/insights') return <Insights/>;
  if (location === '/portal') return <Portal/>;
  if (location === '/destinations') return <Destinations/>;
  if (location === '/about') return <AboutPage/>;
  if (location === '/locations') return <LocationsPage/>;
  if (location === '/locations/riyadh') return <RiyadhOfficePage/>;
  if (location === '/privacy') return <Privacy/>;
  if (location === '/terms') return <Terms/>;
  if (location === '/logistics') return <LogisticsHub/>;
  if (location === '/logistics/request-quote') return <QuotePage/>;
  if (location === '/travel') return <TravelLanding/>;
  if (location === '/travel/enquiry') return <TravelEnquiryPage/>;
  if (location in legacyRedirects) return <LegacyRedirect to={legacyRedirects[location]}/>;
  if (pillarSet.has(location)) return <PillarRoute path={location}/>;
  if (logisticsContentSet.has(location)) return <ServicePage path={location}/>;
  if (travelServiceSet.has(location)) return <TravelService path={location}/>;
  if (destinationSet.has(location)) return <DestinationGuide path={location}/>;
  if (location in moreDestinations) return <MoreDestinationGuide path={location}/>;
  if (guideSet.has(location)) return <GuidePage path={location}/>;
  if (location in guideHubs) return <GuideHub path={location}/>;
  if (location === '/') return <HomePage/>;
  return <NotFound/>;
}

function App({ ssrPath }: { ssrPath?: string } = {}) {
  return <QueryClientProvider client={client}>
    <Router ssrPath={ssrPath} base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <LazyMotion features={loadMotionFeatures} strict>
        <MotionConfig reducedMotion="user">
          <LocaleProvider><Seo/><AnalyticsRuntime/><SmoothScroll/><RoutePrefetch/><Suspense fallback={<RouteFallback/>}><Routes/><EarlyPress/></Suspense></LocaleProvider>
        </MotionConfig>
      </LazyMotion>
    </Router>
  </QueryClientProvider>;
}

export default App;
