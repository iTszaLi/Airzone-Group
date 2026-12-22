/**
 * Search-ready content for the Airzone Travel & Tourism service pages (/travel/*), in English and Arabic.
 *
 * Written from the Saudi search research of 3 Nov 2026 (docs/SAUDI-SEO-MASTER-RESEARCH.md): each page opens
 * with a direct answer, then explains what is arranged, how a request works and what to send.
 *
 * Accuracy rules (same as the travel landing page and config/travel-content.ts):
 * - Facts come from the confirmed travel copy: Riyadh office in Al Malaz, written proposals, bookings only after
 *   approval, popular destinations and example trip lengths already published on /travel.
 * - No prices, discounts, airline or hotel partnerships, licences, accreditations or response times.
 * - Visa decisions belong to the issuing authority. Umrah and visa pages are not covered here: they stay noindex
 *   until the owner confirms the authorisation and scope (docs/SEO-IMPLEMENTATION-REPORT.md).
 */
export type Text = { en: string; ar: string };
export type TravelServiceContent = {
  /** Visible H1; the short service name stays in breadcrumbs and links. */
  h1: Text;
  /** Answer-first summary shown as the hero intro (the first words crawlers and readers see). */
  answer: Text;
  arrange: { title: Text; items: Text[] };
  steps: { title: Text; text: Text }[];
  send: Text[];
  table?: { title: Text; caption: Text; head: [Text, Text]; rows: [Text, Text][] };
  faqs: { q: Text; a: Text }[];
  seo: { title: Text; description: Text };
  updated: string;
};

const t = (en: string, ar: string): Text => ({ en, ar });
const updated = '2026-11-03';

/** The request flow is the same for every service: only the second step differs. */
const steps = (check: Text): TravelServiceContent['steps'] => [
  { title: t('Send your request', 'أرسل طلبك'), text: t('Use the enquiry form, call, WhatsApp or email the travel team with the details listed on this page.', 'استخدم نموذج الاستفسار أو اتصل بفريق السفر أو راسله عبر واتساب أو البريد الإلكتروني مع التفاصيل المذكورة في هذه الصفحة.') },
  { title: t('We check the options', 'نراجع الخيارات'), text: check },
  { title: t('Review a written proposal', 'راجع العرض المكتوب'), text: t('You receive the options in writing, with the price and the change and cancellation terms that apply.', 'تصلك الخيارات مكتوبة مع السعر وشروط التعديل والإلغاء المطبقة.') },
  { title: t('Approve, then we book', 'وافق ثم نحجز'), text: t('Nothing is booked until you approve an option. Prices and availability can change until then.', 'لا يتم أي حجز قبل موافقتك على أحد الخيارات، وقد تتغير الأسعار والتوفر حتى ذلك الحين.') },
];

const requestFaq = {
  q: t('Is anything booked as soon as I send a request?', 'هل يتم الحجز فور إرسال الطلب؟'),
  a: t('No. A request does not create a booking. The travel team replies with a written proposal, and bookings are made only after you approve it and the terms that apply.', 'لا. إرسال الطلب لا يُنشئ حجزاً. يرد فريق السفر بعرض مكتوب، ولا تتم الحجوزات إلا بعد موافقتك عليه وعلى الشروط المطبقة.'),
};

export const travelServices: Record<string, TravelServiceContent> = {
  '/travel/flights': {
    h1: t('Flight ticket booking from Riyadh', 'حجز تذاكر الطيران من الرياض'),
    answer: t(
      'Airzone Travel & Tourism books international and domestic flight tickets from its office in Al Malaz, Riyadh. Send your route, travel dates, number of travellers and cabin preference; the travel team checks the available fares and sends the options in writing before anything is booked.',
      'تحجز إيرزون للسفر والسياحة تذاكر الطيران الدولية والداخلية من مكتبها في حي الملز بالرياض. أرسل مسار رحلتك وتواريخ السفر وعدد المسافرين ودرجة السفر المفضلة، ويراجع فريق السفر الأسعار المتاحة ويرسل لك الخيارات مكتوبة قبل إتمام أي حجز.'),
    arrange: { title: t('Flights we can book', 'رحلات يمكننا حجزها'), items: [
      t('One-way, return and multi-city tickets on international routes from Riyadh and other Saudi airports', 'تذاكر ذهاب فقط أو ذهاب وعودة أو متعددة الوجهات على الرحلات الدولية من الرياض ومطارات المملكة الأخرى'),
      t('Domestic flights between Saudi cities, such as Riyadh to Jeddah, Dammam or Abha', 'رحلات داخلية بين مدن المملكة، مثل الرياض إلى جدة أو الدمام أو أبها'),
      t('Family and group bookings, including seating requests where the airline allows them', 'حجوزات العائلات والمجموعات، مع طلبات المقاعد حين تسمح بها شركة الطيران'),
      t('Business trips, with traveller details and company approvals kept together', 'رحلات العمل مع حفظ بيانات المسافرين وموافقات الشركة في مكان واحد'),
      t('Flights combined with a hotel, airport transfers or a holiday package', 'الطيران مع الفندق أو التوصيل من المطار أو ضمن باقة سياحية'),
    ] },
    steps: steps(t('The team compares the available fares, flight times, baggage allowance and fare rules for your route.', 'يقارن الفريق الأسعار المتاحة ومواعيد الرحلات ووزن الأمتعة المسموح وشروط التذكرة لمسارك.')),
    send: [
      t('Departure and arrival cities', 'مدينة المغادرة ومدينة الوصول'),
      t('Travel dates, and whether they are flexible', 'تواريخ السفر، وهل هي مرنة'),
      t('Number of adults, children and infants', 'عدد البالغين والأطفال والرضّع'),
      t('Cabin class and any preferred airline or flight times', 'درجة السفر وأي شركة طيران أو مواعيد مفضلة'),
      t('Passenger names exactly as in the passport, once you are ready to book', 'أسماء المسافرين كما في جواز السفر عند الاستعداد للحجز'),
    ],
    faqs: [
      { q: t('Is it cheaper to book flights through a travel agency?', 'هل الحجز عبر وكالة سفر أرخص؟'),
        a: t('Not always. Airlines and booking websites sometimes show the same or a lower fare. A travel agency helps most when a trip has several parts, a group, likely changes or a company approval step, and the team explains the fare conditions so you can compare like for like.', 'ليس دائماً. قد تعرض شركات الطيران ومواقع الحجز السعر نفسه أو أقل. تفيدك وكالة السفر أكثر حين تتضمن الرحلة عدة أجزاء أو مجموعة أو تعديلات محتملة أو موافقة من الشركة، ويوضح الفريق شروط التذكرة لتقارن بين الخيارات بوضوح.') },
      { q: t('Can you book domestic flights within Saudi Arabia?', 'هل تحجزون رحلات داخلية داخل المملكة؟'),
        a: t('Yes. Domestic tickets between Saudi cities can be booked as well as international flights, on their own or as part of a wider trip.', 'نعم. يمكن حجز التذاكر الداخلية بين مدن المملكة إضافة إلى الرحلات الدولية، منفردة أو ضمن رحلة أشمل.') },
      { q: t('Can you book flights from Riyadh to London, Cairo or Istanbul?', 'هل تحجزون رحلات من الرياض إلى لندن أو القاهرة أو إسطنبول؟'),
        a: t('Yes. International routes from Riyadh, such as London, Cairo and Istanbul, can be booked like any other route. The team compares the airlines, direct and connecting options and baggage rules available for your dates and sends them in writing. Fares and seats are not held until you approve an option.', 'نعم. يمكن حجز الرحلات الدولية من الرياض، مثل لندن والقاهرة وإسطنبول، كأي مسار آخر. يقارن الفريق شركات الطيران والرحلات المباشرة وغير المباشرة وقواعد الأمتعة المتاحة لتواريخك ويرسلها لك مكتوبة، ولا تُحجز الأسعار أو المقاعد قبل موافقتك على أحد الخيارات.') },
      { q: t('Can a ticket be changed or refunded?', 'هل يمكن تعديل التذكرة أو استرداد قيمتها؟'),
        a: t('It depends on the fare rules set by the airline. The rules for each option are shown in the written proposal before you approve it.', 'يعتمد ذلك على شروط التذكرة التي تحددها شركة الطيران، وتظهر شروط كل خيار في العرض المكتوب قبل موافقتك.') },
      requestFaq,
    ],
    seo: {
      title: t('Flight Ticket Booking in Riyadh | Airzone Travel & Tourism', 'حجز تذاكر طيران في الرياض | إيرزون للسفر والسياحة'),
      description: t('Book international and domestic flight tickets with Airzone Travel & Tourism in Al Malaz, Riyadh. Send your route and dates; fares are confirmed in writing.', 'احجز تذاكر الطيران الدولية والداخلية مع إيرزون للسفر والسياحة في حي الملز بالرياض. أرسل مسارك وتواريخك وتصلك الأسعار مكتوبة.'),
    },
    updated,
  },

  '/travel/hotels': {
    h1: t('Hotel booking from Riyadh', 'حجز الفنادق من الرياض'),
    answer: t(
      'Airzone Travel & Tourism arranges hotel stays in Saudi Arabia and abroad for individuals, families and companies, from its Riyadh office in Al Malaz. Share the destination, dates, number of guests and the kind of stay you want; the team sends suitable options with the rate conditions in writing.',
      'ترتّب إيرزون للسفر والسياحة الإقامة الفندقية داخل المملكة وخارجها للأفراد والعائلات والشركات من مكتبها في حي الملز بالرياض. شارك الوجهة والتواريخ وعدد النزلاء ونوع الإقامة التي تريدها، ويرسل الفريق خيارات مناسبة مع شروط السعر مكتوبة.'),
    arrange: { title: t('Stays we can arrange', 'إقامات يمكننا ترتيبها'), items: [
      t('City hotels for business trips and short breaks', 'فنادق المدن لرحلات العمل والإجازات القصيرة'),
      t('Resort and beach stays for holidays and honeymoons', 'المنتجعات والإقامات الشاطئية للعطلات وشهر العسل'),
      t('Family rooms and connecting rooms where the hotel offers them', 'غرف عائلية وغرف متصلة حين يوفرها الفندق'),
      t('Group stays for events, conferences and exhibitions', 'إقامات المجموعات للفعاليات والمؤتمرات والمعارض'),
      t('Hotels combined with flights or airport transfers', 'الفندق مع الطيران أو التوصيل من المطار'),
    ] },
    steps: steps(t('The team checks availability, location and room types against your dates and budget.', 'يراجع الفريق التوفر والموقع وأنواع الغرف وفق تواريخك وميزانيتك.')),
    send: [
      t('Destination, and the area or venue you want to be near', 'الوجهة والمنطقة أو المكان الذي تريد أن تكون قريباً منه'),
      t('Check-in and check-out dates', 'تاريخ الوصول وتاريخ المغادرة'),
      t('Number of guests and rooms, with children’s ages', 'عدد النزلاء والغرف مع أعمار الأطفال'),
      t('Budget range and hotel standard', 'نطاق الميزانية وفئة الفندق'),
      t('Must-haves such as breakfast, accessibility or a sea view', 'المتطلبات الأساسية مثل الإفطار أو سهولة الوصول أو إطلالة بحرية'),
    ],
    faqs: [
      { q: t('Do you book hotels outside Saudi Arabia?', 'هل تحجزون فنادق خارج المملكة؟'),
        a: t('Yes. Hotels in Saudi Arabia and in international destinations can be arranged, subject to availability on your dates.', 'نعم. يمكن ترتيب الفنادق داخل المملكة وفي الوجهات الدولية، وفق التوفر في تواريخك.') },
      { q: t('Can the hotel be combined with flights?', 'هل يمكن الجمع بين الفندق والطيران؟'),
        a: t('Yes. A hotel can be booked on its own or together with flights and transfers, so the timings and dates match.', 'نعم. يمكن حجز الفندق منفرداً أو مع الطيران والتوصيل لتتطابق المواعيد والتواريخ.') },
      { q: t('Is the room rate fixed when I enquire?', 'هل سعر الغرفة ثابت عند الاستفسار؟'),
        a: t('No. Hotel rates change with dates and availability. The rate and its cancellation terms are confirmed in the written proposal.', 'لا. تتغير أسعار الفنادق بحسب التواريخ والتوفر، ويُؤكَّد السعر وشروط الإلغاء في العرض المكتوب.') },
      requestFaq,
    ],
    seo: {
      title: t('Hotel Booking from Riyadh | Airzone Travel & Tourism', 'حجز فنادق من الرياض | إيرزون للسفر والسياحة'),
      description: t('Hotel stays in Saudi Arabia and abroad, arranged by Airzone Travel & Tourism in Riyadh: city hotels, resorts and family rooms, with rates confirmed in writing.', 'إقامات فندقية داخل المملكة وخارجها ترتبها إيرزون للسفر والسياحة في الرياض: فنادق مدن ومنتجعات وغرف عائلية، مع تأكيد الأسعار كتابياً.'),
    },
    updated,
  },

  '/travel/holiday-packages': {
    h1: t('Holiday packages from Riyadh', 'باقات سياحية من الرياض'),
    answer: t(
      'A holiday package from Airzone Travel & Tourism brings flights, hotels, transfers and chosen activities into one plan, arranged from the Riyadh office. Tell the team where you want to go, when, who is travelling and your budget range; you receive a written proposal to review before anything is booked.',
      'تجمع الباقة السياحية من إيرزون للسفر والسياحة الطيران والفنادق والتنقلات والأنشطة المختارة في خطة واحدة يرتبها مكتب الرياض. أخبر الفريق بوجهتك وموعد سفرك ومن سيسافر ونطاق ميزانيتك، ويصلك عرض مكتوب لتراجعه قبل إتمام أي حجز.'),
    arrange: { title: t('Packages we can put together', 'باقات يمكننا إعدادها'), items: [
      t('Family holidays with practical stays and a relaxed schedule', 'عطلات عائلية بإقامة عملية وجدول مريح'),
      t('Honeymoon trips with resorts and private experiences', 'رحلات شهر العسل بمنتجعات وتجارب خاصة'),
      t('Short breaks that are easy to plan from Saudi Arabia, such as the UAE', 'إجازات قصيرة يسهل التخطيط لها من المملكة مثل الإمارات'),
      t('Longer international holidays combining more than one city', 'عطلات دولية أطول تجمع أكثر من مدينة'),
      t('Luxury, adventure and sports-event trips planned around your dates', 'رحلات فاخرة ومغامرات وسفر للفعاليات الرياضية وفق مواعيدك'),
    ] },
    steps: steps(t('The team shapes a route with flights, stays and transfers that fit your dates, travellers and budget.', 'يعدّ الفريق مساراً يشمل الطيران والإقامة والتنقلات بما يناسب تواريخك والمسافرين وميزانيتك.')),
    send: [
      t('Destination, or the kind of holiday you have in mind', 'الوجهة أو نوع العطلة التي تفكر بها'),
      t('Dates and how flexible they are', 'التواريخ ومدى مرونتها'),
      t('Who is travelling, with children’s ages', 'من سيسافر مع أعمار الأطفال'),
      t('Budget range and preferred hotel standard', 'نطاق الميزانية وفئة الفندق المفضلة'),
      t('Interests: beaches, culture, nature, shopping or events', 'اهتماماتك: الشواطئ أو الثقافة أو الطبيعة أو التسوق أو الفعاليات'),
    ],
    table: {
      title: t('Trip lengths travellers often ask about', 'مدد رحلات يكثر السؤال عنها'),
      caption: t('Examples from the destinations on our travel page. Final plans depend on the season and availability.', 'أمثلة من الوجهات المعروضة في صفحة السفر، وتعتمد الخطة النهائية على الموسم والتوفر.'),
      head: [t('Destination', 'الوجهة'), t('Typical length', 'المدة المعتادة')],
      rows: [
        [t('Maldives', 'المالديف'), t('4–7 nights', '4–7 ليالٍ')],
        [t('Türkiye', 'تركيا'), t('4–11 nights', '4–11 ليلة')],
        [t('Bali', 'بالي'), t('8 or 10 days', '8 أو 10 أيام')],
        [t('Abu Dhabi', 'أبوظبي'), t('3 or 5 days', '3 أو 5 أيام')],
      ],
    },
    faqs: [
      { q: t('Can a package be tailored to my budget?', 'هل يمكن تخصيص الباقة وفق ميزانيتي؟'),
        a: t('Yes. Share a budget range and your priorities, and the team suggests options that balance the experience, quality and cost. The final price depends on dates, availability and the choices you approve.', 'نعم. شاركنا نطاق ميزانيتك وأولوياتك، ويقترح الفريق خيارات توازن بين التجربة والجودة والتكلفة. يعتمد السعر النهائي على التواريخ والتوفر والخيارات التي توافق عليها.') },
      { q: t('What does a holiday package include?', 'ماذا تشمل الباقة السياحية؟'),
        a: t('Usually flights, hotels and transfers, with tours or activities you choose. Travel insurance can be arranged on request. Everything included is listed in the written proposal.', 'تشمل عادة الطيران والفنادق والتنقلات مع الجولات أو الأنشطة التي تختارها، ويمكن ترتيب تأمين السفر عند الطلب. يُذكر كل ما تشمله الباقة في العرض المكتوب.') },
      { q: t('Which holiday destinations are popular from Saudi Arabia?', 'ما الوجهات السياحية الشائعة من المملكة؟'),
        a: t('Popular requests include the Maldives, Türkiye, Georgia, Bali, Italy, Japan, Switzerland and the UAE, subject to season and availability.', 'من الطلبات الشائعة المالديف وتركيا وجورجيا وبالي وإيطاليا واليابان وسويسرا والإمارات، وفق الموسم والتوفر.') },
      requestFaq,
    ],
    seo: {
      title: t('Holiday Packages from Riyadh | Airzone Travel & Tourism', 'باقات سياحية من الرياض | إيرزون للسفر والسياحة'),
      description: t('Holiday packages from Riyadh with flights, hotels and transfers in one plan: family trips, honeymoons and short breaks, proposed in writing by Airzone Travel.', 'باقات سياحية من الرياض تجمع الطيران والفنادق والتنقلات: رحلات عائلية وشهر عسل وإجازات قصيرة، بعرض مكتوب من إيرزون للسفر والسياحة.'),
    },
    updated,
  },

  '/travel/international-tours': {
    h1: t('International tour packages from Riyadh', 'رحلات سياحية دولية من الرياض'),
    answer: t(
      'Airzone Travel & Tourism plans international tours from Riyadh, combining flights, stays, sightseeing and transfers across one or more countries. Popular requests include the Maldives, Türkiye, Georgia, Bali, Italy, Japan, Switzerland and the UAE, subject to season and availability.',
      'تخطط إيرزون للسفر والسياحة الرحلات الدولية من الرياض، فتجمع الطيران والإقامة والجولات والتنقلات في دولة واحدة أو أكثر. ومن الطلبات الشائعة المالديف وتركيا وجورجيا وبالي وإيطاليا واليابان وسويسرا والإمارات، وفق الموسم والتوفر.'),
    arrange: { title: t('What an international tour can include', 'ما قد تشمله الرحلة الدولية'), items: [
      t('Routes across several cities or countries in one itinerary', 'مسارات تشمل عدة مدن أو دول في برنامج واحد'),
      t('Flights, hotels and ground transfers between each stop', 'الطيران والفنادق والتنقلات البرية بين كل محطة'),
      t('Sightseeing and day tours added where available', 'جولات وزيارات يومية تُضاف حين تتوفر'),
      t('Guidance on visa requirements for the destination', 'إرشاد حول متطلبات التأشيرة للوجهة'),
      t('Travel insurance on request', 'تأمين السفر عند الطلب'),
    ] },
    steps: steps(t('The team plans the route, checks flight and hotel availability, and reviews the entry requirements for each country.', 'يخطط الفريق المسار ويراجع توفر الطيران والفنادق ومتطلبات الدخول لكل دولة.')),
    send: [
      t('Countries or cities you want to visit', 'الدول أو المدن التي تريد زيارتها'),
      t('Travel dates and number of nights', 'تواريخ السفر وعدد الليالي'),
      t('Number of travellers and their nationalities', 'عدد المسافرين وجنسياتهم'),
      t('Budget range and hotel standard', 'نطاق الميزانية وفئة الفندق'),
      t('Pace and interests: culture, nature, family attractions or shopping', 'وتيرة الرحلة والاهتمامات: الثقافة أو الطبيعة أو الأنشطة العائلية أو التسوق'),
    ],
    table: {
      title: t('Destinations and what they are often chosen for', 'وجهات وما تُختار له عادة'),
      caption: t('From the destination guide on our travel page.', 'من دليل الوجهات في صفحة السفر.'),
      head: [t('Destination', 'الوجهة'), t('Often chosen for', 'تُختار عادة لـ')],
      rows: [
        [t('Maldives', 'المالديف'), t('Honeymoons and rest', 'شهر العسل والراحة')],
        [t('Santorini, Greece', 'سانتوريني، اليونان'), t('Couples and photography', 'الأزواج والتصوير')],
        [t('Dubai, UAE', 'دبي، الإمارات'), t('Short breaks', 'الإجازات القصيرة')],
        [t('Paris, France', 'باريس، فرنسا'), t('Culture and cuisine', 'الثقافة والمطبخ')],
        [t('Bali, Indonesia', 'بالي، إندونيسيا'), t('Nature and wellness', 'الطبيعة والاسترخاء')],
        [t('Tokyo, Japan', 'طوكيو، اليابان'), t('First visits to Japan', 'الزيارة الأولى لليابان')],
      ],
    },
    faqs: [
      { q: t('Can you plan a trip to more than one country?', 'هل يمكنكم تخطيط رحلة إلى أكثر من دولة؟'),
        a: t('Yes. Multi-country routes can be planned, subject to flights, availability and the entry requirements of each country for your nationality.', 'نعم. يمكن تخطيط مسارات تشمل عدة دول، وفق الرحلات والتوفر ومتطلبات الدخول لكل دولة بحسب جنسيتك.') },
      { q: t('Do you help with visas for international tours?', 'هل تساعدون في التأشيرات للرحلات الدولية؟'),
        a: t('The team explains the requirements for your destination and helps you organise the application steps. Visa decisions are made by the issuing authority, so approval and processing times cannot be guaranteed.', 'يوضح الفريق متطلبات وجهتك ويساعدك على تنظيم خطوات التقديم. القرار في التأشيرة للجهة المصدرة، لذلك لا يمكن ضمان الموافقة أو مدة المعالجة.') },
      { q: t('When should I start planning?', 'متى أبدأ التخطيط؟'),
        a: t('As early as you can, especially for summer, Eid and school holidays, when flights and hotels fill quickly.', 'في أقرب وقت ممكن، خاصة للصيف والأعياد والإجازات المدرسية، حين تمتلئ الرحلات والفنادق سريعاً.') },
      requestFaq,
    ],
    seo: {
      title: t('International Tour Packages from Riyadh | Airzone Travel', 'رحلات سياحية دولية من الرياض | إيرزون للسفر والسياحة'),
      description: t('International tours from Riyadh with flights, hotels and sightseeing in one itinerary: the Maldives, Türkiye, Georgia, Bali and more, planned by Airzone Travel.', 'رحلات دولية من الرياض تجمع الطيران والفنادق والجولات في برنامج واحد: المالديف وتركيا وجورجيا وبالي وغيرها، بتخطيط إيرزون للسفر والسياحة.'),
    },
    updated,
  },

  '/travel/domestic-tours': {
    h1: t('Domestic trips in Saudi Arabia', 'رحلات سياحية داخل السعودية'),
    answer: t(
      'Airzone Travel & Tourism helps travellers based in Saudi Arabia plan trips inside the Kingdom: domestic flights, hotels and transfers for destinations such as Jeddah, AlUla, Abha and the Red Sea coast, arranged from the Riyadh office and confirmed in writing.',
      'تساعد إيرزون للسفر والسياحة المقيمين في المملكة على تخطيط رحلاتهم داخلها: رحلات طيران داخلية وفنادق وتنقلات إلى وجهات مثل جدة والعلا وأبها وساحل البحر الأحمر، يرتبها مكتب الرياض وتُؤكَّد كتابياً.'),
    arrange: { title: t('What a domestic trip can include', 'ما قد تشمله الرحلة الداخلية'), items: [
      t('Domestic flights between Saudi cities', 'رحلات طيران داخلية بين مدن المملكة'),
      t('Hotels, resorts and family stays in the destination', 'فنادق ومنتجعات وإقامات عائلية في الوجهة'),
      t('Airport transfers and ground transport during the trip', 'التوصيل من المطار والتنقلات خلال الرحلة'),
      t('Weekend breaks and longer family holidays', 'إجازات نهاية الأسبوع وعطلات عائلية أطول'),
      t('Trips planned around seasonal events in the Kingdom', 'رحلات تُخطط حول الفعاليات الموسمية في المملكة'),
    ] },
    steps: steps(t('The team checks flights, hotels and transfers for your destination and dates, including seasonal demand.', 'يراجع الفريق الرحلات والفنادق والتنقلات لوجهتك وتواريخك مع مراعاة الطلب الموسمي.')),
    send: [
      t('Destination or region in Saudi Arabia', 'الوجهة أو المنطقة داخل المملكة'),
      t('Dates and number of nights', 'التواريخ وعدد الليالي'),
      t('Number of travellers, with children’s ages', 'عدد المسافرين مع أعمار الأطفال'),
      t('Whether you need flights or will travel by road', 'هل تحتاج إلى طيران أم ستسافر براً'),
      t('Budget range and the kind of stay you prefer', 'نطاق الميزانية ونوع الإقامة المفضل'),
    ],
    faqs: [
      { q: t('Which Saudi destinations can you arrange?', 'ما الوجهات داخل المملكة التي يمكنكم ترتيبها؟'),
        a: t('Trips across the Kingdom can be looked into. Tell the team where you want to go and when, and the options are confirmed in writing.', 'يمكن دراسة رحلات إلى مختلف مناطق المملكة. أخبر الفريق بوجهتك وموعدها، وتُؤكَّد الخيارات كتابياً.') },
      { q: t('When is the best time to visit AlUla or Abha?', 'ما أفضل وقت لزيارة العلا أو أبها؟'),
        a: t('AlUla and Riyadh are most visited in the cooler months, roughly October to March, while Abha’s mountain climate makes it a popular summer escape. Demand rises around holidays, so plan early.', 'تكثر زيارة العلا والرياض في الأشهر الأبرد من أكتوبر تقريباً إلى مارس، بينما يجعل مناخ أبها الجبلي منها وجهة صيفية مفضلة. ويرتفع الطلب في الإجازات، لذا خطط مبكراً.') },
      { q: t('Do you arrange tours for visitors coming from abroad?', 'هل ترتبون جولات للزوار القادمين من الخارج؟'),
        a: t('This page is for trips planned by travellers already in Saudi Arabia. If you are planning a visit from abroad, contact the travel team to check what can be arranged.', 'هذه الصفحة مخصصة للرحلات التي يخطط لها المسافرون المقيمون في المملكة. إن كنت تخطط لزيارة من الخارج فتواصل مع فريق السفر للتأكد مما يمكن ترتيبه.') },
      requestFaq,
    ],
    seo: {
      title: t('Domestic Trips in Saudi Arabia | Airzone Travel & Tourism', 'رحلات سياحية داخل السعودية | إيرزون للسفر والسياحة'),
      description: t('Plan trips within Saudi Arabia from Riyadh: domestic flights, hotels and transfers for Jeddah, AlUla, Abha and the Red Sea coast, confirmed in writing.', 'خطط لرحلتك داخل المملكة من الرياض: طيران داخلي وفنادق وتنقلات إلى جدة والعلا وأبها وساحل البحر الأحمر، مع تأكيد مكتوب.'),
    },
    updated,
  },

  '/travel/airport-transfers': {
    h1: t('Airport transfer arrangements', 'ترتيبات التوصيل من المطار وإليه'),
    answer: t(
      'Airzone Travel & Tourism can add airport transfers to a trip it arranges: pick-up on arrival and drop-off for departure, in Saudi Arabia or at the destination, timed to your flights and hotel. Share your flight details and number of passengers, and the transfer is confirmed in writing.',
      'يمكن لإيرزون للسفر والسياحة إضافة التوصيل من المطار وإليه إلى الرحلة التي ترتبها: استقبال عند الوصول وتوصيل للمغادرة داخل المملكة أو في الوجهة، بمواعيد تتوافق مع رحلتك وفندقك. شارك تفاصيل رحلتك وعدد الركاب، ويُؤكَّد التوصيل كتابياً.'),
    arrange: { title: t('Transfers we can add to your trip', 'تنقلات يمكن إضافتها إلى رحلتك'), items: [
      t('Arrival pick-up from the airport to your hotel', 'الاستقبال من المطار إلى الفندق عند الوصول'),
      t('Departure drop-off from your hotel to the airport', 'التوصيل من الفندق إلى المطار عند المغادرة'),
      t('Transfers for families and groups with luggage needs', 'تنقلات للعائلات والمجموعات مع مراعاة الأمتعة'),
      t('Transfers between cities or hotels during a trip', 'التنقل بين المدن أو الفنادق خلال الرحلة'),
    ] },
    steps: steps(t('The team matches the transfer to your flight times, passenger numbers and luggage.', 'يطابق الفريق التوصيل مع مواعيد رحلتك وعدد الركاب والأمتعة.')),
    send: [
      t('Flight numbers and arrival or departure times', 'أرقام الرحلات ومواعيد الوصول أو المغادرة'),
      t('Pick-up and drop-off addresses', 'عناوين الاستقبال والتوصيل'),
      t('Number of passengers and pieces of luggage', 'عدد الركاب وقطع الأمتعة'),
      t('Any child seats or accessibility needs', 'أي مقاعد للأطفال أو احتياجات خاصة'),
    ],
    faqs: [
      { q: t('Can I book a transfer without a flight or hotel booking?', 'هل يمكنني حجز التوصيل دون حجز طيران أو فندق؟'),
        a: t('Transfers are usually arranged as part of a trip planned with the travel team. Ask the team about a standalone transfer and they will confirm what can be arranged.', 'يُرتَّب التوصيل عادة ضمن رحلة يخطط لها فريق السفر. اسأل الفريق عن التوصيل المنفرد ويؤكد لك ما يمكن ترتيبه.') },
      { q: t('What happens if my flight is delayed?', 'ماذا يحدث إذا تأخرت رحلتي؟'),
        a: t('Share your flight number when you book so the arrangement can follow the flight’s timing. The terms for delays are set out in the written confirmation.', 'شارك رقم رحلتك عند الحجز ليُتابَع موعد الرحلة، وتُذكر شروط التأخير في التأكيد المكتوب.') },
      requestFaq,
    ],
    seo: {
      title: t('Airport Transfers in Riyadh | Airzone Travel & Tourism', 'التوصيل من المطار وإليه في الرياض | إيرزون للسفر والسياحة'),
      description: t('Airport pick-up and drop-off added to your trip by Airzone Travel & Tourism in Riyadh, timed to your flights and hotel and confirmed in writing.', 'استقبال وتوصيل من المطار وإليه يضاف إلى رحلتك مع إيرزون للسفر والسياحة في الرياض، بمواعيد تتوافق مع رحلتك وفندقك وبتأكيد مكتوب.'),
    },
    updated,
  },

  '/travel/corporate-travel': {
    h1: t('Corporate travel agency in Riyadh', 'سفر الشركات وحجوزات رحلات العمل في الرياض'),
    answer: t(
      'Airzone Travel & Tourism handles business travel for companies from its Riyadh office: flights, hotels, transfers and travel for meetings and events, with traveller details, approvals and changes kept in one place under each booking’s terms. Send the trip details and your approval process, and the team returns written options.',
      'تتولى إيرزون للسفر والسياحة سفر الأعمال للشركات من مكتبها في الرياض: الطيران والفنادق والتنقلات والسفر للاجتماعات والفعاليات، مع جمع بيانات المسافرين والموافقات والتعديلات في مكان واحد وفق شروط كل حجز. أرسل تفاصيل الرحلة وآلية الموافقة لديكم، ويعيد الفريق إليك خيارات مكتوبة.'),
    arrange: { title: t('Business travel we can coordinate', 'سفر أعمال يمكننا تنسيقه'), items: [
      t('Individual business trips, domestic and international', 'رحلات عمل فردية داخلية ودولية'),
      t('Team travel for meetings, conferences and exhibitions', 'سفر الفرق للاجتماعات والمؤتمرات والمعارض'),
      t('Hotels near offices, venues and event locations', 'فنادق قريبة من المكاتب وأماكن الفعاليات'),
      t('Changes and re-bookings handled under the fare and hotel terms', 'التعديلات وإعادة الحجز وفق شروط التذاكر والفنادق'),
      t('Written quotations and booking confirmations for your records', 'عروض أسعار وتأكيدات حجز مكتوبة لسجلاتكم'),
    ] },
    steps: steps(t('The team prepares options that follow your travel policy and the approver’s requirements.', 'يجهز الفريق خيارات تتوافق مع سياسة السفر لديكم ومتطلبات صاحب الموافقة.')),
    send: [
      t('Traveller names and contact details', 'أسماء المسافرين وبيانات التواصل'),
      t('Cities, dates and preferred flight times', 'المدن والتواريخ ومواعيد الرحلات المفضلة'),
      t('Cabin class and hotel standard allowed by your policy', 'درجة السفر وفئة الفندق المسموح بها في سياستكم'),
      t('Who approves the booking', 'الشخص المخول بالموافقة على الحجز'),
      t('Company name and billing details', 'اسم الشركة وبيانات الفوترة'),
    ],
    faqs: [
      { q: t('Do you provide corporate travel services?', 'هل تقدمون خدمات سفر الشركات؟'),
        a: t('Yes. Business trips, flights, hotels, transfers and meetings are coordinated for companies, keeping traveller details, approvals and changes in one place under each booking’s terms.', 'نعم. ننسّق رحلات العمل والطيران والفنادق والتنقلات والاجتماعات للشركات، مع جمع بيانات المسافرين والموافقات والتعديلات في مكان واحد وفق شروط كل حجز.') },
      { q: t('Can you arrange travel for a conference or exhibition team?', 'هل ترتبون سفر فريق لمؤتمر أو معرض؟'),
        a: t('Yes. Flights, hotels near the venue and transfers can be planned together for a group travelling to the same event.', 'نعم. يمكن تخطيط الطيران والفنادق القريبة من مكان الفعالية والتنقلات معاً لمجموعة مسافرة إلى الحدث نفسه.') },
      { q: t('How are changes to a business trip handled?', 'كيف تُدار التعديلات على رحلة العمل؟'),
        a: t('Send change requests to the travel team. What can be changed, and at what cost, depends on the airline’s and hotel’s terms, which are shown before you approve.', 'أرسل طلبات التعديل إلى فريق السفر. يعتمد ما يمكن تعديله وتكلفته على شروط شركة الطيران والفندق، وتظهر هذه الشروط قبل موافقتك.') },
      requestFaq,
    ],
    seo: {
      title: t('Corporate Travel Agency in Riyadh | Airzone Travel & Tourism', 'سفر الشركات في الرياض | إيرزون للسفر والسياحة'),
      description: t('Business travel for companies in Riyadh: flights, hotels, transfers and event travel, with approvals and changes kept in one place by Airzone Travel & Tourism.', 'سفر الأعمال للشركات في الرياض: طيران وفنادق وتنقلات وسفر للفعاليات، مع جمع الموافقات والتعديلات في مكان واحد لدى إيرزون للسفر والسياحة.'),
    },
    updated,
  },
};

/** Shared by the destination guides (config/travel-destinations.ts). */
export { steps as travelRequestSteps, requestFaq as travelRequestFaq };
