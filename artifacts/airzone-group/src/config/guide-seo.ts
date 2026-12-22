/**
 * Visible H1, search title, description and date of the guide pages added on 4 Nov 2026 (config/guide-index.ts).
 * Kept apart from the page copy (config/guides.ts, config/travel-destinations-more.ts) so the SEO map
 * (seo/site.ts, also loaded in the browser) does not download every guide's text.
 */
type Text = { en: string; ar: string };
export type GuideMeta = { h1: Text; seo: { title: Text; description: Text }; updated: string };

const t = (en: string, ar: string): Text => ({ en, ar });
const updated = '2026-11-04';

/** Logistics and travel guides (/logistics/guides/*, /travel/guides/*). */
export const guideMeta: Record<string, GuideMeta> = {
  '/logistics/guides/air-freight-vs-sea-freight': {
    h1: t('Air freight vs sea freight: how to choose for Saudi Arabia', 'الشحن الجوي أم الشحن البحري: كيف تختار لشحناتك في السعودية'),
    seo: {
      title: t('Air Freight vs Sea Freight to Saudi Arabia | Airzone', 'الشحن الجوي أم البحري إلى السعودية؟ دليل المقارنة | إيرزون'),
      description: t('Air or sea freight for Saudi Arabia: compare speed, cost, volumetric weight, cargo limits and documents, with a quick checklist to choose the right mode.', 'الشحن الجوي أم البحري للمملكة: مقارنة السرعة والتكلفة والوزن الحجمي وحدود البضائع والمستندات، مع قائمة سريعة لاختيار الوسيلة المناسبة.'),
    },
    updated,
  },
  '/logistics/guides/incoterms': {
    h1: t('Incoterms® 2020 explained for importers in Saudi Arabia', 'شرح قواعد إنكوترمز 2020 للمستوردين في السعودية'),
    seo: {
      title: t('Incoterms 2020 Explained for Saudi Importers | Airzone', 'شرح قواعد إنكوترمز 2020 للمستوردين في السعودية | إيرزون'),
      description: t('EXW, FCA, FOB, CIF, DAP and DDP explained for imports into Saudi Arabia: who pays freight, insurance, duty and VAT, where risk passes and how to choose.', 'شرح قواعد EXW وFCA وFOB وCIF وDAP وDDP للاستيراد إلى المملكة: من يدفع الشحن والتأمين والرسوم والضريبة، وأين تنتقل المخاطر، وكيف تختار.'),
    },
    updated,
  },
  '/logistics/guides/shipping-from-china-to-saudi-arabia': {
    h1: t('Shipping from China to Saudi Arabia: a step-by-step guide', 'الشحن من الصين إلى السعودية: دليل خطوة بخطوة'),
    seo: {
      title: t('Shipping from China to Saudi Arabia: Step by Step | Airzone', 'الشحن من الصين إلى السعودية: دليل الخطوات | إيرزون'),
      description: t('How to ship from China to Saudi Arabia: sea or air, Incoterms, documents, SABER certificates and the Fasah customs declaration, plus the usual causes of delay.', 'كيف تشحن من الصين إلى السعودية: بحراً أو جواً، وشروط التسليم والمستندات وشهادات سابر والبيان الجمركي عبر فسح، وأسباب التأخير المعتادة.'),
    },
    updated,
  },
  '/logistics/guides/shipping-from-uae-to-saudi-arabia': {
    h1: t('Shipping from the UAE to Saudi Arabia by road', 'الشحن البري من الإمارات إلى السعودية'),
    seo: {
      title: t('Shipping from UAE to Saudi Arabia by Road | Airzone', 'الشحن البري من الإمارات إلى السعودية | إيرزون'),
      description: t('Road freight from the UAE to Saudi Arabia via the Al Batha border: truck types, documents, GCC origin rules and the customs steps on both sides.', 'الشحن البري من الإمارات إلى المملكة عبر منفذ البطحاء: أنواع الشاحنات والمستندات وقواعد المنشأ الخليجي والخطوات الجمركية في الجانبين.'),
    },
    updated,
  },
  '/travel/guides/international-travel-checklist': {
    h1: t('International travel checklist for travellers from Saudi Arabia', 'قائمة التحقق للسفر الدولي من المملكة العربية السعودية'),
    seo: {
      title: t('International Travel Checklist from Saudi Arabia | Airzone', 'قائمة التحقق للسفر الدولي من السعودية | إيرزون'),
      description: t('Before you fly from Saudi Arabia: passport validity, visas, exit and re-entry visas for residents, insurance and bookings, with a timeline of what to check.', 'قبل السفر من المملكة: صلاحية الجواز والتأشيرات وتأشيرة الخروج والعودة للمقيمين والتأمين والحجوزات، مع جدول زمني لما تتحقق منه.'),
    },
    updated,
  },
  '/travel/guides/corporate-travel-policy': {
    h1: t('How to write a corporate travel policy: a checklist for Saudi companies', 'كيف تعدّ سياسة سفر للشركة: قائمة تحقق للمنشآت في المملكة'),
    seo: {
      title: t('Corporate Travel Policy Checklist for Saudi Firms | Airzone', 'سياسة سفر الشركات: قائمة تحقق للمنشآت في السعودية | إيرزون'),
      description: t('What a corporate travel policy should cover: approvals, flight class, hotel limits, allowances, visas and duty of care, with points that matter in Saudi Arabia.', 'ما يجب أن تغطيه سياسة سفر الشركة: الاعتمادات ودرجة السفر وحدود الفنادق والبدلات والتأشيرات ورعاية المسافرين، مع نقاط مهمة للمنشآت في المملكة.'),
    },
    updated,
  },
};

/** Destination guides added on 4 Nov 2026 (/destinations/*). */
export const moreDestinationMeta: Record<string, GuideMeta> = {
  '/destinations/georgia': {
    h1: t('Georgia holiday packages from Riyadh', 'باقات سياحية إلى جورجيا من الرياض'),
    seo: {
      title: t('Georgia Holiday Packages from Riyadh | Airzone Travel', 'باقات سياحية إلى جورجيا من الرياض | إيرزون للسفر والسياحة'),
      description: t('Georgia holiday packages planned from Riyadh: Tbilisi, Kazbegi and Batumi, with the seasons, what to send and a written proposal before anything is booked.', 'باقات جورجيا السياحية من الرياض: تبليسي وكازبيجي وباتومي، مع المواسم والمعلومات المطلوبة وعرض مكتوب قبل إتمام أي حجز.'),
    },
    updated,
  },
  '/destinations/azerbaijan': {
    h1: t('Azerbaijan holiday packages from Riyadh', 'باقات سياحية إلى أذربيجان من الرياض'),
    seo: {
      title: t('Azerbaijan Holiday Packages from Riyadh | Airzone Travel', 'باقات سياحية إلى أذربيجان من الرياض | إيرزون للسفر والسياحة'),
      description: t('Azerbaijan holiday packages planned from Riyadh: Baku, Gabala and Shahdag, with the seasons, what to send and a written proposal before anything is booked.', 'باقات أذربيجان السياحية من الرياض: باكو وقبالة وشاهداغ، مع المواسم والمعلومات المطلوبة وعرض مكتوب قبل إتمام أي حجز.'),
    },
    updated,
  },
  '/destinations/switzerland': {
    h1: t('Switzerland holiday packages from Riyadh', 'باقات سياحية إلى سويسرا من الرياض'),
    seo: {
      title: t('Switzerland Holiday Packages from Riyadh | Airzone Travel', 'باقات سياحية إلى سويسرا من الرياض | إيرزون للسفر والسياحة'),
      description: t('Switzerland holiday packages from Riyadh: Lucerne, Interlaken, Zermatt and Geneva by train or car, with the seasons and a written proposal before booking.', 'باقات سويسرا السياحية من الرياض: لوسيرن وإنترلاكن وزيرمات وجنيف بالقطار أو السيارة، مع المواسم وعرض مكتوب قبل الحجز.'),
    },
    updated,
  },
  '/destinations/london': {
    h1: t('London holiday packages from Riyadh', 'باقات سياحية إلى لندن من الرياض'),
    seo: {
      title: t('London Holiday Packages from Riyadh | Airzone Travel', 'باقات سياحية إلى لندن من الرياض | إيرزون للسفر والسياحة'),
      description: t('London holiday packages planned from Riyadh: central hotels, landmarks, museums, shopping and day trips, with a written proposal before anything is booked.', 'باقات لندن السياحية من الرياض: فنادق مركزية ومعالم ومتاحف وتسوق ورحلات يومية، مع عرض مكتوب قبل إتمام أي حجز.'),
    },
    updated,
  },
  '/destinations/thailand': {
    h1: t('Thailand holiday packages from Riyadh', 'باقات سياحية إلى تايلاند من الرياض'),
    seo: {
      title: t('Thailand Holiday Packages from Riyadh | Airzone Travel', 'باقات سياحية إلى تايلاند من الرياض | إيرزون للسفر والسياحة'),
      description: t('Thailand holiday and honeymoon packages planned from Riyadh: Bangkok with Phuket, Krabi or Koh Samui, with the seasons and a written proposal before booking.', 'باقات تايلاند وشهر العسل من الرياض: بانكوك مع بوكيت أو كرابي أو كوه ساموي، مع المواسم وعرض مكتوب قبل الحجز.'),
    },
    updated,
  },
  '/destinations/malaysia': {
    h1: t('Malaysia holiday packages from Riyadh', 'باقات سياحية إلى ماليزيا من الرياض'),
    seo: {
      title: t('Malaysia Holiday Packages from Riyadh | Airzone Travel', 'باقات سياحية إلى ماليزيا من الرياض | إيرزون للسفر والسياحة'),
      description: t('Malaysia holiday packages from Riyadh: Kuala Lumpur, Genting, Cameron Highlands, Langkawi and Penang, with the seasons and a written proposal before booking.', 'باقات ماليزيا السياحية من الرياض: كوالالمبور وجنتنج وكاميرون ولنكاوي وبينانغ، مع المواسم وعرض مكتوب قبل الحجز.'),
    },
    updated,
  },
  '/destinations/singapore': {
    h1: t('Singapore holiday packages from Riyadh', 'باقات سياحية إلى سنغافورة من الرياض'),
    seo: {
      title: t('Singapore Holiday Packages from Riyadh | Airzone Travel', 'باقات سياحية إلى سنغافورة من الرياض | إيرزون للسفر والسياحة'),
      description: t('Singapore holiday packages from Riyadh: Marina Bay, Gardens by the Bay and Sentosa, on their own or with Malaysia, with a written proposal before booking.', 'باقات سنغافورة السياحية من الرياض: مارينا باي وحدائق الخليج وسنتوسا، وحدها أو مع ماليزيا، مع عرض مكتوب قبل الحجز.'),
    },
    updated,
  },
  '/destinations/egypt': {
    h1: t('Egypt holiday packages from Riyadh', 'باقات سياحية إلى مصر من الرياض'),
    seo: {
      title: t('Egypt Holiday Packages from Riyadh | Airzone Travel', 'باقات سياحية إلى مصر من الرياض | إيرزون للسفر والسياحة'),
      description: t('Egypt holiday packages planned from Riyadh: Cairo and Giza, a Nile cruise from Luxor to Aswan or a Red Sea resort, with a written proposal before booking.', 'باقات مصر السياحية من الرياض: القاهرة والجيزة ورحلة نيلية من الأقصر إلى أسوان أو منتجع على البحر الأحمر، مع عرض مكتوب قبل الحجز.'),
    },
    updated,
  },
  '/destinations/india': {
    h1: t('India holiday packages from Riyadh', 'باقات سياحية إلى الهند من الرياض'),
    seo: {
      title: t('India Holiday Packages from Riyadh | Airzone Travel', 'باقات سياحية إلى الهند من الرياض | إيرزون للسفر والسياحة'),
      description: t('India holiday packages from Riyadh: the Golden Triangle of Delhi, Agra and Jaipur, or Kerala and Goa, with the seasons and a written proposal before booking.', 'باقات الهند السياحية من الرياض: المثلث الذهبي بين دلهي وأغرا وجايبور، أو كيرالا وغوا، مع المواسم وعرض مكتوب قبل الحجز.'),
    },
    updated,
  },
};

/** Search titles and descriptions of the two guide hubs. */
export const guideHubSeo: Record<string, { h1: Text; intro: Text; seo: GuideMeta['seo'] }> = {
  '/logistics/guides': {
    h1: t('Logistics guides', 'أدلة الخدمات اللوجستية'),
    intro: t('Practical answers for importers and shippers in Saudi Arabia, written by the Airzone Logistics team. Each guide explains the steps and links to the official sources.', 'إجابات عملية للمستوردين والشاحنين في المملكة من فريق إيرزون للخدمات اللوجستية، يشرح كل دليل الخطوات ويربطها بالمصادر الرسمية.'),
    seo: {
      title: t('Logistics Guides for Saudi Importers & Shippers | Airzone', 'أدلة الشحن والاستيراد في السعودية | إيرزون للخدمات اللوجستية'),
      description: t('Practical guides from Airzone Logistics: air vs sea freight, Incoterms 2020, and shipping from China and the UAE to Saudi Arabia, with official sources.', 'أدلة عملية من إيرزون للخدمات اللوجستية: الشحن الجوي أم البحري، وقواعد إنكوترمز 2020، والشحن من الصين والإمارات إلى المملكة، مع المصادر الرسمية.'),
    },
  },
  '/travel/guides': {
    h1: t('Travel guides', 'أدلة السفر'),
    intro: t('Planning guides and destination guides from Airzone Travel & Tourism in Riyadh: what to check before you travel, and what a trip to each place can include.', 'أدلة تخطيط ووجهات من إيرزون للسفر والسياحة في الرياض: ما تتحقق منه قبل السفر، وما قد تشمله الرحلة إلى كل وجهة.'),
    seo: {
      title: t('Travel Planning Guides from Riyadh | Airzone Travel', 'أدلة تخطيط السفر من الرياض | إيرزون للسفر والسياحة'),
      description: t('Travel guides from Airzone Travel & Tourism in Riyadh: an international travel checklist, a corporate travel policy checklist and destination guides.', 'أدلة السفر من إيرزون للسفر والسياحة في الرياض: قائمة التحقق للسفر الدولي، وقائمة تحقق لسياسة سفر الشركات، وأدلة الوجهات.'),
    },
  },
};
