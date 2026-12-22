import type { PhotoKey } from './photography';

/**
 * Light index of the guide pages added on 4 Nov 2026 (master SEO brief): paths, names, one-line leads and
 * photos. The router, the hubs and the "Related guides" links read this file only; the page copy lives in
 * config/guides.ts and config/travel-destinations-more.ts (loaded with the page), which check their keys
 * against these lists at build time.
 *
 * Logistics and travel guides are kept apart: logistics guides link only to logistics pages and travel
 * guides only to travel pages. Topics cover common visitor questions
 * where the existing pages had no matching content.
 */
type Text = { en: string; ar: string };
export type GuideCard = { name: Text; lead: Text; photo: PhotoKey };

const t = (en: string, ar: string): Text => ({ en, ar });

export const logisticsGuides: Record<string, GuideCard> = {
  '/logistics/guides/air-freight-vs-sea-freight': {
    name: t('Air freight vs sea freight', 'الشحن الجوي أم البحري'),
    lead: t('How cost, speed, cargo and documents decide the mode for shipments to and from Saudi Arabia.', 'كيف تحدد التكلفة والسرعة ونوع البضاعة والمستندات وسيلة الشحن من المملكة وإليها.'),
    photo: 'airCargoLoader',
  },
  '/logistics/guides/incoterms': {
    name: t('Incoterms® 2020 for Saudi importers', 'قواعد إنكوترمز 2020 للمستوردين في السعودية'),
    lead: t('What EXW, FOB, CIF, DAP and DDP mean for costs, risk and customs when goods come to Saudi Arabia.', 'ماذا تعني EXW وFOB وCIF وDAP وDDP للتكاليف والمخاطر والجمارك عند الاستيراد إلى المملكة.'),
    photo: 'portCranes',
  },
  '/logistics/guides/shipping-from-china-to-saudi-arabia': {
    name: t('Shipping from China to Saudi Arabia', 'الشحن من الصين إلى السعودية'),
    lead: t('The steps from supplier to delivery: mode, Incoterms, documents, product compliance and customs.', 'الخطوات من المورد حتى التسليم: وسيلة الشحن وشروط التسليم والمستندات ومطابقة المنتجات والجمارك.'),
    photo: 'containerShip',
  },
  '/logistics/guides/shipping-from-uae-to-saudi-arabia': {
    name: t('Shipping from the UAE to Saudi Arabia', 'الشحن من الإمارات إلى السعودية'),
    lead: t('Road freight across the Al Batha border: truck options, documents and customs on both sides.', 'الشحن البري عبر منفذ البطحاء: خيارات الشاحنات والمستندات والإجراءات الجمركية في الجانبين.'),
    photo: 'truckDesert',
  },
};

export const travelGuides: Record<string, GuideCard> = {
  '/travel/guides/international-travel-checklist': {
    name: t('International travel checklist', 'قائمة التحقق للسفر الدولي'),
    lead: t('Documents and bookings to check before you fly from Saudi Arabia.', 'المستندات والحجوزات التي تراجعها قبل السفر من المملكة.'),
    photo: 'airportHall',
  },
  '/travel/guides/corporate-travel-policy': {
    name: t('Writing a corporate travel policy', 'إعداد سياسة سفر للشركات'),
    lead: t('What a company travel policy should cover, with a checklist for Saudi businesses.', 'ما يجب أن تغطيه سياسة السفر في الشركة، مع قائمة تحقق للمنشآت في المملكة.'),
    photo: 'riyadh',
  },
};

/** Destination guides for places the travel team confirmed on 4 Nov 2026 (copy in config/travel-destinations-more.ts).
 * `text` is the short planning line under the hero, as in config/travel-destinations.ts. */
export const moreDestinations: Record<string, GuideCard & { text: Text }> = {
  '/destinations/georgia': {
    name: t('Georgia', 'جورجيا'),
    lead: t('Tbilisi, the Caucasus mountains and Batumi on the Black Sea.', 'تبليسي وجبال القوقاز وباتومي على البحر الأسود.'),
    photo: 'georgia',
    text: t('Tell us how many nights you have and whether you prefer the city, the mountains or the sea, and the team suggests a route.', 'أخبرنا بعدد الليالي المتاحة وهل تفضّل المدينة أم الجبال أم البحر، ويقترح الفريق مساراً مناسباً.'),
  },
  '/destinations/azerbaijan': {
    name: t('Azerbaijan', 'أذربيجان'),
    lead: t('Baku’s old and new city, with the mountains of Gabala and Shahdag.', 'باكو بمدينتيها القديمة والحديثة، مع جبال قبالة وشاهداغ.'),
    photo: 'baku',
    text: t('Tell us how many nights you have, and the team suggests how to divide them between Baku and the mountains.', 'أخبرنا بعدد الليالي المتاحة، ويقترح الفريق كيف توزَّع بين باكو والجبال.'),
  },
  '/destinations/switzerland': {
    name: t('Switzerland', 'سويسرا'),
    lead: t('Lakes, mountain villages and scenic trains, from Zurich to Interlaken.', 'بحيرات وقرى جبلية وقطارات ذات مناظر خلابة، من زيورخ إلى إنترلاكن.'),
    photo: 'matterhorn',
    text: t('Tell us your dates and pace, and the team suggests a route between the lakes and the mountains, by train or by car.', 'أخبرنا بتواريخك ووتيرتك، ويقترح الفريق مساراً بين البحيرات والجبال بالقطار أو بالسيارة.'),
  },
  '/destinations/london': {
    name: t('London', 'لندن'),
    lead: t('Landmarks, parks, museums and shopping, with day trips beyond the city.', 'معالم وحدائق ومتاحف وتسوق، مع رحلات يومية خارج المدينة.'),
    photo: 'london',
    text: t('Tell us who is travelling and what you enjoy, and the team suggests where to stay and how to plan your days.', 'أخبرنا بمن سيسافر وما تستمتع به، ويقترح الفريق مكان الإقامة وكيف تخطط لأيامك.'),
  },
  '/destinations/thailand': {
    name: t('Thailand', 'تايلاند'),
    lead: t('Bangkok, then islands and beaches such as Phuket and Krabi.', 'بانكوك ثم الجزر والشواطئ مثل بوكيت وكرابي.'),
    photo: 'thailand',
    text: t('Tell us how many days you have, and the team suggests how to split them between Bangkok and the islands.', 'أخبرنا بعدد الأيام المتاحة، ويقترح الفريق كيف توزَّع بين بانكوك والجزر.'),
  },
  '/destinations/malaysia': {
    name: t('Malaysia', 'ماليزيا'),
    lead: t('Kuala Lumpur, the Genting and Cameron highlands, and Langkawi.', 'كوالالمبور ومرتفعات جنتنج وكاميرون وجزيرة لنكاوي.'),
    photo: 'kualaLumpur',
    text: t('Tell us how many nights you have, and the team suggests how to combine the city, the highlands and the islands.', 'أخبرنا بعدد الليالي المتاحة، ويقترح الفريق كيف تجمع بين المدينة والمرتفعات والجزر.'),
  },
  '/destinations/singapore': {
    name: t('Singapore', 'سنغافورة'),
    lead: t('A compact city break of gardens, waterfront and family attractions.', 'عطلة قصيرة في مدينة مدمجة بحدائقها وواجهتها البحرية ومعالمها العائلية.'),
    photo: 'singapore',
    text: t('Tell us whether Singapore is the whole trip or a stop on the way, and the team plans the nights around it.', 'أخبرنا إن كانت سنغافورة وجهة الرحلة كلها أم محطة في الطريق، ويخطط الفريق الليالي على هذا الأساس.'),
  },
  '/destinations/egypt': {
    name: t('Egypt', 'مصر'),
    lead: t('Cairo and Giza, a Nile journey, and the Red Sea at Sharm El Sheikh.', 'القاهرة والجيزة ورحلة في النيل والبحر الأحمر في شرم الشيخ.'),
    photo: 'giza',
    text: t('Tell us what you want to see, and the team suggests how to combine Cairo, the Nile and the Red Sea.', 'أخبرنا بما تود رؤيته، ويقترح الفريق كيف تجمع بين القاهرة والنيل والبحر الأحمر.'),
  },
  '/destinations/india': {
    name: t('India', 'الهند'),
    lead: t('Delhi, Agra and Jaipur, or the backwaters and hills of Kerala.', 'دلهي وأغرا وجايبور، أو بحيرات كيرالا الداخلية ومرتفعاتها.'),
    photo: 'tajMahal',
    text: t('Tell us which region interests you, and the team suggests a route that fits your dates.', 'أخبرنا بالمنطقة التي تهمك، ويقترح الفريق مساراً يناسب تواريخك.'),
  },
};

/** Guide hubs and their division. */
export const guideHubs = { '/logistics/guides': 'logistics', '/travel/guides': 'travel' } as const;

/** Every new path, for the router. */
export const guidePaths = [...Object.keys(logisticsGuides), ...Object.keys(travelGuides)];

const L = Object.keys(logisticsGuides);
const [airSea, incoterms, china, uae] = L;
const [checklist, policy] = Object.keys(travelGuides);
const newDestinations = Object.keys(moreDestinations);

/**
 * "Related guides" added to existing pages (a new section at the end of the page; nothing existing changes).
 * Logistics pages list logistics guides only, travel pages travel guides only.
 */
export const relatedGuides: Record<string, string[]> = {
  '/logistics': ['/logistics/guides', ...L],
  '/logistics/air-freight': [airSea, incoterms, china],
  '/logistics/sea-freight': [airSea, incoterms, china],
  '/logistics/freight-forwarding': [airSea, incoterms, china, uae],
  '/logistics/import-export': [incoterms, china, uae],
  '/logistics/customs-clearance': [incoterms, china, uae],
  '/logistics/customs-documentation': [incoterms, china],
  '/logistics/gcc-transportation': [uae],
  '/logistics/transportation': [uae],
  '/travel': ['/travel/guides', checklist, policy],
  '/travel/flights': [checklist],
  '/travel/corporate-travel': [policy, checklist],
  '/travel/holiday-packages': [checklist, ...newDestinations],
  '/travel/international-tours': [checklist, ...newDestinations],
  '/destinations/turkiye': [checklist, ...newDestinations],
  '/destinations/maldives': [checklist, ...newDestinations],
  '/destinations/bali': [checklist, ...newDestinations],
};

const hubNames: Record<string, Text> = {
  '/logistics/guides': t('All logistics guides', 'جميع أدلة الخدمات اللوجستية'),
  '/travel/guides': t('All travel guides', 'جميع أدلة السفر'),
};

/** Visible name of any guide path (hubs included). */
export function guideName(path: string): Text | undefined {
  return hubNames[path] ?? logisticsGuides[path]?.name ?? travelGuides[path]?.name ?? moreDestinations[path]?.name;
}
