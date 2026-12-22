import { assertSamePaths } from './route-paths';
import { moreDestinations } from './guide-index';
import { moreDestinationMeta } from './guide-seo';
import { entryFaq, saudiHolidays, seasonCaption, seasonHead, type DestinationGuide } from './travel-destinations';
import { travelRequestFaq, travelRequestSteps, type Text } from './travel-services';

/**
 * Destination guides added on 4 Nov 2026, after the travel team confirmed that it sells trips to Georgia,
 * Azerbaijan, Switzerland, London, Thailand, Malaysia, Singapore, Egypt and India. Same layout and accuracy
 * rules as config/travel-destinations.ts: no prices, offers, partnerships, flight availability, visa rules or
 * guarantees, and seasons are general patterns. These places have no suggested itinerary on /travel, so no
 * trip length is published; night counts in the answers are planning suggestions, worded as such.
 * Names, leads, photos and the planning line come from config/guide-index.ts (moreDestinations); the H1,
 * search title, description and date from config/guide-seo.ts.
 */
export type MoreDestinationGuide = Omit<DestinationGuide, 'offer'>;

const t = (en: string, ar: string): Text => ({ en, ar });
const answer = (where: { en: string; ar: string }, route: Text): Text => t(
  `Airzone Travel & Tourism plans ${where.en} holidays from its office in Al Malaz, Riyadh. ${route.en} Send your dates, travellers and budget range, and the team replies with a written proposal before anything is booked.`,
  `تخطط إيرزون للسفر والسياحة رحلات ${where.ar} من مكتبها في حي الملز بالرياض. ${route.ar} أرسل تواريخك وعدد المسافرين ونطاق ميزانيتك، ويرد الفريق بعرض مكتوب قبل إتمام أي حجز.`);
const card = (path: string) => ({ ...moreDestinations[path], ...moreDestinationMeta[path] });

export const moreDestinationGuides: Record<string, MoreDestinationGuide> = {
  '/destinations/georgia': {
    ...card('/destinations/georgia'),
    answer: answer(t('Georgia', 'جورجيا'), t(
      'A trip can combine Tbilisi, the mountains around Kazbegi and Batumi on the Black Sea, with flights, hotels and transfers in one plan.',
      'يمكن أن تجمع الرحلة تبليسي وجبال منطقة كازبيجي وباتومي على البحر الأسود، مع الطيران والفنادق والتنقلات في خطة واحدة.')),
    arrange: { title: t('What a Georgia trip can include', 'ما قد تشمله رحلة جورجيا'), items: [
      t('Tbilisi: the old town, the sulphur baths district and the cable car to Narikala Fortress', 'تبليسي: المدينة القديمة وحي الحمامات الكبريتية والتلفريك إلى قلعة ناريكالا'),
      t('Kazbegi (Stepantsminda) and Gergeti Trinity Church, by road past Ananuri Fortress', 'كازبيجي (ستيبانتسميندا) وكنيسة الثالوث في جيرجيتي، براً مروراً بقلعة أنانوري'),
      t('Batumi on the Black Sea, for the seafront and summer beach stays', 'باتومي على البحر الأسود للواجهة البحرية والإقامة الشاطئية في الصيف'),
      t('Gudauri in winter, for snow and skiing', 'غوداوري في الشتاء للثلوج والتزلج'),
      t('Day trips to the Kakheti region and the hilltop town of Sighnaghi', 'رحلات يومية إلى منطقة كاخيتي وبلدة سيغناغي على التلال'),
    ] },
    steps: travelRequestSteps(t('The team splits your nights between Tbilisi, the mountains and the coast, and checks flights, hotels and transfers for your dates.', 'يوزّع الفريق الليالي بين تبليسي والجبال والساحل، ويراجع الطيران والفنادق والتنقلات لتواريخك.')),
    send: [
      t('Travel dates and how many nights you have', 'تواريخ السفر وعدد الليالي المتاحة'),
      t('Who is travelling, with children’s ages', 'من سيسافر مع أعمار الأطفال'),
      t('Places to include: Tbilisi, Kazbegi, Batumi or others', 'الأماكن المطلوبة: تبليسي أو كازبيجي أو باتومي أو غيرها'),
      t('Budget range and preferred hotel standard', 'نطاق الميزانية وفئة الفندق المفضلة'),
      t('Each traveller’s nationality, so entry requirements can be checked', 'جنسية كل مسافر للتحقق من متطلبات الدخول'),
    ],
    table: {
      title: t('When is a good time to visit Georgia?', 'متى يناسب السفر إلى جورجيا؟'),
      caption: seasonCaption,
      head: seasonHead,
      rows: [
        [t('Spring (April–May)', 'الربيع (أبريل–مايو)'), t('Green and mild in Tbilisi; snow can remain on the high mountain roads', 'أجواء خضراء ومعتدلة في تبليسي، وقد تبقى الثلوج على الطرق الجبلية المرتفعة')],
        [t('Summer (June–August)', 'الصيف (يونيو–أغسطس)'), t('The main season: warm in Tbilisi, cooler in the mountains, and beach weather in Batumi', 'الموسم الرئيسي: دافئ في تبليسي وأبرد في الجبال، وطقس مناسب للشاطئ في باتومي')],
        [t('Autumn (September–October)', 'الخريف (سبتمبر–أكتوبر)'), t('Mild days and autumn colours in the countryside', 'أيام معتدلة وألوان الخريف في الريف')],
        [t('Winter (December–March)', 'الشتاء (ديسمبر–مارس)'), t('Ski season in Gudauri; the road to Kazbegi can close after heavy snow', 'موسم التزلج في غوداوري، وقد يُغلق الطريق إلى كازبيجي بعد تساقط الثلوج الكثيفة')],
        saudiHolidays,
      ],
    },
    faqs: [
      { q: t('How many nights do I need in Georgia?', 'كم ليلة أحتاج في جورجيا؟'),
        a: t('Five to seven nights is a comfortable start for Tbilisi and Kazbegi. Add two or three nights for Batumi, which is far from Tbilisi by road and is often reached by a domestic flight or train. The team adjusts the split to your dates and pace.', 'من خمس إلى سبع ليالٍ بداية مريحة لتبليسي وكازبيجي، ويمكن إضافة ليلتين أو ثلاث لباتومي البعيدة عن تبليسي براً، ويُوصل إليها غالباً برحلة داخلية أو بالقطار. ويعدّل الفريق التوزيع وفق تواريخك ووتيرتك.') },
      { q: t('Is halal food available in Georgia?', 'هل يتوفر الطعام الحلال في جورجيا؟'),
        a: t('Halal restaurants can be found in Tbilisi and Batumi, and some hotels can arrange halal meals. Mention halal or other dietary needs with your request, and the team checks them with each hotel.', 'توجد مطاعم حلال في تبليسي وباتومي، ويمكن لبعض الفنادق توفير وجبات حلال. اذكر حاجتك إلى الطعام الحلال أو غيرها في طلبك، ويتحقق الفريق منها مع كل فندق.') },
      { q: t('Can I combine Georgia and Azerbaijan in one trip?', 'هل يمكن الجمع بين جورجيا وأذربيجان في رحلة واحدة؟'),
        a: t('Yes. The two countries are neighbours, and Tbilisi and Baku are linked by short flights. Ask for both in your request, and the entry requirements for each country are checked for every traveller.', 'نعم. البلدان متجاوران، وترتبط تبليسي وباكو برحلات طيران قصيرة. اطلب الوجهتين في طلبك، ويُتحقق من متطلبات الدخول لكل بلد ولكل مسافر.') },
      { q: t('Is Georgia a good choice for a honeymoon?', 'هل جورجيا خيار مناسب لشهر العسل؟'),
        a: t('It can be, for couples who enjoy mountain scenery and city walks: a plan might pair Tbilisi’s old town with a mountain stay near Kazbegi, and Batumi on the Black Sea in summer. Honeymoon requests can be included in the plan, subject to what each hotel offers.', 'قد تكون كذلك للأزواج الذين يحبون المناظر الجبلية والتجول في المدن: يمكن أن تجمع الخطة بين المدينة القديمة في تبليسي وإقامة جبلية قرب كازبيجي، وباتومي على البحر الأسود في الصيف. ويمكن إضافة طلبات شهر العسل إلى الخطة وفق ما يقدمه كل فندق.') },
      entryFaq(t('Georgia', 'جورجيا')),
      travelRequestFaq,
    ],
  },

  '/destinations/azerbaijan': {
    ...card('/destinations/azerbaijan'),
    answer: answer(t('Azerbaijan', 'أذربيجان'), t(
      'A trip usually starts in Baku and can add the mountains of Gabala and Shahdag, with flights, hotels and transfers in one plan.',
      'تبدأ الرحلة عادة في باكو، ويمكن أن تضيف جبال قبالة وشاهداغ، مع الطيران والفنادق والتنقلات في خطة واحدة.')),
    arrange: { title: t('What an Azerbaijan trip can include', 'ما قد تشمله رحلة أذربيجان'), items: [
      t('Baku’s walled Old City, with the Maiden Tower and the Palace of the Shirvanshahs', 'مدينة باكو القديمة المسوّرة مع برج العذراء وقصر شيروانشاه'),
      t('Modern Baku: the seafront boulevard on the Caspian and the Flame Towers', 'باكو الحديثة: الكورنيش على بحر قزوين وأبراج اللهب'),
      t('Gabala, for mountain scenery, cable cars and resort hotels', 'قبالة للمناظر الجبلية والتلفريك والفنادق المنتجعية'),
      t('Shahdag mountain resort, for skiing in winter and cooler air in summer', 'منتجع شاهداغ الجبلي للتزلج في الشتاء والأجواء الأبرد في الصيف'),
      t('Day trips to Gobustan’s rock carvings and mud volcanoes, or to the palace town of Sheki', 'رحلات يومية إلى نقوش غوبوستان الصخرية وبراكينها الطينية، أو إلى مدينة شكي وقصرها'),
    ] },
    steps: travelRequestSteps(t('The team divides your nights between Baku and the mountains and checks flights, hotels and transfers for your dates.', 'يوزّع الفريق الليالي بين باكو والجبال، ويراجع الطيران والفنادق والتنقلات لتواريخك.')),
    send: [
      t('Travel dates and how many nights you have', 'تواريخ السفر وعدد الليالي المتاحة'),
      t('Who is travelling, with children’s ages', 'من سيسافر مع أعمار الأطفال'),
      t('Places to include: Baku, Gabala, Shahdag or others', 'الأماكن المطلوبة: باكو أو قبالة أو شاهداغ أو غيرها'),
      t('Budget range and preferred hotel standard', 'نطاق الميزانية وفئة الفندق المفضلة'),
      t('Each traveller’s nationality, so entry requirements can be checked', 'جنسية كل مسافر للتحقق من متطلبات الدخول'),
    ],
    table: {
      title: t('When is a good time to visit Azerbaijan?', 'متى يناسب السفر إلى أذربيجان؟'),
      caption: seasonCaption,
      head: seasonHead,
      rows: [
        [t('Spring (April–May)', 'الربيع (أبريل–مايو)'), t('Mild weather for walking in Baku and green mountain scenery', 'طقس معتدل للتجول في باكو ومناظر جبلية خضراء')],
        [t('Summer (June–August)', 'الصيف (يونيو–أغسطس)'), t('Hot in Baku and cooler in Gabala and Shahdag; the busiest season', 'حار في باكو وأبرد في قبالة وشاهداغ، وهو أكثر المواسم ازدحاماً')],
        [t('Autumn (September–October)', 'الخريف (سبتمبر–أكتوبر)'), t('Pleasant days and fewer crowds than in summer', 'أيام لطيفة وازدحام أقل من الصيف')],
        [t('Winter (December–March)', 'الشتاء (ديسمبر–مارس)'), t('Cold and often windy in Baku; ski season at Shahdag', 'بارد وكثير الرياح غالباً في باكو، وموسم التزلج في شاهداغ')],
        saudiHolidays,
      ],
    },
    faqs: [
      { q: t('How many nights do I need in Azerbaijan?', 'كم ليلة أحتاج في أذربيجان؟'),
        a: t('Three or four nights in Baku and two or three in Gabala or Shahdag is a comfortable start. The mountain resorts are a few hours from Baku by road, so the team keeps the transfer days light.', 'ثلاث أو أربع ليالٍ في باكو وليلتان أو ثلاث في قبالة أو شاهداغ بداية مريحة. وتبعد المنتجعات الجبلية بضع ساعات عن باكو براً، لذلك يخفف الفريق برنامج أيام التنقل.') },
      { q: t('Is halal food easy to find in Azerbaijan?', 'هل يسهل العثور على الطعام الحلال في أذربيجان؟'),
        a: t('Azerbaijan is a Muslim-majority country, and halal food is widely available. Mention any dietary needs with your request, and the team checks them with each hotel.', 'أذربيجان بلد ذو أغلبية مسلمة، والطعام الحلال متوفر على نطاق واسع. اذكر أي احتياجات غذائية في طلبك، ويتحقق الفريق منها مع كل فندق.') },
      { q: t('Can I combine Azerbaijan and Georgia in one trip?', 'هل يمكن الجمع بين أذربيجان وجورجيا في رحلة واحدة؟'),
        a: t('Yes. Baku and Tbilisi are linked by short flights, so the two countries combine well. Ask for both in your request, and the entry requirements for each country are checked for every traveller.', 'نعم. ترتبط باكو وتبليسي برحلات طيران قصيرة، لذا يسهل الجمع بين البلدين. اطلب الوجهتين في طلبك، ويُتحقق من متطلبات الدخول لكل بلد ولكل مسافر.') },
      { q: t('Is Azerbaijan a good choice for a honeymoon?', 'هل أذربيجان خيار مناسب لشهر العسل؟'),
        a: t('It can be, for couples who want a city break with mountain air: Baku’s Old City and Caspian seafront, then a resort stay in Gabala or Shahdag. Honeymoon requests can be included in the plan, subject to what each hotel offers.', 'قد تكون كذلك للأزواج الذين يريدون الجمع بين المدينة وأجواء الجبال: المدينة القديمة في باكو والكورنيش على بحر قزوين، ثم إقامة في منتجع في قبالة أو شاهداغ. ويمكن إضافة طلبات شهر العسل إلى الخطة وفق ما يقدمه كل فندق.') },
      entryFaq(t('Azerbaijan', 'أذربيجان')),
      travelRequestFaq,
    ],
  },

  '/destinations/switzerland': {
    ...card('/destinations/switzerland'),
    answer: answer(t('Switzerland', 'سويسرا'), t(
      'A trip can combine lake towns such as Lucerne and Geneva with mountain bases such as Interlaken and Zermatt, with flights, hotels and rail or car travel in one plan.',
      'يمكن أن تجمع الرحلة مدن البحيرات مثل لوسيرن وجنيف مع المناطق الجبلية مثل إنترلاكن وزيرمات، مع الطيران والفنادق والتنقل بالقطار أو السيارة في خطة واحدة.')),
    arrange: { title: t('What a Switzerland trip can include', 'ما قد تشمله رحلة سويسرا'), items: [
      t('Lucerne, with excursions to Mount Pilatus and Mount Titlis', 'لوسيرن مع رحلات إلى جبل بيلاتوس وجبل تيتليس'),
      t('Interlaken, between two lakes, as a base for the Jungfrau region', 'إنترلاكن بين بحيرتين، قاعدةً لاستكشاف منطقة يونغفراو'),
      t('Zermatt, a car-free village below the Matterhorn', 'زيرمات، قرية خالية من السيارات أسفل جبل ماترهورن'),
      t('Geneva and Montreux on Lake Geneva', 'جنيف ومونترو على بحيرة جنيف'),
      t('Scenic train journeys, such as the Glacier Express, where they fit the route', 'رحلات القطارات ذات المناظر الخلابة، مثل قطار غليشر إكسبريس، حين تناسب المسار'),
    ] },
    steps: travelRequestSteps(t('The team plans the route between lakes and mountains and checks flights, hotels and rail or car options for your dates.', 'يخطط الفريق المسار بين البحيرات والجبال، ويراجع الطيران والفنادق وخيارات القطار أو السيارة لتواريخك.')),
    send: [
      t('Travel dates and how many nights you have', 'تواريخ السفر وعدد الليالي المتاحة'),
      t('Who is travelling, with children’s ages', 'من سيسافر مع أعمار الأطفال'),
      t('Places to include, and whether you prefer lakes, mountains or both', 'الأماكن المطلوبة، وهل تفضّل البحيرات أم الجبال أم كليهما'),
      t('Train or car, if you have a preference', 'القطار أو السيارة إن كان لديك تفضيل'),
      t('Budget range and preferred hotel standard', 'نطاق الميزانية وفئة الفندق المفضلة'),
      t('Each traveller’s nationality, so entry requirements can be checked', 'جنسية كل مسافر للتحقق من متطلبات الدخول'),
    ],
    table: {
      title: t('When is a good time to visit Switzerland?', 'متى يناسب السفر إلى سويسرا؟'),
      caption: seasonCaption,
      head: seasonHead,
      rows: [
        [t('Summer (June–September)', 'الصيف (يونيو–سبتمبر)'), t('Long days for lakes, mountain excursions and walking; the busiest season', 'أيام طويلة للبحيرات والرحلات الجبلية والمشي، وهو أكثر المواسم ازدحاماً')],
        [t('Winter (December–March)', 'الشتاء (ديسمبر–مارس)'), t('Snow in the mountains and the ski season; cold in the cities', 'ثلوج في الجبال وموسم التزلج، وبرودة في المدن')],
        [t('Spring and autumn (April–May, October–November)', 'الربيع والخريف (أبريل–مايو، أكتوبر–نوفمبر)'), t('Quieter; some mountain railways and cable cars close for maintenance between seasons', 'أهدأ، وقد تُغلق بعض القطارات الجبلية والتلفريكات للصيانة بين المواسم')],
        saudiHolidays,
      ],
    },
    faqs: [
      { q: t('How many nights do I need in Switzerland?', 'كم ليلة أحتاج في سويسرا؟'),
        a: t('Seven to ten nights allows two or three bases, such as Lucerne, Interlaken and Zermatt, without changing hotels too often. With fewer nights, one lake base and one mountain base is a comfortable plan.', 'من سبع إلى عشر ليالٍ تتيح الإقامة في منطقتين أو ثلاث، مثل لوسيرن وإنترلاكن وزيرمات، دون تغيير الفنادق كثيراً. ومع ليالٍ أقل، تكون الإقامة في منطقة على بحيرة وأخرى جبلية خطة مريحة.') },
      { q: t('Is it better to travel by train or by car?', 'هل الأفضل التنقل بالقطار أم بالسيارة؟'),
        a: t('Swiss trains reach most towns and mountain stations, and Zermatt can only be reached by train or taxi from the last village. A car gives families more flexibility between smaller places. The team can plan either and explains the trade-offs for your route.', 'تصل القطارات السويسرية إلى معظم المدن والمحطات الجبلية، ولا يمكن الوصول إلى زيرمات إلا بالقطار أو سيارة الأجرة من آخر قرية قبلها. وتمنح السيارة العائلات مرونة أكبر بين الأماكن الصغيرة. ويمكن للفريق التخطيط لأي من الخيارين وشرح المزايا لمسارك.') },
      { q: t('Is Switzerland a good choice for families?', 'هل سويسرا خيار مناسب للعائلات؟'),
        a: t('Yes. Lake towns, mountain excursions and easy walks suit many ages. Share the children’s ages so the team can suggest family rooms and a pace that suits them.', 'نعم. تناسب مدن البحيرات والرحلات الجبلية والمسارات السهلة أعماراً مختلفة. شاركنا أعمار الأطفال ليقترح الفريق غرفاً عائلية ووتيرة تناسبهم.') },
      { q: t('Is Switzerland a good choice for a honeymoon?', 'هل سويسرا خيار مناسب لشهر العسل؟'),
        a: t('It can be, for couples who enjoy lakes, mountain views and scenic train journeys: a lake town such as Lucerne or Montreux pairs well with a mountain village such as Zermatt. Honeymoon requests can be included in the plan, subject to what each hotel offers.', 'قد تكون كذلك للأزواج الذين يحبون البحيرات والإطلالات الجبلية ورحلات القطارات ذات المناظر الخلابة: تتناسب مدينة على بحيرة مثل لوسيرن أو مونترو مع قرية جبلية مثل زيرمات. ويمكن إضافة طلبات شهر العسل إلى الخطة وفق ما يقدمه كل فندق.') },
      entryFaq(t('Switzerland', 'سويسرا')),
      travelRequestFaq,
    ],
  },

  '/destinations/london': {
    ...card('/destinations/london'),
    answer: answer(t('London', 'لندن'), t(
      'A trip can combine central London’s landmarks, parks, museums and shopping with day trips beyond the city, with flights, hotels and transfers in one plan.',
      'يمكن أن تجمع الرحلة معالم وسط لندن وحدائقها ومتاحفها وأماكن التسوق فيها مع رحلات يومية خارج المدينة، مع الطيران والفنادق والتنقلات في خطة واحدة.')),
    arrange: { title: t('What a London trip can include', 'ما قد تشمله رحلة لندن'), items: [
      t('A hotel in a central area, such as Knightsbridge, Mayfair, Kensington or Marylebone', 'فندق في منطقة مركزية مثل نايتسبريدج أو مايفير أو كنسينغتون أو ماريلبون'),
      t('Landmarks such as Westminster, the Tower of London and the river Thames', 'معالم مثل وستمنستر وبرج لندن ونهر التايمز'),
      t('Museums, many of which have free general entry, such as the British Museum and the Natural History Museum', 'المتاحف، وكثير منها يتيح الدخول العام مجاناً، مثل المتحف البريطاني ومتحف التاريخ الطبيعي'),
      t('Shopping streets and department stores in the West End and Knightsbridge', 'شوارع التسوق والمتاجر الكبرى في ويست إند ونايتسبريدج'),
      t('Day trips to Windsor, Oxford, Cambridge, Bath or the Cotswolds', 'رحلات يومية إلى وندسور أو أكسفورد أو كامبريدج أو باث أو منطقة كوتسوولدز'),
    ] },
    steps: travelRequestSteps(t('The team shortlists hotels in the areas that suit you and checks flights, transfers and day trips for your dates.', 'يختار الفريق فنادق في المناطق التي تناسبك، ويراجع الطيران والتنقلات والرحلات اليومية لتواريخك.')),
    send: [
      t('Travel dates and how many nights you have', 'تواريخ السفر وعدد الليالي المتاحة'),
      t('Who is travelling, with children’s ages', 'من سيسافر مع أعمار الأطفال'),
      t('Preferred area or hotel standard', 'المنطقة أو فئة الفندق المفضلة'),
      t('Interests: sights, museums, shopping or day trips', 'الاهتمامات: المعالم أو المتاحف أو التسوق أو الرحلات اليومية'),
      t('Budget range', 'نطاق الميزانية'),
      t('Each traveller’s nationality, so entry requirements can be checked', 'جنسية كل مسافر للتحقق من متطلبات الدخول'),
    ],
    table: {
      title: t('When is a good time to visit London?', 'متى يناسب السفر إلى لندن؟'),
      caption: seasonCaption,
      head: seasonHead,
      rows: [
        [t('Spring (April–May)', 'الربيع (أبريل–مايو)'), t('Mild weather and parks in bloom', 'طقس معتدل وحدائق مزهرة')],
        [t('Summer (June–August)', 'الصيف (يونيو–أغسطس)'), t('The longest days and the busiest season', 'أطول الأيام وأكثر المواسم ازدحاماً')],
        [t('Autumn (September–October)', 'الخريف (سبتمبر–أكتوبر)'), t('Mild days and fewer crowds than in summer', 'أيام معتدلة وازدحام أقل من الصيف')],
        [t('Winter (November–February)', 'الشتاء (نوفمبر–فبراير)'), t('Cold, with short days; streets are decorated for the festive season in December', 'بارد وأيام قصيرة، وتتزين الشوارع لموسم الأعياد في ديسمبر')],
        saudiHolidays,
      ],
    },
    faqs: [
      { q: t('Which area of London is best to stay in?', 'ما أفضل منطقة للإقامة في لندن؟'),
        a: t('It depends on your plans. Areas near Hyde Park, such as Knightsbridge, Kensington, Marylebone and Bayswater, are central and close to parks, shops and museums. Tell the team what matters most, and the proposal suggests hotels in the areas that fit.', 'يعتمد ذلك على خططك. فالمناطق القريبة من هايد بارك، مثل نايتسبريدج وكنسينغتون وماريلبون وبايزووتر، مركزية وقريبة من الحدائق والمتاجر والمتاحف. أخبر الفريق بما يهمك أكثر، ويقترح العرض فنادق في المناطق المناسبة.') },
      { q: t('Can I combine London with Paris or Scotland?', 'هل يمكن الجمع بين لندن وباريس أو اسكتلندا؟'),
        a: t('Yes. Paris is reached from London by the Eurostar train, and Edinburgh by train or a short flight. Ask for both in your request; the entry requirements for each country are checked for every traveller.', 'نعم. يُوصل إلى باريس من لندن بقطار يوروستار، وإلى إدنبرة بالقطار أو برحلة طيران قصيرة. اطلب الوجهتين في طلبك، ويُتحقق من متطلبات الدخول لكل بلد ولكل مسافر.') },
      { q: t('Is halal food available in London?', 'هل يتوفر الطعام الحلال في لندن؟'),
        a: t('Yes. Halal restaurants are found across London, including many around Edgware Road. Mention any dietary needs with your request, and the team checks them with each hotel.', 'نعم. تنتشر المطاعم الحلال في أنحاء لندن، ومنها كثير حول شارع إدجوير رود. اذكر أي احتياجات غذائية في طلبك، ويتحقق الفريق منها مع كل فندق.') },
      entryFaq(t('the United Kingdom', 'المملكة المتحدة')),
      travelRequestFaq,
    ],
  },

  '/destinations/thailand': {
    ...card('/destinations/thailand'),
    answer: answer(t('Thailand', 'تايلاند'), t(
      'A trip often starts in Bangkok and continues to an island or beach area such as Phuket, Krabi or Koh Samui, with flights, hotels and transfers in one plan.',
      'تبدأ الرحلة غالباً في بانكوك وتستمر إلى جزيرة أو منطقة شاطئية مثل بوكيت أو كرابي أو كوه ساموي، مع الطيران والفنادق والتنقلات في خطة واحدة.')),
    arrange: { title: t('What a Thailand trip can include', 'ما قد تشمله رحلة تايلاند'), items: [
      t('Bangkok: the Grand Palace, temples, river trips and shopping', 'بانكوك: القصر الكبير والمعابد والرحلات النهرية والتسوق'),
      t('Phuket, for beaches and resorts on the Andaman Sea', 'بوكيت للشواطئ والمنتجعات على بحر أندامان'),
      t('Krabi and boat trips to the Phi Phi islands', 'كرابي ورحلات القوارب إلى جزر في في'),
      t('Koh Samui, in the Gulf of Thailand', 'كوه ساموي في خليج تايلاند'),
      t('Chiang Mai in the north, for mountains, temples and a cooler climate', 'شيانغ ماي في الشمال للجبال والمعابد والطقس الألطف'),
    ] },
    steps: travelRequestSteps(t('The team splits your days between Bangkok and the coast and checks flights, hotels and transfers for your dates.', 'يوزّع الفريق أيامك بين بانكوك والساحل، ويراجع الطيران والفنادق والتنقلات لتواريخك.')),
    send: [
      t('Travel dates and number of days', 'تواريخ السفر وعدد الأيام'),
      t('The occasion: honeymoon, family trip or friends', 'المناسبة: شهر عسل أو رحلة عائلية أو مع الأصدقاء'),
      t('Who is travelling, with children’s ages', 'من سيسافر مع أعمار الأطفال'),
      t('Places to include: Bangkok, Phuket, Krabi, Koh Samui or others', 'الأماكن المطلوبة: بانكوك أو بوكيت أو كرابي أو كوه ساموي أو غيرها'),
      t('Dietary needs, such as halal meals', 'الاحتياجات الغذائية، مثل الوجبات الحلال'),
      t('Budget range and preferred stay: villa or hotel', 'نطاق الميزانية ونوع الإقامة المفضل: فيلا أو فندق'),
    ],
    table: {
      title: t('When is a good time to visit Thailand?', 'متى يناسب السفر إلى تايلاند؟'),
      caption: seasonCaption,
      head: seasonHead,
      rows: [
        [t('November to February', 'من نوفمبر إلى فبراير'), t('Cooler and drier in most regions; the busiest season', 'أبرد وأكثر جفافاً في معظم المناطق، وهو أكثر المواسم ازدحاماً')],
        [t('March to May', 'من مارس إلى مايو'), t('The hottest months', 'أكثر الأشهر حرارة')],
        [t('June to October', 'من يونيو إلى أكتوبر'), t('Rainy season on the Andaman coast (Phuket, Krabi), with rougher seas; Koh Samui is often drier in these months', 'موسم الأمطار على ساحل أندامان (بوكيت وكرابي) مع بحر أكثر اضطراباً، وغالباً ما تكون كوه ساموي أكثر جفافاً في هذه الأشهر')],
        saudiHolidays,
      ],
    },
    faqs: [
      { q: t('How many days do I need in Thailand?', 'كم يوماً أحتاج في تايلاند؟'),
        a: t('Eight to ten days allows Bangkok and one beach area, such as Phuket or Krabi, without rushing. Domestic flights link Bangkok with the islands, and the team plans the connections on light days.', 'من ثمانية إلى عشرة أيام تكفي لبانكوك ومنطقة شاطئية واحدة مثل بوكيت أو كرابي دون استعجال. وتربط الرحلات الداخلية بانكوك بالجزر، ويخطط الفريق التنقلات في أيام خفيفة البرنامج.') },
      { q: t('Is halal food available in Thailand?', 'هل يتوفر الطعام الحلال في تايلاند؟'),
        a: t('Thailand has a Muslim community, especially in the south, and halal restaurants are found in Bangkok, Phuket and Krabi. Mention halal or other dietary needs with your request, and the team checks them with each hotel.', 'في تايلاند مجتمع مسلم، خاصة في الجنوب، وتوجد مطاعم حلال في بانكوك وبوكيت وكرابي. اذكر حاجتك إلى الطعام الحلال أو غيرها في طلبك، ويتحقق الفريق منها مع كل فندق.') },
      { q: t('Is Thailand a good choice for a honeymoon?', 'هل تايلاند خيار مناسب لشهر العسل؟'),
        a: t('Thailand is often chosen for honeymoons, with island resorts, private pool villas and boat trips. Honeymoon requests can be included in the plan, subject to what each hotel offers.', 'تُختار تايلاند كثيراً لشهر العسل لما فيها من منتجعات الجزر والفلل ذات المسابح الخاصة ورحلات القوارب. ويمكن إضافة طلبات شهر العسل إلى الخطة وفق ما يقدمه كل فندق.') },
      entryFaq(t('Thailand', 'تايلاند')),
      travelRequestFaq,
    ],
  },

  '/destinations/malaysia': {
    ...card('/destinations/malaysia'),
    answer: answer(t('Malaysia', 'ماليزيا'), t(
      'A trip can combine Kuala Lumpur with the Genting or Cameron highlands and an island such as Langkawi or Penang, with flights, hotels and transfers in one plan.',
      'يمكن أن تجمع الرحلة كوالالمبور مع مرتفعات جنتنج أو كاميرون وجزيرة مثل لنكاوي أو بينانغ، مع الطيران والفنادق والتنقلات في خطة واحدة.')),
    arrange: { title: t('What a Malaysia trip can include', 'ما قد تشمله رحلة ماليزيا'), items: [
      t('Kuala Lumpur: the Petronas Twin Towers, Batu Caves and shopping districts', 'كوالالمبور: برجا بتروناس التوأمان وكهوف باتو ومناطق التسوق'),
      t('Genting Highlands, with a cable car, resorts and family attractions', 'مرتفعات جنتنج مع التلفريك والمنتجعات والأنشطة العائلية'),
      t('Cameron Highlands, for tea plantations and a cooler climate', 'مرتفعات كاميرون لمزارع الشاي والطقس الألطف'),
      t('Langkawi, for beaches, island tours and the cable car', 'لنكاوي للشواطئ وجولات الجزر والتلفريك'),
      t('Penang, for the heritage streets of George Town and its food', 'بينانغ لشوارع جورج تاون التراثية وأطباقها'),
    ] },
    steps: travelRequestSteps(t('The team combines the city, the highlands and an island in one route and checks flights, hotels and transfers for your dates.', 'يجمع الفريق المدينة والمرتفعات وجزيرة في مسار واحد، ويراجع الطيران والفنادق والتنقلات لتواريخك.')),
    send: [
      t('Travel dates and how many nights you have', 'تواريخ السفر وعدد الليالي المتاحة'),
      t('Who is travelling, with children’s ages', 'من سيسافر مع أعمار الأطفال'),
      t('Places to include: Kuala Lumpur, the highlands, Langkawi, Penang or others', 'الأماكن المطلوبة: كوالالمبور أو المرتفعات أو لنكاوي أو بينانغ أو غيرها'),
      t('Budget range and preferred hotel standard', 'نطاق الميزانية وفئة الفندق المفضلة'),
      t('Each traveller’s nationality, so entry requirements can be checked', 'جنسية كل مسافر للتحقق من متطلبات الدخول'),
    ],
    table: {
      title: t('When is a good time to visit Malaysia?', 'متى يناسب السفر إلى ماليزيا؟'),
      caption: seasonCaption,
      head: seasonHead,
      rows: [
        [t('All year', 'طوال العام'), t('Hot and humid, with tropical showers that are often short; the highlands are cooler', 'حار ورطب مع زخات استوائية قصيرة غالباً، والمرتفعات أبرد')],
        [t('November to March', 'من نوفمبر إلى مارس'), t('Generally drier on Langkawi and the west coast; the monsoon brings heavy rain and rough seas to the east coast', 'أكثر جفافاً عموماً في لنكاوي والساحل الغربي، بينما تجلب الرياح الموسمية أمطاراً غزيرة وبحراً مضطرباً إلى الساحل الشرقي')],
        [t('April to October', 'من أبريل إلى أكتوبر'), t('The main season for the east-coast islands; afternoon showers are common elsewhere', 'الموسم الرئيسي لجزر الساحل الشرقي، وزخات بعد الظهر شائعة في المناطق الأخرى')],
        saudiHolidays,
      ],
    },
    faqs: [
      { q: t('How many nights do I need in Malaysia?', 'كم ليلة أحتاج في ماليزيا؟'),
        a: t('Seven to ten nights allows Kuala Lumpur, a highland stay and an island such as Langkawi or Penang. With fewer nights, Kuala Lumpur and one other area is a comfortable plan.', 'من سبع إلى عشر ليالٍ تكفي لكوالالمبور وإقامة في المرتفعات وجزيرة مثل لنكاوي أو بينانغ. ومع ليالٍ أقل، تكون كوالالمبور ومنطقة أخرى خطة مريحة.') },
      { q: t('Is Malaysia suitable for families?', 'هل ماليزيا مناسبة للعائلات؟'),
        a: t('Yes. Malaysia is a Muslim-majority country where halal food is widely available, and it has family attractions in Kuala Lumpur and Genting. Share the children’s ages so the team can suggest suitable hotels and a comfortable pace.', 'نعم. ماليزيا بلد ذو أغلبية مسلمة يتوفر فيه الطعام الحلال على نطاق واسع، وفيها أنشطة عائلية في كوالالمبور وجنتنج. شاركنا أعمار الأطفال ليقترح الفريق فنادق مناسبة ووتيرة مريحة.') },
      { q: t('Is Langkawi good for a honeymoon?', 'هل لنكاوي مناسبة لشهر العسل؟'),
        a: t('Langkawi is often chosen for honeymoons, with beach resorts, island tours and rainforest scenery. Honeymoon requests can be included in the plan, subject to what each hotel offers.', 'تُختار لنكاوي كثيراً لشهر العسل لما فيها من منتجعات شاطئية وجولات بين الجزر ومناظر الغابات المطيرة. ويمكن إضافة طلبات شهر العسل إلى الخطة وفق ما يقدمه كل فندق.') },
      entryFaq(t('Malaysia', 'ماليزيا')),
      travelRequestFaq,
    ],
  },

  '/destinations/singapore': {
    ...card('/destinations/singapore'),
    answer: answer(t('Singapore', 'سنغافورة'), t(
      'A short city break can cover Marina Bay, Gardens by the Bay and Sentosa, on its own or combined with Malaysia, Thailand or Bali, with flights, hotels and transfers in one plan.',
      'يمكن أن تشمل العطلة القصيرة في المدينة مارينا باي وحدائق الخليج وجزيرة سنتوسا، وحدها أو مع ماليزيا أو تايلاند أو بالي، مع الطيران والفنادق والتنقلات في خطة واحدة.')),
    arrange: { title: t('What a Singapore trip can include', 'ما قد تشمله رحلة سنغافورة'), items: [
      t('Marina Bay and Gardens by the Bay', 'مارينا باي وحدائق الخليج'),
      t('Sentosa Island, for beaches, a theme park and an aquarium', 'جزيرة سنتوسا للشواطئ ومدينة الألعاب والأحواض المائية'),
      t('Singapore Zoo and the Night Safari', 'حديقة حيوان سنغافورة ورحلة السفاري الليلية'),
      t('Kampong Glam and the Sultan Mosque, and shopping on Orchard Road', 'حي كامبونغ غلام ومسجد السلطان، والتسوق في شارع أورتشارد'),
      t('A combined trip with Malaysia, Thailand or Bali', 'رحلة مشتركة مع ماليزيا أو تايلاند أو بالي'),
    ] },
    steps: travelRequestSteps(t('The team plans your nights in Singapore, and any onward stop, and checks flights, hotels and transfers for your dates.', 'يخطط الفريق لياليك في سنغافورة وأي محطة تالية، ويراجع الطيران والفنادق والتنقلات لتواريخك.')),
    send: [
      t('Travel dates and how many nights you have', 'تواريخ السفر وعدد الليالي المتاحة'),
      t('Who is travelling, with children’s ages', 'من سيسافر مع أعمار الأطفال'),
      t('Whether you want to combine Singapore with another country', 'هل ترغب في الجمع بين سنغافورة وبلد آخر'),
      t('Budget range and preferred hotel standard', 'نطاق الميزانية وفئة الفندق المفضلة'),
      t('Each traveller’s nationality, so entry requirements can be checked', 'جنسية كل مسافر للتحقق من متطلبات الدخول'),
    ],
    table: {
      title: t('When is a good time to visit Singapore?', 'متى يناسب السفر إلى سنغافورة؟'),
      caption: seasonCaption,
      head: seasonHead,
      rows: [
        [t('All year', 'طوال العام'), t('Warm and humid, with rain possible in any month', 'دافئ ورطب، والأمطار محتملة في أي شهر')],
        [t('February to April', 'من فبراير إلى أبريل'), t('Often the driest and sunniest months', 'غالباً أكثر الأشهر جفافاً وإشراقاً')],
        [t('November to January', 'من نوفمبر إلى يناير'), t('Usually the wettest months, with heavy showers', 'عادة أكثر الأشهر مطراً، مع زخات غزيرة')],
        saudiHolidays,
      ],
    },
    faqs: [
      { q: t('How many nights do I need in Singapore?', 'كم ليلة أحتاج في سنغافورة؟'),
        a: t('Three or four nights covers the main sights, including Marina Bay, Sentosa and the zoo. Add nights if you are travelling with children or want a slower pace.', 'ثلاث أو أربع ليالٍ تكفي لأبرز المعالم، ومنها مارينا باي وسنتوسا وحديقة الحيوان. أضف ليالي إن كنت مسافراً مع أطفال أو تفضّل وتيرة أبطأ.') },
      { q: t('Is halal food easy to find in Singapore?', 'هل يسهل العثور على الطعام الحلال في سنغافورة؟'),
        a: t('Yes. Many restaurants and food courts are halal-certified by the Islamic Religious Council of Singapore (MUIS). Mention any dietary needs with your request, and the team checks them with each hotel.', 'نعم. كثير من المطاعم ومجمعات الطعام حاصلة على شهادة الحلال من المجلس الإسلامي الديني في سنغافورة (MUIS). اذكر أي احتياجات غذائية في طلبك، ويتحقق الفريق منها مع كل فندق.') },
      { q: t('Can I combine Singapore with Malaysia?', 'هل يمكن الجمع بين سنغافورة وماليزيا؟'),
        a: t('Yes. Kuala Lumpur is a short flight from Singapore, or a longer journey by road. Ask for both in your request; the entry requirements for each country are checked for every traveller.', 'نعم. تبعد كوالالمبور رحلة طيران قصيرة عن سنغافورة، أو رحلة أطول براً. اطلب الوجهتين في طلبك، ويُتحقق من متطلبات الدخول لكل بلد ولكل مسافر.') },
      entryFaq(t('Singapore', 'سنغافورة')),
      travelRequestFaq,
    ],
  },

  '/destinations/egypt': {
    ...card('/destinations/egypt'),
    answer: answer(t('Egypt', 'مصر'), t(
      'A trip can combine Cairo and the pyramids of Giza with a Nile journey between Luxor and Aswan or a Red Sea resort, with flights, hotels and transfers in one plan.',
      'يمكن أن تجمع الرحلة القاهرة وأهرامات الجيزة مع رحلة نيلية بين الأقصر وأسوان أو منتجع على البحر الأحمر، مع الطيران والفنادق والتنقلات في خطة واحدة.')),
    arrange: { title: t('What an Egypt trip can include', 'ما قد تشمله رحلة مصر'), items: [
      t('Cairo and Giza: the pyramids, the Sphinx and the Grand Egyptian Museum', 'القاهرة والجيزة: الأهرامات وأبو الهول والمتحف المصري الكبير'),
      t('Historic Cairo: Al-Azhar, the Citadel and Khan el-Khalili market', 'القاهرة التاريخية: الأزهر والقلعة وسوق خان الخليلي'),
      t('A Nile cruise between Luxor and Aswan, usually three or four nights', 'رحلة نيلية بين الأقصر وأسوان، تستغرق عادة ثلاث أو أربع ليالٍ'),
      t('Red Sea resorts such as Sharm El Sheikh, Hurghada or El Gouna', 'منتجعات البحر الأحمر مثل شرم الشيخ أو الغردقة أو الجونة'),
      t('Alexandria on the Mediterranean, as a day trip or a short stay', 'الإسكندرية على البحر المتوسط، رحلةً يومية أو إقامة قصيرة'),
    ] },
    steps: travelRequestSteps(t('The team plans how to combine Cairo, the Nile and the coast and checks flights, hotels, cruises and transfers for your dates.', 'يخطط الفريق كيف تجمع بين القاهرة والنيل والساحل، ويراجع الطيران والفنادق والرحلات النيلية والتنقلات لتواريخك.')),
    send: [
      t('Travel dates and how many nights you have', 'تواريخ السفر وعدد الليالي المتاحة'),
      t('Who is travelling, with children’s ages', 'من سيسافر مع أعمار الأطفال'),
      t('Places to include: Cairo, a Nile cruise, the Red Sea or Alexandria', 'الأماكن المطلوبة: القاهرة أو رحلة نيلية أو البحر الأحمر أو الإسكندرية'),
      t('Budget range and preferred hotel standard', 'نطاق الميزانية وفئة الفندق المفضلة'),
      t('Each traveller’s nationality, so entry requirements can be checked', 'جنسية كل مسافر للتحقق من متطلبات الدخول'),
    ],
    table: {
      title: t('When is a good time to visit Egypt?', 'متى يناسب السفر إلى مصر؟'),
      caption: seasonCaption,
      head: seasonHead,
      rows: [
        [t('October to April', 'من أكتوبر إلى أبريل'), t('Milder weather for sightseeing in Cairo, Luxor and Aswan; evenings can be cool in winter', 'طقس أكثر اعتدالاً لزيارة المعالم في القاهرة والأقصر وأسوان، وقد تكون الأمسيات باردة في الشتاء')],
        [t('May to September', 'من مايو إلى سبتمبر'), t('Very hot in Luxor and Aswan; the Red Sea resorts remain popular for beach holidays', 'حار جداً في الأقصر وأسوان، وتبقى منتجعات البحر الأحمر مقصداً للعطلات الشاطئية')],
        saudiHolidays,
      ],
    },
    faqs: [
      { q: t('How many nights do I need in Egypt?', 'كم ليلة أحتاج في مصر؟'),
        a: t('Seven to ten nights allows Cairo with either a Nile cruise or a Red Sea resort. Seeing all three is easier with ten nights or more, linked by domestic flights.', 'من سبع إلى عشر ليالٍ تكفي للقاهرة مع رحلة نيلية أو منتجع على البحر الأحمر. أما الجمع بين الثلاثة فيكون أسهل مع عشر ليالٍ أو أكثر تربطها رحلات داخلية.') },
      { q: t('Sharm El Sheikh or Hurghada: which should I choose?', 'شرم الشيخ أم الغردقة: أيهما أختار؟'),
        a: t('Both are Red Sea resorts for beaches, snorkelling and diving. Sharm El Sheikh, in South Sinai, is known for coral reefs such as Ras Mohammed. Hurghada and nearby El Gouna are on the mainland coast and closer to Luxor by road. The team suggests resorts that fit your plans.', 'كلاهما منتجع على البحر الأحمر للشواطئ والغطس السطحي والغوص. تشتهر شرم الشيخ في جنوب سيناء بشعابها المرجانية مثل رأس محمد، بينما تقع الغردقة والجونة القريبة منها على ساحل البر الرئيسي وهما أقرب إلى الأقصر براً. ويقترح الفريق المنتجعات المناسبة لخططك.') },
      { q: t('Is Egypt suitable for families?', 'هل مصر مناسبة للعائلات؟'),
        a: t('Yes. The pyramids and museums interest many ages, and many Red Sea resorts have pools and activities for children. Share the children’s ages so the team can plan a comfortable pace.', 'نعم. تجذب الأهرامات والمتاحف أعماراً مختلفة، ولدى كثير من منتجعات البحر الأحمر مسابح وأنشطة للأطفال. شاركنا أعمار الأطفال ليخطط الفريق وتيرة مريحة.') },
      entryFaq(t('Egypt', 'مصر')),
      travelRequestFaq,
    ],
  },

  '/destinations/india': {
    ...card('/destinations/india'),
    answer: answer(t('India', 'الهند'), t(
      'A trip can follow the Golden Triangle of Delhi, Agra and Jaipur, or head south to Kerala’s backwaters and hills, with flights, hotels and transfers in one plan.',
      'يمكن أن تسلك الرحلة المثلث الذهبي بين دلهي وأغرا وجايبور، أو تتجه جنوباً إلى بحيرات كيرالا الداخلية ومرتفعاتها، مع الطيران والفنادق والتنقلات في خطة واحدة.')),
    arrange: { title: t('What an India trip can include', 'ما قد تشمله رحلة الهند'), items: [
      t('Delhi: the Red Fort, Jama Masjid, Humayun’s Tomb and Qutub Minar', 'دلهي: القلعة الحمراء والمسجد الجامع وضريح همايون ومنارة قطب'),
      t('Agra and the Taj Mahal, which is closed to visitors on Fridays', 'أغرا وتاج محل، المغلق أمام الزوار يوم الجمعة'),
      t('Jaipur: the Amber Fort, the City Palace and Hawa Mahal', 'جايبور: قلعة العنبر وقصر المدينة وقصر الرياح'),
      t('Kerala: a houseboat on the backwaters and the tea hills of Munnar', 'كيرالا: قارب سكني في البحيرات الداخلية ومرتفعات الشاي في مونار'),
      t('Goa, for beaches', 'غوا للشواطئ'),
    ] },
    steps: travelRequestSteps(t('The team plans the route for the region you choose and checks flights, hotels and road transfers for your dates.', 'يخطط الفريق المسار للمنطقة التي تختارها، ويراجع الطيران والفنادق والتنقلات البرية لتواريخك.')),
    send: [
      t('Travel dates and how many nights you have', 'تواريخ السفر وعدد الليالي المتاحة'),
      t('Who is travelling, with children’s ages', 'من سيسافر مع أعمار الأطفال'),
      t('The region: the Golden Triangle, Kerala, Goa or others', 'المنطقة: المثلث الذهبي أو كيرالا أو غوا أو غيرها'),
      t('Dietary needs, such as halal meals', 'الاحتياجات الغذائية، مثل الوجبات الحلال'),
      t('Budget range and preferred hotel standard', 'نطاق الميزانية وفئة الفندق المفضلة'),
      t('Each traveller’s nationality, so entry requirements can be checked', 'جنسية كل مسافر للتحقق من متطلبات الدخول'),
    ],
    table: {
      title: t('When is a good time to visit India?', 'متى يناسب السفر إلى الهند؟'),
      caption: seasonCaption,
      head: seasonHead,
      rows: [
        [t('October to March', 'من أكتوبر إلى مارس'), t('The main season: cooler and drier, especially in the north', 'الموسم الرئيسي: أبرد وأكثر جفافاً، خاصة في الشمال')],
        [t('April to June', 'من أبريل إلى يونيو'), t('Very hot on the northern plains; the hill areas are cooler', 'حار جداً في السهول الشمالية، والمناطق الجبلية أبرد')],
        [t('June to September', 'من يونيو إلى سبتمبر'), t('Monsoon rains in most regions; Kerala is green but wet', 'أمطار موسمية في معظم المناطق، وتكون كيرالا خضراء لكنها ممطرة')],
        saudiHolidays,
      ],
    },
    faqs: [
      { q: t('How many days do I need for the Golden Triangle?', 'كم يوماً أحتاج للمثلث الذهبي؟'),
        a: t('Five to seven days covers Delhi, Agra and Jaipur by road at a comfortable pace. Kerala is far from the north, so it is usually reached by a domestic flight and planned as a separate part of the trip.', 'من خمسة إلى سبعة أيام تكفي لدلهي وأغرا وجايبور براً بوتيرة مريحة. وتبعد كيرالا كثيراً عن الشمال، لذا يُوصل إليها عادة برحلة داخلية وتُخطط جزءاً مستقلاً من الرحلة.') },
      { q: t('Is the Taj Mahal open every day?', 'هل يفتح تاج محل كل يوم؟'),
        a: t('No. The Taj Mahal is closed to visitors on Fridays, so the team plans your Agra visit on another day.', 'لا. يُغلق تاج محل أمام الزوار يوم الجمعة، لذلك يخطط الفريق زيارتك لأغرا في يوم آخر.') },
      { q: t('Is halal food available in India?', 'هل يتوفر الطعام الحلال في الهند؟'),
        a: t('Yes. India has a large Muslim population, and halal food is available in the main tourist cities and in Kerala. Mention any dietary needs with your request, and the team checks them with each hotel.', 'نعم. في الهند عدد كبير من المسلمين، والطعام الحلال متوفر في المدن السياحية الرئيسية وفي كيرالا. اذكر أي احتياجات غذائية في طلبك، ويتحقق الفريق منها مع كل فندق.') },
      entryFaq(t('India', 'الهند')),
      travelRequestFaq,
    ],
  },
};

assertSamePaths('guide-index (more destinations)', Object.keys(moreDestinations), Object.keys(moreDestinationGuides));
