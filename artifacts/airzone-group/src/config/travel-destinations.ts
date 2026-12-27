import type { PhotoKey } from './photography';
import { assertSamePaths, destinationPaths } from './route-paths';
import { travelRequestFaq, travelRequestSteps, type Text, type TravelServiceContent } from './travel-services';

/**
 * Destination guides (/destinations/*) for Airzone Travel & Tourism, in English and Arabic.
 *
 * Only destinations that already have a suggested itinerary on /travel (config/travel-content.ts, travelOffers)
 * get a guide; the trip lengths come from there:
 * Türkiye, the Maldives and Bali.
 *
 * Accuracy rules (same as config/travel-services.ts): no prices, offers, airline or hotel partnerships, flight
 * availability, visa rules or guarantees. Seasons are general patterns, worded as such. Other destinations
 * (Georgia, Azerbaijan, Thailand, Malaysia, Bosnia, Switzerland) wait until the travel team confirms supplier
 * support (docs/AIRZONE-SERVICE-PAGE-RECOMMENDATIONS.md).
 */
export type DestinationGuide = TravelServiceContent & {
  /** Short name used in breadcrumbs, cards and links. */
  name: Text;
  photo: PhotoKey;
  /** id of the matching suggested itinerary in travelOffers (trip length shown on the hub card). */
  offer: string;
  lead: Text;
  text: Text;
};

const t = (en: string, ar: string): Text => ({ en, ar });
const updated = '2026-11-04';

export const seasonCaption = t('General seasonal patterns. Conditions vary from year to year, and the team checks them for your dates.', 'أنماط موسمية عامة تختلف من عام لآخر، ويراجعها الفريق لتواريخ سفرك.');
export const seasonHead: [Text, Text] = [t('When', 'الفترة'), t('What to expect', 'ما يمكن توقعه')];
export const saudiHolidays: [Text, Text] = [t('Saudi school holidays and Eid', 'الإجازات المدرسية والأعياد في المملكة'), t('Flights and hotels fill quickly, so plan as early as you can', 'تمتلئ الرحلات والفنادق سريعاً، فخطط في أقرب وقت ممكن')];
export const entryFaq = (country: Text) => ({
  q: t(`Do I need a visa for ${country.en}?`, `هل أحتاج إلى تأشيرة لزيارة ${country.ar}؟`),
  a: t('Entry rules depend on each traveller’s nationality and can change. Include the nationalities with your request; the team explains the requirements that apply and helps you organise the steps. Visa decisions are made by the issuing authority.',
    'تعتمد شروط الدخول على جنسية كل مسافر وقد تتغير. اذكر الجنسيات في طلبك، ويوضح الفريق المتطلبات المطبقة ويساعدك على تنظيم الخطوات. القرار في التأشيرة للجهة المصدرة.'),
});

export const destinationGuides: Record<string, DestinationGuide> = {
  '/destinations/turkiye': {
    name: t('Türkiye', 'تركيا'),
    photo: 'cappadocia',
    offer: 'turkiye',
    h1: t('Türkiye holiday packages from Riyadh', 'باقات سياحية إلى تركيا من الرياض'),
    answer: t(
      'Airzone Travel & Tourism plans Türkiye (Turkey) holidays from its office in Al Malaz, Riyadh. Suggested routes run from 4 to 11 nights and combine Istanbul, Cappadocia and the coast, with flights, hotels and transfers in one plan. Send your dates, travellers and budget range, and the team replies with a written proposal before anything is booked.',
      'تخطط إيرزون للسفر والسياحة رحلات تركيا من مكتبها في حي الملز بالرياض. تتراوح المسارات المقترحة بين 4 و11 ليلة وتجمع إسطنبول وكابادوكيا والساحل، مع الطيران والفنادق والتنقلات في خطة واحدة. أرسل تواريخك وعدد المسافرين ونطاق ميزانيتك، ويرد الفريق بعرض مكتوب قبل إتمام أي حجز.'),
    lead: t('Istanbul, Cappadocia and the coast, in one route.', 'إسطنبول وكابادوكيا والساحل في مسار واحد.'),
    text: t('Tell us how many nights you have and what you enjoy, and the team suggests how to divide them between regions.', 'أخبرنا بعدد الليالي المتاحة لك وما تستمتع به، ويقترح الفريق كيف توزَّع بين المناطق.'),
    arrange: { title: t('What a Türkiye trip can include', 'ما قد تشمله رحلة تركيا'), items: [
      t('Istanbul: the historic peninsula, the Bosphorus and the city’s markets', 'إسطنبول: المنطقة التاريخية ومضيق البوسفور وأسواق المدينة'),
      t('Cappadocia: valleys, cave hotels and hot-air balloon flights, which depend on the weather on the day', 'كابادوكيا: الأودية وفنادق الكهوف ورحلات المناطيد التي تعتمد على حالة الطقس في يومها'),
      t('Coastal stays, such as Antalya, for beaches and family resorts', 'إقامة ساحلية مثل أنطاليا للشواطئ والمنتجعات العائلية'),
      t('Domestic flights or road transfers between regions', 'رحلات داخلية أو تنقلات برية بين المناطق'),
      t('Other regions, such as Trabzon and the Black Sea highlands, on request and subject to what can be arranged', 'مناطق أخرى مثل طرابزون ومرتفعات البحر الأسود عند الطلب ووفق ما يمكن ترتيبه'),
    ] },
    steps: travelRequestSteps(t('The team splits your nights between regions and checks flights, hotels and transfers for your dates.', 'يوزّع الفريق الليالي بين المناطق ويراجع الطيران والفنادق والتنقلات لتواريخك.')),
    send: [
      t('Travel dates and how many nights you have', 'تواريخ السفر وعدد الليالي المتاحة'),
      t('Who is travelling, with children’s ages', 'من سيسافر مع أعمار الأطفال'),
      t('Regions to include: Istanbul, Cappadocia, the coast or others', 'المناطق المطلوبة: إسطنبول أو كابادوكيا أو الساحل أو غيرها'),
      t('Budget range and preferred hotel standard', 'نطاق الميزانية وفئة الفندق المفضلة'),
      t('Each traveller’s nationality, so entry requirements can be checked', 'جنسية كل مسافر للتحقق من متطلبات الدخول'),
    ],
    table: {
      title: t('When is a good time to visit Türkiye?', 'متى يناسب السفر إلى تركيا؟'),
      caption: seasonCaption,
      head: seasonHead,
      rows: [
        [t('Spring (April–May)', 'الربيع (أبريل–مايو)'), t('Mild weather for walking in Istanbul and exploring Cappadocia', 'طقس معتدل للتجول في إسطنبول واستكشاف كابادوكيا')],
        [t('Summer (June–August)', 'الصيف (يونيو–أغسطس)'), t('Hot and busy; the main season for the coast', 'حار ومزدحم، وهو الموسم الرئيسي للساحل')],
        [t('Autumn (September–October)', 'الخريف (سبتمبر–أكتوبر)'), t('Warm days and fewer crowds than in summer', 'أيام دافئة وازدحام أقل من الصيف')],
        [t('Winter (November–March)', 'الشتاء (نوفمبر–مارس)'), t('Cold, with snow possible in Cappadocia and the mountains; quieter in Istanbul', 'بارد مع احتمال تساقط الثلوج في كابادوكيا والجبال، وأهدأ في إسطنبول')],
        saudiHolidays,
      ],
    },
    faqs: [
      { q: t('How many nights do I need for Istanbul and Cappadocia?', 'كم ليلة أحتاج لإسطنبول وكابادوكيا؟'),
        a: t('About three nights in Istanbul and two in Cappadocia is a comfortable starting point; add nights for the coast if you have more time. Suggested routes run from 4 to 11 nights, and the team adjusts the split to your dates and pace.', 'ثلاث ليالٍ تقريباً في إسطنبول وليلتان في كابادوكيا بداية مريحة، ويمكن إضافة ليالٍ للساحل إن كان لديك وقت أطول. تتراوح المسارات المقترحة بين 4 و11 ليلة، ويعدّل الفريق التوزيع وفق تواريخك ووتيرتك.') },
      { q: t('Are hot-air balloon flights in Cappadocia guaranteed?', 'هل رحلات المناطيد في كابادوكيا مضمونة؟'),
        a: t('No. Balloon flights depend on the weather each morning and can be cancelled at short notice. Where the route allows, keeping a spare morning in Cappadocia gives a second chance.', 'لا. تعتمد رحلات المناطيد على حالة الطقس كل صباح وقد تُلغى في وقت قصير. ويمنحك تخصيص صباح إضافي في كابادوكيا فرصة ثانية حين يسمح المسار بذلك.') },
      { q: t('Can you include Trabzon and the Black Sea?', 'هل يمكن إضافة طرابزون والبحر الأسود؟'),
        a: t('Add Trabzon or the Black Sea coast to your request. The team checks what can be arranged for your dates and includes it in the written proposal if it fits.', 'أضف طرابزون أو ساحل البحر الأسود إلى طلبك، ويراجع الفريق ما يمكن ترتيبه لتواريخك ويضيفه إلى العرض المكتوب إن كان مناسباً.') },
      entryFaq(t('Türkiye', 'تركيا')),
      travelRequestFaq,
    ],
    seo: {
      title: t('Türkiye Holiday Packages from Riyadh | Airzone Travel', 'باقات سياحية إلى تركيا من الرياض | إيرزون للسفر والسياحة'),
      description: t('Turkey holiday packages planned from Riyadh: Istanbul, Cappadocia and the coast over 4 to 11 nights, with flights, hotels and transfers in one written proposal.', 'باقات تركيا السياحية من الرياض: إسطنبول وكابادوكيا والساحل لمدة 4 إلى 11 ليلة، مع الطيران والفنادق والتنقلات في عرض مكتوب واحد.'),
    },
    updated,
  },

  '/destinations/maldives': {
    name: t('Maldives', 'المالديف'),
    photo: 'maldives',
    offer: 'maldives',
    h1: t('Maldives holiday and honeymoon packages from Riyadh', 'باقات المالديف وشهر العسل من الرياض'),
    answer: t(
      'Airzone Travel & Tourism arranges Maldives holidays and honeymoons from its office in Al Malaz, Riyadh. Suggested stays run from 4 to 7 nights, with flights, the resort and the transfer from Malé by speedboat or seaplane planned together. Send your dates, travellers and budget range, and the team replies with written options before anything is booked.',
      'ترتّب إيرزون للسفر والسياحة رحلات المالديف وشهر العسل من مكتبها في حي الملز بالرياض. تتراوح الإقامة المقترحة بين 4 و7 ليالٍ، مع تخطيط الطيران والمنتجع والانتقال من ماليه بالقارب السريع أو الطائرة المائية معاً. أرسل تواريخك وعدد المسافرين ونطاق ميزانيتك، ويرد الفريق بخيارات مكتوبة قبل إتمام أي حجز.'),
    lead: t('One island, one resort, chosen for the occasion.', 'جزيرة ومنتجع يُختاران وفق المناسبة.'),
    text: t('Tell us whether it is a honeymoon, a family holiday or a short rest, and the team matches the resort and transfer to it.', 'أخبرنا إن كانت الرحلة لشهر العسل أو عطلة عائلية أو راحة قصيرة، ويختار الفريق المنتجع وطريقة الانتقال المناسبين لها.'),
    arrange: { title: t('What a Maldives trip can include', 'ما قد تشمله رحلة المالديف'), items: [
      t('Resorts on their own islands, with beach or overwater villas', 'منتجعات على جزر خاصة بها، مع فلل شاطئية أو فوق الماء'),
      t('Transfers from Malé by speedboat, seaplane or domestic flight, depending on the resort', 'الانتقال من ماليه بالقارب السريع أو الطائرة المائية أو رحلة داخلية بحسب موقع المنتجع'),
      t('Meal plans from breakfast only to all-inclusive, as each resort offers them', 'خطط وجبات من الإفطار فقط إلى الشامل كلياً بحسب ما يقدمه كل منتجع'),
      t('Honeymoon requests passed to the resort, such as a private dinner', 'نقل طلبات شهر العسل إلى المنتجع، مثل عشاء خاص'),
      t('A stopover in another city on the way, if you want to combine the trip', 'التوقف في مدينة أخرى في الطريق إن رغبت في الجمع بين وجهتين'),
    ] },
    steps: travelRequestSteps(t('The team shortlists resorts that suit the occasion and budget, and checks the flights and the transfer for your dates.', 'يختار الفريق منتجعات تناسب المناسبة والميزانية، ويراجع الطيران والانتقال لتواريخك.')),
    send: [
      t('Travel dates and number of nights', 'تواريخ السفر وعدد الليالي'),
      t('The occasion: honeymoon, family holiday or rest', 'المناسبة: شهر عسل أو عطلة عائلية أو راحة'),
      t('Who is travelling, with children’s ages', 'من سيسافر مع أعمار الأطفال'),
      t('Villa preference (beach or overwater) and meal plan', 'نوع الفيلا المفضل (شاطئية أو فوق الماء) وخطة الوجبات'),
      t('Budget range', 'نطاق الميزانية'),
    ],
    table: {
      title: t('When is a good time to visit the Maldives?', 'متى يناسب السفر إلى المالديف؟'),
      caption: seasonCaption,
      head: seasonHead,
      rows: [
        [t('December to April', 'من ديسمبر إلى أبريل'), t('Drier, sunnier months and the busiest season', 'أشهر أكثر جفافاً وإشراقاً، وهي ذروة الموسم')],
        [t('May to November', 'من مايو إلى نوفمبر'), t('More rain and wind, usually in short spells; resorts stay open', 'أمطار ورياح أكثر تأتي غالباً على فترات قصيرة، وتبقى المنتجعات مفتوحة')],
        saudiHolidays,
      ],
    },
    faqs: [
      { q: t('How do you get from Malé to the resort?', 'كيف أصل من ماليه إلى المنتجع؟'),
        a: t('It depends on where the resort is. Resorts near Malé are reached by speedboat; more distant atolls by seaplane, or by a domestic flight and then a boat. Seaplanes fly in daylight only, which can affect arrival times. The transfer is confirmed with the resort in your proposal.', 'يعتمد ذلك على موقع المنتجع. يُوصل إلى المنتجعات القريبة من ماليه بالقارب السريع، وإلى الجزر الأبعد بالطائرة المائية أو برحلة داخلية ثم بالقارب. تطير الطائرات المائية في النهار فقط، وقد يؤثر ذلك في موعد الوصول. يُؤكَّد الانتقال مع المنتجع في العرض المكتوب.') },
      { q: t('Beach villa or overwater villa: which should I choose?', 'فيلا شاطئية أم فيلا فوق الماء: أيهما أختار؟'),
        a: t('Overwater villas sit above the lagoon with direct access to the sea and suit couples. Beach villas open onto the sand and often suit families with young children. Some resorts set age rules for overwater villas, which the team checks for you.', 'تقع الفلل فوق الماء على البحيرة مع وصول مباشر إلى البحر وتناسب الأزواج، أما الفلل الشاطئية فتطل على الرمال وتناسب غالباً العائلات مع الأطفال الصغار. تضع بعض المنتجعات شروطاً عمرية للفلل فوق الماء، ويتحقق الفريق منها لك.') },
      { q: t('Is the Maldives suitable for families?', 'هل المالديف مناسبة للعائلات؟'),
        a: t('Yes. Many resorts welcome children, and some have kids’ clubs, while others are for adults only. Share the children’s ages so that only suitable resorts are proposed.', 'نعم. ترحب منتجعات كثيرة بالأطفال ولدى بعضها أندية للأطفال، بينما يقتصر بعضها على البالغين. شاركنا أعمار الأطفال لنقترح المنتجعات المناسبة فقط.') },
      entryFaq(t('the Maldives', 'المالديف')),
      travelRequestFaq,
    ],
    seo: {
      title: t('Maldives Packages from Riyadh | Airzone Travel & Tourism', 'باقات المالديف من الرياض | إيرزون للسفر والسياحة'),
      description: t('Maldives holiday and honeymoon packages from Riyadh: 4 to 7 nights with flights, the resort and speedboat or seaplane transfers, in one written proposal.', 'باقات المالديف وشهر العسل من الرياض: 4 إلى 7 ليالٍ تشمل الطيران والمنتجع والانتقال بالقارب أو الطائرة المائية، بعرض مكتوب من إيرزون للسفر والسياحة.'),
    },
    updated,
  },

  '/destinations/bali': {
    name: t('Bali', 'بالي'),
    photo: 'bali',
    offer: 'bali',
    h1: t('Bali holiday and honeymoon packages from Riyadh', 'باقات بالي وشهر العسل من الرياض'),
    answer: t(
      'Airzone Travel & Tourism plans Bali holidays and honeymoons from its office in Al Malaz, Riyadh. Suggested trips last 8 or 10 days and can combine Ubud’s rice terraces with a beach area, with flights, villas or hotels and transfers in one plan. Send your dates, travellers and budget range, and the team replies with a written proposal before anything is booked.',
      'تخطط إيرزون للسفر والسياحة رحلات بالي وشهر العسل من مكتبها في حي الملز بالرياض. تستمر الرحلات المقترحة 8 أو 10 أيام، ويمكن أن تجمع مدرجات الأرز في أوبود مع منطقة شاطئية، مع الطيران والفلل أو الفنادق والتنقلات في خطة واحدة. أرسل تواريخك وعدد المسافرين ونطاق ميزانيتك، ويرد الفريق بعرض مكتوب قبل إتمام أي حجز.'),
    lead: t('Terraces, temples and coast, in one plan.', 'مدرجات ومعابد وساحل في خطة واحدة.'),
    text: t('Tell us how you like to travel, and the team suggests how to divide your days between areas of the island.', 'أخبرنا كيف تفضّل السفر، ويقترح الفريق كيف توزَّع أيامك بين مناطق الجزيرة.'),
    arrange: { title: t('What a Bali trip can include', 'ما قد تشمله رحلة بالي'), items: [
      t('Ubud for rice terraces, temples and a quieter, green setting', 'أوبود لمدرجات الأرز والمعابد وأجواء خضراء أكثر هدوءاً'),
      t('Beach areas such as Nusa Dua, Jimbaran or Seminyak', 'مناطق شاطئية مثل نوسا دوا أو جيمباران أو سيمينياك'),
      t('Private pool villas, a frequent request for honeymoons', 'فلل بمسابح خاصة، وهي طلب متكرر لشهر العسل'),
      t('Day tours to temples, waterfalls and viewpoints, where available', 'جولات يومية إلى المعابد والشلالات ونقاط المشاهدة حين تتوفر'),
      t('Transfers between each area of the island', 'التنقلات بين مناطق الجزيرة'),
    ] },
    steps: travelRequestSteps(t('The team plans how to split your days between areas and checks flights, stays and transfers for your dates.', 'يخطط الفريق توزيع أيامك بين المناطق ويراجع الطيران والإقامة والتنقلات لتواريخك.')),
    send: [
      t('Travel dates and number of days', 'تواريخ السفر وعدد الأيام'),
      t('The occasion: honeymoon, family trip or friends', 'المناسبة: شهر عسل أو رحلة عائلية أو مع الأصدقاء'),
      t('Who is travelling, with children’s ages', 'من سيسافر مع أعمار الأطفال'),
      t('What you want most: culture, beaches or nature', 'ما يهمك أكثر: الثقافة أو الشواطئ أو الطبيعة'),
      t('Dietary needs, such as halal meals', 'الاحتياجات الغذائية، مثل الوجبات الحلال'),
      t('Budget range and preferred stay: villa or hotel', 'نطاق الميزانية ونوع الإقامة المفضل: فيلا أو فندق'),
    ],
    table: {
      title: t('When is a good time to visit Bali?', 'متى يناسب السفر إلى بالي؟'),
      caption: seasonCaption,
      head: seasonHead,
      rows: [
        [t('April to October', 'من أبريل إلى أكتوبر'), t('Dry season with sunnier days; July and August are the busiest months', 'موسم الجفاف بأيام أكثر إشراقاً، ويوليو وأغسطس أكثر الأشهر ازدحاماً')],
        [t('November to March', 'من نوفمبر إلى مارس'), t('Wet season, with heavy but often short tropical showers and greener scenery', 'موسم الأمطار بزخات استوائية غزيرة وقصيرة غالباً ومناظر أكثر خضرة')],
        saudiHolidays,
      ],
    },
    faqs: [
      { q: t('How many days do I need in Bali?', 'كم يوماً أحتاج في بالي؟'),
        a: t('The suggested trips last 8 or 10 days, which leaves time for two areas, such as Ubud and a beach, without rushing. Travel between areas is by road and can take longer than the distance suggests, so the team keeps transfer days light.', 'تستمر الرحلات المقترحة 8 أو 10 أيام، وهي مدة تكفي لمنطقتين مثل أوبود ومنطقة شاطئية دون استعجال. التنقل بين المناطق براً وقد يستغرق وقتاً أطول مما توحي به المسافة، لذلك يخفف الفريق برنامج أيام التنقل.') },
      { q: t('Is halal food available in Bali?', 'هل يتوفر الطعام الحلال في بالي؟'),
        a: t('Most people in Bali are Hindu, but halal restaurants, and hotels that can arrange halal meals, are found in the main tourist areas. Mention halal or other dietary needs with your request, and the team checks them with each hotel.', 'أغلب سكان بالي من الهندوس، لكن المطاعم الحلال والفنادق التي يمكنها توفير وجبات حلال موجودة في المناطق السياحية الرئيسية. اذكر حاجتك إلى الطعام الحلال أو غيرها في طلبك، ويتحقق الفريق منها مع كل فندق.') },
      { q: t('Is Bali a good choice for a honeymoon?', 'هل بالي خيار مناسب لشهر العسل؟'),
        a: t('Bali is often chosen for honeymoons, with private villas, quiet resorts and scenic day trips. Honeymoon requests can be included in the plan, subject to what each hotel offers.', 'تُختار بالي كثيراً لشهر العسل لما فيها من فلل خاصة ومنتجعات هادئة ورحلات يومية بمناظر جميلة. ويمكن إضافة طلبات شهر العسل إلى الخطة وفق ما يقدمه كل فندق.') },
      entryFaq(t('Indonesia', 'إندونيسيا')),
      travelRequestFaq,
    ],
    seo: {
      title: t('Bali Holiday Packages from Riyadh | Airzone Travel & Tourism', 'باقات بالي من الرياض | إيرزون للسفر والسياحة'),
      description: t('Bali holiday and honeymoon packages from Riyadh: 8 or 10 days combining Ubud and the beach, with flights, villas and transfers in one written proposal.', 'باقات بالي وشهر العسل من الرياض: 8 أو 10 أيام تجمع أوبود والشاطئ، مع الطيران والفلل والتنقلات بعرض مكتوب من إيرزون للسفر والسياحة.'),
    },
    updated,
  },
};

assertSamePaths('destinationPaths', destinationPaths, Object.keys(destinationGuides));
