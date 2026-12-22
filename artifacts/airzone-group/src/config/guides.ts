import { assertSamePaths } from './route-paths';
import { logisticsGuides, travelGuides } from './guide-index';
import { guideMeta, type GuideMeta } from './guide-seo';

/**
 * Logistics and travel guides (/logistics/guides/*, /travel/guides/*), in English and Arabic. Added on
 * 4 Nov 2026 for the master SEO brief; names, leads and photos are in config/guide-index.ts, and the H1,
 * search title, description and date in config/guide-seo.ts.
 *
 * Accuracy rules:
 * - Logistics: Airzone coordinates air and sea freight through airlines, shipping lines and forwarding
 *   partners and works with a licensed customs broker where one is required (same wording as
 *   config/pillars/customs.ts). No licences, transit times, prices, carrier contracts or capacity are claimed.
 * - Travel: no prices, offers, partnerships or visa rules; visa decisions belong to the issuing authority.
 * - Regulatory points cite the official source listed on the page. Incoterms® is a trademark of the
 *   International Chamber of Commerce; the rules are summarised, not reproduced.
 * - No FAQPage markup: the questions are visible text only (Google retired FAQ rich results in May 2026).
 */
type Text = { en: string; ar: string };
export type GuideTable = { caption: Text; head: Text[]; rows: Text[][] };
export type GuideSection = {
  id: string;
  title: Text;
  paras?: Text[];
  points?: Text[];
  /** Numbered steps instead of a bullet list. */
  ordered?: boolean;
  table?: GuideTable;
};
export type Guide = GuideMeta & {
  /** Answer-first summary shown as the hero intro. */
  answer: Text;
  sections: GuideSection[];
  faqs: { q: Text; a: Text }[];
  /** Existing service pages of the same business. */
  related: { href: string; label: Text }[];
  sources?: { url: string; label: Text }[];
};

const t = (en: string, ar: string): Text => ({ en, ar });

/** Same official URLs as config/pillars/customs.ts (OFFICIAL) and config/pillars/freight.ts. */
const SRC = {
  fasah: { url: 'https://fasah.zatca.gov.sa/', label: t('ZATCA: Fasah customs platform', 'هيئة الزكاة والضريبة والجمارك: منصة فسح') },
  zatcaImport: { url: 'https://zatca.gov.sa/en/RulesRegulations/Taxes/Pages/customs-bussiness/import-pages/Import-Instructions.aspx', label: t('ZATCA: import instructions', 'هيئة الزكاة والضريبة والجمارك: تعليمات الاستيراد') },
  zatcaAci: { url: 'https://www.zatca.gov.sa/en/MediaCenter/News/Pages/mandatory-customs-declaration-2025.aspx', label: t('ZATCA: advance cargo information for sea imports (2025)', 'هيئة الزكاة والضريبة والجمارك: البيانات المسبقة للواردات البحرية (2025)') },
  saber: { url: 'https://saber.sa/', label: t('SABER product conformity platform', 'منصة سابر لمطابقة المنتجات') },
  saso: { url: 'https://www.saso.gov.sa/en/', label: t('Saudi Standards, Metrology and Quality Organization (SASO)', 'الهيئة السعودية للمواصفات والمقاييس والجودة') },
  sfda: { url: 'https://www.sfda.gov.sa/en/regulations', label: t('Saudi Food and Drug Authority: regulations', 'الهيئة العامة للغذاء والدواء: الأنظمة واللوائح') },
  icc: { url: 'https://iccwbo.org/business-solutions/incoterms-rules/', label: t('ICC: Incoterms® rules', 'غرفة التجارة الدولية: قواعد إنكوترمز') },
  iataDgr: { url: 'https://www.iata.org/en/publications/dgr/', label: t('IATA Dangerous Goods Regulations', 'لوائح البضائع الخطرة الصادرة عن إياتا') },
  imo: { url: 'https://www.imo.org/en/OurWork/Safety/Pages/DangerousGoods-default.aspx', label: t('IMO: dangerous goods and the IMDG Code', 'المنظمة البحرية الدولية: البضائع الخطرة ومدونة IMDG') },
  absher: { url: 'https://www.absher.sa/', label: t('Absher (exit and re-entry visas)', 'أبشر (تأشيرة الخروج والعودة)') },
  schengen: { url: 'https://home-affairs.ec.europa.eu/policies/schengen/visa-policy_en', label: t('European Commission: Schengen visa policy', 'المفوضية الأوروبية: سياسة تأشيرة شنغن') },
  who: { url: 'https://www.who.int/health-topics/travel-and-health', label: t('World Health Organization: travel and health', 'منظمة الصحة العالمية: السفر والصحة') },
};

const link = (href: string, en: string, ar: string) => ({ href, label: t(en, ar) });
const AIR = link('/logistics/air-freight', 'Air freight', 'الشحن الجوي');
const SEA = link('/logistics/sea-freight', 'Sea freight', 'الشحن البحري');
const FORWARDING = link('/logistics/freight-forwarding', 'Freight forwarding', 'تنسيق الشحن');
const CUSTOMS = link('/logistics/customs-clearance', 'Customs clearance', 'التخليص الجمركي');
const DOCS = link('/logistics/customs-documentation', 'Documentation & compliance', 'المستندات والامتثال');
const IMPORT = link('/logistics/import-export', 'Import & export support', 'دعم الاستيراد والتصدير');
const GCC = link('/logistics/gcc-transportation', 'GCC transportation', 'النقل البري الخليجي');
const HEAVY = link('/logistics/heavy-transport', 'Heavy transport', 'النقل الثقيل');
const ROAD = link('/logistics/transportation', 'Road transportation', 'النقل البري');

export const guides: Record<string, Guide> = {
  '/logistics/guides/air-freight-vs-sea-freight': {
    ...guideMeta['/logistics/guides/air-freight-vs-sea-freight'],
    answer: t(
      'Air freight is faster and suits urgent, light or high-value cargo; sea freight costs less per kilogram and suits heavy, bulky or regular shipments that can wait. For shipments to and from Saudi Arabia, the choice usually comes down to four things: how soon the goods are needed, their weight and volume, their value, and any restrictions on the cargo. Airzone Logistics coordinates both through airlines, shipping lines and forwarding partners, so you can compare a written quotation for each.',
      'الشحن الجوي أسرع ويناسب البضائع العاجلة أو الخفيفة أو عالية القيمة، أما الشحن البحري فتكلفته أقل لكل كيلوغرام ويناسب الشحنات الثقيلة أو كبيرة الحجم أو المنتظمة التي تحتمل الانتظار. وفي الشحنات من المملكة وإليها يعتمد الاختيار عادة على أربعة أمور: موعد الحاجة إلى البضاعة، ووزنها وحجمها، وقيمتها، وأي قيود على نوعها. تنسّق إيرزون للخدمات اللوجستية الوسيلتين عبر شركات الطيران والخطوط الملاحية وشركاء الشحن، لتقارن بين عرض سعر مكتوب لكل منهما.'),
    sections: [
      { id: 'compare', title: t('Air or sea: the main differences', 'الجوي أم البحري: أبرز الفروق'), table: {
        caption: t('General comparison. The schedule, cost and acceptance of each shipment are confirmed in the quotation.', 'مقارنة عامة، ويُؤكَّد الجدول الزمني والتكلفة وقبول كل شحنة في عرض السعر.'),
        head: [t('Factor', 'العامل'), t('Air freight', 'الشحن الجوي'), t('Sea freight', 'الشحن البحري')],
        rows: [
          [t('Speed', 'السرعة'), t('Usually days from airport to airport', 'عادة أيام من مطار إلى مطار'), t('Usually weeks from port to port, plus time at each port', 'عادة أسابيع من ميناء إلى ميناء، إضافة إلى الوقت في كل ميناء')],
          [t('Cost', 'التكلفة'), t('Higher cost per kilogram', 'تكلفة أعلى لكل كيلوغرام'), t('Lower cost per kilogram or cubic metre, especially in full containers', 'تكلفة أقل لكل كيلوغرام أو متر مكعب، خاصة في الحاويات الكاملة')],
          [t('How it is charged', 'أساس الاحتساب'), t('The greater of actual and volumetric weight', 'الوزن الفعلي أو الحجمي، أيهما أكبر'), t('Per container (FCL), or per cubic metre or tonne, whichever is greater (LCL)', 'لكل حاوية في الشحن الكامل (FCL)، أو لكل متر مكعب أو طن أيهما أكبر في الشحن الجزئي (LCL)')],
          [t('Cargo limits', 'حدود البضاعة'), t('Piece size and weight limited by the aircraft; stricter rules for dangerous goods and batteries', 'حجم القطع ووزنها محدودان بالطائرة، وقواعد أشد للبضائع الخطرة والبطاريات'), t('Heavy, oversized and many dangerous goods accepted with the right declarations', 'تُقبل البضائع الثقيلة وكبيرة الحجم وكثير من البضائع الخطرة مع الإقرارات المطلوبة')],
          [t('Transport document', 'مستند النقل'), t('Air waybill (AWB)', 'بوليصة الشحن الجوي (AWB)'), t('Bill of lading (B/L)', 'بوليصة الشحن البحري (B/L)')],
          [t('Arrival in Saudi Arabia', 'الوصول إلى المملكة'), t('International airports such as King Khalid (Riyadh), King Abdulaziz (Jeddah) and King Fahd (Dammam)', 'المطارات الدولية مثل مطار الملك خالد (الرياض) ومطار الملك عبدالعزيز (جدة) ومطار الملك فهد (الدمام)'), t('Seaports such as Jeddah Islamic Port and King Abdulaziz Port in Dammam', 'الموانئ مثل ميناء جدة الإسلامي وميناء الملك عبدالعزيز بالدمام')],
          [t('Often used for', 'يُستخدم غالباً لـ'), t('Urgent spare parts, samples, perishables, pharmaceuticals and high-value goods', 'قطع الغيار العاجلة والعينات والبضائع سريعة التلف والأدوية والبضائع عالية القيمة'), t('Machinery, building materials, furniture, retail stock and regular volumes', 'المعدات ومواد البناء والأثاث وبضائع التجزئة والكميات المنتظمة')],
        ],
      } },
      { id: 'cost', title: t('How do you compare the real cost?', 'كيف تقارن التكلفة الفعلية؟'),
        paras: [t('Compare the full cost from door to door, not the freight rate alone. A cheaper sea rate can lose its advantage if the goods wait at the port, and a fast air shipment saves little if the documents are not ready when it lands.', 'قارن التكلفة الكاملة من الباب إلى الباب وليس سعر الشحن وحده. فقد يفقد سعر الشحن البحري الأرخص ميزته إذا انتظرت البضاعة في الميناء، ولا يوفر الشحن الجوي السريع كثيراً إذا لم تكن المستندات جاهزة عند وصول الطائرة.')],
        points: [
          t('Origin charges: collection, export clearance and handling at the port or airport of loading', 'رسوم المنشأ: الاستلام والتخليص للتصدير والمناولة في ميناء أو مطار الشحن'),
          t('The freight itself, with fuel and security surcharges where they apply', 'أجرة الشحن نفسها مع رسوم الوقود والأمن حيث تنطبق'),
          t('Destination charges: terminal handling and any storage at the port or airport', 'رسوم الوصول: مناولة المحطة وأي تخزين في الميناء أو المطار'),
          t('Customs duty and import VAT in Saudi Arabia, based on the customs value of the goods', 'الرسوم الجمركية وضريبة القيمة المضافة على الواردات في المملكة، وتُحتسب على القيمة الجمركية للبضاعة'),
          t('Delivery to your warehouse or site', 'التوصيل إلى مستودعك أو موقعك'),
          t('The cost of time: stock in transit for weeks ties up money and can delay sales', 'تكلفة الوقت: بقاء البضاعة في الطريق أسابيع يجمّد المال وقد يؤخر المبيعات'),
        ] },
      { id: 'volumetric', title: t('What is volumetric weight in air freight?', 'ما الوزن الحجمي في الشحن الجوي؟'),
        paras: [
          t('Airlines charge for the space cargo takes as well as its weight. The volumetric weight is the volume in cubic centimetres divided by a factor, commonly 6,000, and the higher of the actual and volumetric weight is charged. Light, bulky cargo can therefore cost much more by air than its scale weight suggests.', 'تحتسب شركات الطيران المساحة التي تشغلها البضاعة إلى جانب وزنها. فالوزن الحجمي هو الحجم بالسنتيمترات المكعبة مقسوماً على معامل يكون عادة 6000، ويُحتسب الأعلى بين الوزن الفعلي والوزن الحجمي. لذلك قد تكلف البضائع الخفيفة كبيرة الحجم أكثر بكثير مما يوحي به وزنها على الميزان.'),
          t('Example: a carton of 60 × 50 × 40 cm weighing 12 kg has a volume of 120,000 cm³. Divided by 6,000, its volumetric weight is 20 kg, so it is charged as 20 kg. By sea, the same carton would be charged on its volume of 0.12 cubic metres in a shared container, subject to the minimum charge.', 'مثال: كرتونة أبعادها 60 × 50 × 40 سم ووزنها 12 كغ يبلغ حجمها 120,000 سم³. وبقسمته على 6000 يكون وزنها الحجمي 20 كغ، فتُحتسب على أنها 20 كغ. أما في الشحن البحري فتُحتسب الكرتونة نفسها على حجمها البالغ 0.12 متر مكعب ضمن حاوية مشتركة، مع مراعاة الحد الأدنى للتسعير.'),
        ] },
      { id: 'options', title: t('Are there options between air and sea?', 'هل توجد خيارات بين الجوي والبحري؟'), points: [
        t('Split the shipment: send what is urgent by air and the rest by sea', 'تقسيم الشحنة: إرسال العاجل منها جواً والباقي بحراً'),
        t('Sea-air: sea freight to a regional hub, then air for the last leg, where a route offers it', 'الشحن البحري الجوي: شحن بحري إلى مركز إقليمي ثم جوي للمرحلة الأخيرة، حيث يتوفر ذلك في المسار'),
        t('Road freight for cargo already in the GCC, such as goods from the UAE', 'الشحن البري للبضائع الموجودة في دول الخليج، مثل البضائع القادمة من الإمارات'),
        t('Consolidation: combine orders from several suppliers into one shipment', 'التجميع: ضم طلبات من عدة موردين في شحنة واحدة'),
      ] },
      { id: 'decide', title: t('A quick way to decide', 'طريقة سريعة للاختيار'), points: [
        t('Needed within days, or stock has run out: compare air freight first', 'تحتاجها خلال أيام أو نفد المخزون: قارن الشحن الجوي أولاً'),
        t('Heavy, bulky or enough to fill a container: compare sea freight first', 'بضاعة ثقيلة أو كبيرة الحجم أو تكفي لملء حاوية: قارن الشحن البحري أولاً'),
        t('High value in a small volume: air freight is often worth pricing', 'قيمة عالية في حجم صغير: يستحق الشحن الجوي التسعير غالباً'),
        t('Dangerous goods, lithium batteries or oversized pieces: check acceptance before choosing', 'بضائع خطرة أو بطاريات ليثيوم أو قطع كبيرة الحجم: تحقق من القبول قبل الاختيار'),
        t('Regular orders you can plan ahead: sea freight usually costs less over a year', 'طلبات منتظمة يمكن التخطيط لها: الشحن البحري أقل تكلفة عادة على مدار العام'),
      ] },
    ],
    faqs: [
      { q: t('Is air freight always faster door to door?', 'هل الشحن الجوي أسرع دائماً من الباب إلى الباب؟'),
        a: t('Usually, but not always. Collection, export clearance, connections and customs at arrival all add time. Air freight saves most when the documents are ready and the declaration is lodged before the cargo lands.', 'غالباً، لكن ليس دائماً. فالاستلام والتخليص للتصدير والرحلات الواصلة والإجراءات الجمركية عند الوصول تضيف وقتاً. ويحقق الشحن الجوي أكبر توفير عندما تكون المستندات جاهزة ويُقدَّم البيان الجمركي قبل هبوط الشحنة.') },
      { q: t('Can dangerous goods be shipped by air?', 'هل يمكن شحن البضائع الخطرة جواً؟'),
        a: t('Some can, when they are classified, packed, labelled and declared under the IATA Dangerous Goods Regulations and the airline accepts them. Others can only travel by sea under the IMDG Code. Share the safety data sheet with your request so acceptance can be checked first.', 'يمكن شحن بعضها عندما تُصنَّف وتُعبَّأ وتُوسَم ويُصرَّح بها وفق لوائح البضائع الخطرة الصادرة عن إياتا (IATA) وتقبلها شركة الطيران، بينما لا يُشحن بعضها إلا بحراً وفق المدونة الدولية للبضائع الخطرة (IMDG). أرفق صحيفة بيانات السلامة بطلبك ليُتحقق من القبول أولاً.') },
      { q: t('What do I need to send for an air and sea quotation?', 'ما المعلومات المطلوبة لعرض سعر جوي وبحري؟'),
        a: t('The origin and destination, a description of the goods, the number of pieces with their weight and dimensions, the ready date, the agreed Incoterm and whether you need customs clearance and delivery. With these, both options can be quoted for comparison.', 'المنشأ والوجهة، ووصف البضاعة، وعدد القطع مع أوزانها وأبعادها، وتاريخ الجاهزية، وشرط التسليم المتفق عليه وفق قواعد إنكوترمز، وهل تحتاج إلى التخليص الجمركي والتوصيل. وبهذه المعلومات يمكن تسعير الخيارين للمقارنة.') },
    ],
    related: [AIR, SEA, FORWARDING, CUSTOMS],
    sources: [SRC.iataDgr, SRC.imo, SRC.fasah],
  },

  '/logistics/guides/incoterms': {
    ...guideMeta['/logistics/guides/incoterms'],
    answer: t(
      'Incoterms® 2020 are the International Chamber of Commerce (ICC) rules that set out who arranges and pays for each part of a shipment, and where risk passes from seller to buyer. When you import into Saudi Arabia, the rule agreed with your supplier decides which freight and insurance you pay for, who handles export and import clearance, and who pays Saudi customs duty and VAT. Agree the rule, the named place and the version, for example “FCA Shenzhen Incoterms® 2020”, in writing before the goods are booked.',
      'قواعد إنكوترمز 2020 هي قواعد غرفة التجارة الدولية (ICC) التي تحدد من يرتّب كل مرحلة من مراحل الشحنة ويتحمل تكلفتها، وأين تنتقل المخاطر من البائع إلى المشتري. وعند الاستيراد إلى المملكة، تحدد القاعدة المتفق عليها مع المورد أي شحن وتأمين تدفع تكلفته، ومن يتولى التخليص للتصدير والاستيراد، ومن يدفع الرسوم الجمركية وضريبة القيمة المضافة في المملكة. اتفق كتابياً على القاعدة والمكان المسمّى والإصدار، مثل «FCA شنتشن إنكوترمز® 2020»، قبل حجز الشحن.'),
    sections: [
      { id: 'scope', title: t('What do Incoterms cover, and what do they leave out?', 'ماذا تغطي قواعد إنكوترمز وماذا لا تغطي؟'),
        paras: [t('Each rule answers three questions: where the seller delivers the goods, when the risk of loss or damage passes to the buyer, and which costs and formalities each side takes on. The rules do not decide when ownership passes, how or when you pay, the price, or whether the goods meet Saudi product rules. Those belong in the sales contract and in your compliance checks.', 'تجيب كل قاعدة عن ثلاثة أسئلة: أين يسلّم البائع البضاعة، ومتى تنتقل مخاطر الفقد أو التلف إلى المشتري، وما التكاليف والإجراءات التي يتحملها كل طرف. ولا تحدد هذه القواعد موعد انتقال الملكية، ولا طريقة الدفع أو موعده، ولا السعر، ولا مطابقة البضاعة لاشتراطات المنتجات في المملكة؛ فهذه مكانها عقد البيع وإجراءات التحقق من المطابقة.')] },
      { id: 'rules', title: t('The 11 rules at a glance', 'القواعد الإحدى عشرة في لمحة'), table: {
        caption: t('Summary of the Incoterms® 2020 rules from the importer’s side. The ICC publication is the authoritative text.', 'ملخص لقواعد إنكوترمز 2020 من جهة المستورد، والنص المعتمد هو إصدار غرفة التجارة الدولية.'),
        head: [t('Rule', 'القاعدة'), t('Delivery and risk pass', 'التسليم وانتقال المخاطر'), t('Main freight arranged by', 'من يرتّب الشحن الرئيسي'), t('Saudi import clearance and duties', 'التخليص والرسوم عند الاستيراد إلى المملكة')],
        rows: [
          [t('EXW (Ex Works)', 'EXW (التسليم في مقر البائع)'), t('At the seller’s premises, not loaded', 'في مقر البائع دون تحميل'), t('Buyer', 'المشتري'), t('Buyer', 'المشتري')],
          [t('FCA (Free Carrier)', 'FCA (التسليم للناقل)'), t('When handed to the buyer’s carrier at the named place', 'عند تسليمها لناقل المشتري في المكان المسمّى'), t('Buyer', 'المشتري'), t('Buyer', 'المشتري')],
          [t('CPT (Carriage Paid To)', 'CPT (أجرة النقل مدفوعة إلى)'), t('When handed to the first carrier', 'عند تسليمها لأول ناقل'), t('Seller', 'البائع'), t('Buyer', 'المشتري')],
          [t('CIP (Carriage and Insurance Paid To)', 'CIP (أجرة النقل والتأمين مدفوعة إلى)'), t('When handed to the first carrier; the seller also insures, with broad cover', 'عند تسليمها لأول ناقل، ويؤمّن البائع عليها أيضاً بتغطية واسعة'), t('Seller', 'البائع'), t('Buyer', 'المشتري')],
          [t('DAP (Delivered at Place)', 'DAP (التسليم في المكان)'), t('At the named destination, ready for unloading', 'في الوجهة المسمّاة جاهزة للتفريغ'), t('Seller', 'البائع'), t('Buyer', 'المشتري')],
          [t('DPU (Delivered at Place Unloaded)', 'DPU (التسليم في المكان بعد التفريغ)'), t('At the named destination, unloaded', 'في الوجهة المسمّاة بعد تفريغها'), t('Seller', 'البائع'), t('Buyer', 'المشتري')],
          [t('DDP (Delivered Duty Paid)', 'DDP (التسليم مع دفع الرسوم)'), t('At the named destination, cleared for import', 'في الوجهة المسمّاة بعد تخليصها للاستيراد'), t('Seller', 'البائع'), t('Seller', 'البائع')],
          [t('FAS (Free Alongside Ship), sea only', 'FAS (التسليم بجانب السفينة)، بحري فقط'), t('Alongside the vessel at the port of shipment', 'بجانب السفينة في ميناء الشحن'), t('Buyer', 'المشتري'), t('Buyer', 'المشتري')],
          [t('FOB (Free On Board), sea only', 'FOB (التسليم على ظهر السفينة)، بحري فقط'), t('On board the vessel at the port of shipment', 'على ظهر السفينة في ميناء الشحن'), t('Buyer', 'المشتري'), t('Buyer', 'المشتري')],
          [t('CFR (Cost and Freight), sea only', 'CFR (التكلفة والشحن)، بحري فقط'), t('On board at the port of shipment; the seller pays freight to the destination port', 'على ظهر السفينة في ميناء الشحن، ويدفع البائع أجرة الشحن إلى ميناء الوصول'), t('Seller', 'البائع'), t('Buyer', 'المشتري')],
          [t('CIF (Cost, Insurance and Freight), sea only', 'CIF (التكلفة والتأمين والشحن)، بحري فقط'), t('As CFR; the seller also insures, with minimum cover', 'مثل CFR، ويؤمّن البائع عليها أيضاً بالحد الأدنى من التغطية'), t('Seller', 'البائع'), t('Buyer', 'المشتري')],
        ],
      } },
      { id: 'saudi', title: t('Choosing a rule when importing into Saudi Arabia', 'اختيار القاعدة عند الاستيراد إلى المملكة'), points: [
        t('FOB and CIF are written for goods loaded on board a vessel. For containers handed over at a terminal, the ICC suggests FCA, CPT or CIP instead.', 'صيغت قاعدتا FOB وCIF للبضائع المحمّلة على ظهر السفينة، أما الحاويات التي تُسلَّم في المحطة فتقترح غرفة التجارة الدولية لها قواعد FCA أو CPT أو CIP بدلاً منهما.'),
        t('EXW leaves export clearance in the supplier’s country to you, which a buyer in Saudi Arabia may not be able to arrange. FCA is often more practical.', 'تترك قاعدة EXW التخليص للتصدير في بلد المورد على عاتقك، وقد لا يتمكن المشتري في المملكة من ترتيبه، لذا تكون FCA أكثر عملية في الغالب.'),
        t('DDP makes the seller responsible for clearing the goods into Saudi Arabia and paying duty and VAT. Confirm who will be named as the importer before you agree to it; many suppliers offer DAP instead.', 'تجعل قاعدة DDP البائع مسؤولاً عن تخليص البضاعة للاستيراد إلى المملكة ودفع الرسوم والضريبة. تأكد قبل الموافقة عليها من الجهة التي ستُسجَّل مستورداً، ويعرض كثير من الموردين قاعدة DAP بدلاً منها.'),
        t('Insurance under CIF is minimum cover, while CIP requires broader cover. Check whether you need your own cargo insurance.', 'التأمين في قاعدة CIF بالحد الأدنى من التغطية، بينما تتطلب CIP تغطية أوسع. تحقق مما إذا كنت تحتاج إلى تأمين خاص على البضاعة.'),
        t('Name the place precisely, such as a port, terminal or address, and state “Incoterms® 2020”, because older versions differ.', 'حدّد المكان بدقة، مثل الميناء أو المحطة أو العنوان، واذكر «إنكوترمز® 2020» لأن الإصدارات السابقة تختلف.'),
      ] },
      { id: 'value', title: t('Do Incoterms change the customs value in Saudi Arabia?', 'هل تغيّر قواعد إنكوترمز القيمة الجمركية في المملكة؟'),
        paras: [t('The Incoterm changes what your invoice price includes, not how the customs value is assessed. In Saudi Arabia, as across the GCC customs union, the customs value generally includes freight and insurance up to the point of entry, so these are added when the invoice is on EXW, FCA or FOB terms. Keep the freight and insurance invoices with your shipping documents; the clearance agent confirms the value for each declaration.', 'تغيّر قاعدة إنكوترمز ما يشمله سعر الفاتورة، لا طريقة تقدير القيمة الجمركية. ففي المملكة، كما في الاتحاد الجمركي لدول الخليج، تشمل القيمة الجمركية عادة الشحن والتأمين حتى منفذ الدخول، لذا يُضافان عندما تكون الفاتورة بشروط EXW أو FCA أو FOB. احتفظ بفواتير الشحن والتأمين مع مستندات الشحنة، ويؤكد المخلّص القيمة لكل بيان جمركي.')] },
    ],
    faqs: [
      { q: t('Do Incoterms decide when I own the goods?', 'هل تحدد قواعد إنكوترمز موعد تملّكي للبضاعة؟'),
        a: t('No. Incoterms deal with delivery, risk and costs. Ownership and payment are set by the sales contract and the payment terms, such as a letter of credit.', 'لا. تتناول قواعد إنكوترمز التسليم والمخاطر والتكاليف، أما الملكية والدفع فيحددهما عقد البيع وشروط الدفع، مثل الاعتماد المستندي.') },
      { q: t('Which Incoterm is best for importing from China?', 'ما أفضل قاعدة إنكوترمز للاستيراد من الصين؟'),
        a: t('There is no single best rule. FOB or FCA lets you choose the forwarder and see the freight cost; CFR or CIF lets the supplier book the freight, but you have less control over the schedule and the charges at destination. Compare the total landed cost before deciding.', 'لا توجد قاعدة واحدة هي الأفضل. تتيح لك FOB أو FCA اختيار وكيل الشحن ومعرفة تكلفة الشحن، بينما تجعل CFR أو CIF المورد هو من يحجز الشحن، مع تحكم أقل منك في الجدول الزمني والرسوم عند الوصول. قارن التكلفة الإجمالية حتى وصول البضاعة قبل أن تقرر.') },
      { q: t('Can Airzone quote freight on FOB or FCA terms?', 'هل تقدّم إيرزون عرض سعر للشحن بشرطي FOB أو FCA؟'),
        a: t('Yes. Share the supplier’s port or address, the agreed rule, the goods and the ready date, and Airzone Logistics quotes the freight from the named place, with customs coordination and delivery in Saudi Arabia if you need them. For EXW, say so, because export clearance in the supplier’s country must also be arranged; the quotation states what is included.', 'نعم. شارك ميناء المورد أو عنوانه والقاعدة المتفق عليها ووصف البضاعة وتاريخ جاهزيتها، وتقدّم إيرزون للخدمات اللوجستية عرض سعر للشحن من المكان المسمّى، مع تنسيق الإجراءات الجمركية والتوصيل في المملكة إن احتجت إليهما. وإن كانت القاعدة EXW فاذكر ذلك، لأن التخليص للتصدير في بلد المورد يجب ترتيبه أيضاً، ويوضح عرض السعر ما يشمله.') },
    ],
    related: [IMPORT, FORWARDING, CUSTOMS, SEA],
    sources: [SRC.icc, SRC.zatcaImport],
  },

  '/logistics/guides/shipping-from-china-to-saudi-arabia': {
    ...guideMeta['/logistics/guides/shipping-from-china-to-saudi-arabia'],
    answer: t(
      'Goods from China usually reach Saudi Arabia by sea, into Jeddah or Dammam, or by air when they are urgent or light. A smooth shipment needs four things settled before the goods leave China: the Incoterm and who books the freight, complete and consistent shipping documents, any product certificates that Saudi rules require (for many regulated products through the SABER platform), and a customs declaration lodged on ZATCA’s Fasah platform by the importer or a licensed customs broker. Airzone Logistics coordinates the freight, documents and delivery, and works with a licensed broker where one is required.',
      'تصل البضائع من الصين إلى المملكة عادة بحراً عبر جدة أو الدمام، أو جواً عندما تكون عاجلة أو خفيفة. ولكي تسير الشحنة بسلاسة يجب حسم أربعة أمور قبل مغادرة البضاعة الصين: شرط التسليم وفق قواعد إنكوترمز ومن يحجز الشحن، ومستندات شحن كاملة ومتطابقة، وأي شهادات مطابقة تشترطها الأنظمة في المملكة (وكثير من المنتجات الخاضعة للوائح تُصدر شهاداتها عبر منصة سابر)، وبيان جمركي يقدّمه المستورد أو مخلّص جمركي مرخّص عبر منصة فسح التابعة لهيئة الزكاة والضريبة والجمارك. تنسّق إيرزون للخدمات اللوجستية الشحن والمستندات والتوصيل، وتعمل مع مخلّص جمركي مرخّص حيث يلزم ذلك.'),
    sections: [
      { id: 'steps', title: t('Step by step, from the supplier to your door', 'خطوة بخطوة من المورد حتى بابك'), ordered: true, points: [
        t('Confirm the product and its HS code (customs tariff classification) with the supplier.', 'أكّد المنتج ورمزه في النظام المنسق (التصنيف الجمركي) مع المورد.'),
        t('Check Saudi product requirements before you pay: SABER certificates for regulated products, and SFDA or other approvals where they apply.', 'تحقق من اشتراطات المنتجات في المملكة قبل الدفع: شهادات سابر للمنتجات الخاضعة للوائح، وموافقات هيئة الغذاء والدواء أو غيرها حيث تنطبق.'),
        t('Agree the Incoterm and the named place, for example FOB Ningbo or FCA Shenzhen.', 'اتفق على شرط التسليم والمكان المسمّى، مثل FOB نينغبو أو FCA شنتشن.'),
        t('Choose the mode: a full container (FCL), a shared container (LCL) or air freight.', 'اختر وسيلة الشحن: حاوية كاملة (FCL) أو حاوية مشتركة (LCL) أو شحن جوي.'),
        t('Collect the documents: commercial invoice, packing list, bill of lading or air waybill, and a certificate of origin where required.', 'اجمع المستندات: الفاتورة التجارية وقائمة التعبئة وبوليصة الشحن البحري أو الجوي، وشهادة المنشأ حيث تُطلب.'),
        t('Lodge the customs declaration on Fasah before arrival. For sea imports, the manifest and the declaration must be submitted before the goods reach the port.', 'قدّم البيان الجمركي عبر فسح قبل الوصول، وفي الواردات البحرية يجب تقديم بيان الحمولة والبيان الجمركي قبل وصول البضاعة إلى الميناء.'),
        t('Inspection, duty and VAT are settled, and the goods are released.', 'تُستكمل المعاينة وتُسدَّد الرسوم والضريبة، ثم تُفسح البضاعة.'),
        t('The cargo is collected from the port or airport and delivered to your warehouse or site.', 'تُستلم الشحنة من الميناء أو المطار وتُوصَّل إلى مستودعك أو موقعك.'),
      ] },
      { id: 'modes', title: t('Sea or air from China?', 'بحراً أم جواً من الصين؟'), table: {
        caption: t('Common ports of loading in China include Shanghai, Ningbo, Shenzhen, Guangzhou, Qingdao and Xiamen. The route and schedule are confirmed in the quotation.', 'من موانئ الشحن الشائعة في الصين شنغهاي ونينغبو وشنتشن وقوانغتشو وتشينغداو وشيامن، ويُؤكَّد المسار والجدول الزمني في عرض السعر.'),
        head: [t('Option', 'الخيار'), t('Suits', 'يناسب'), t('Usually arrives at', 'تصل عادة إلى')],
        rows: [
          [t('Full container (FCL)', 'حاوية كاملة (FCL)'), t('Volumes that fill most of a 20- or 40-foot container', 'كميات تملأ معظم حاوية 20 أو 40 قدماً'), t('Jeddah Islamic Port or King Abdulaziz Port, Dammam', 'ميناء جدة الإسلامي أو ميناء الملك عبدالعزيز بالدمام')],
          [t('Shared container (LCL)', 'شحنة جزئية (LCL)'), t('Smaller volumes that share a container', 'كميات أصغر تتشارك حاوية'), t('Jeddah Islamic Port or King Abdulaziz Port, Dammam', 'ميناء جدة الإسلامي أو ميناء الملك عبدالعزيز بالدمام')],
          [t('Air freight', 'الشحن الجوي'), t('Urgent, light or high-value goods', 'البضائع العاجلة أو الخفيفة أو عالية القيمة'), t('King Khalid (Riyadh), King Abdulaziz (Jeddah) or King Fahd (Dammam) international airport', 'مطار الملك خالد الدولي (الرياض) أو مطار الملك عبدالعزيز الدولي (جدة) أو مطار الملك فهد الدولي (الدمام)')],
        ],
      } },
      { id: 'compliance', title: t('Product certificates: check them before the goods are shipped', 'شهادات المطابقة: تحقق منها قبل شحن البضاعة'),
        paras: [t('Many products need a certificate before they can be cleared in Saudi Arabia. For products covered by SASO technical regulations, a product certificate and a shipment certificate are issued through the SABER platform. Food, cosmetics and medical devices fall under the Saudi Food and Drug Authority, and other authorities cover items such as wireless devices. Missing certificates are a common reason for goods waiting at the port, so confirm the requirements while the order is still being placed.', 'تحتاج منتجات كثيرة إلى شهادة قبل أن تُفسح في المملكة. فالمنتجات المشمولة باللوائح الفنية للهيئة السعودية للمواصفات والمقاييس والجودة تُصدر لها شهادة مطابقة للمنتج وشهادة للإرسالية عبر منصة سابر، وتخضع الأغذية ومستحضرات التجميل والأجهزة الطبية للهيئة العامة للغذاء والدواء، بينما تختص جهات أخرى بمنتجات مثل الأجهزة اللاسلكية. ونقص الشهادات من الأسباب الشائعة لانتظار البضائع في الميناء، لذا تأكد من المتطلبات أثناء تقديم الطلب للمورد.')] },
      { id: 'delays', title: t('What usually causes delays?', 'ما الأسباب المعتادة للتأخير؟'), points: [
        t('Missing or expired SABER certificates', 'شهادات سابر الناقصة أو المنتهية'),
        t('An invoice, packing list and bill of lading that do not match', 'عدم تطابق الفاتورة وقائمة التعبئة وبوليصة الشحن'),
        t('Vague goods descriptions or a wrong HS code', 'أوصاف بضائع غير دقيقة أو رمز تصنيف خاطئ'),
        t('A declaration lodged late, or approvals not completed before arrival', 'تأخر تقديم البيان أو عدم استكمال الموافقات قبل الوصول'),
        t('Incomplete importer details, such as the commercial registration', 'نقص بيانات المستورد، مثل السجل التجاري'),
      ] },
    ],
    faqs: [
      { q: t('How long does shipping from China to Saudi Arabia take?', 'كم يستغرق الشحن من الصين إلى السعودية؟'),
        a: t('It depends on the mode, the route and any transshipment. Sea freight usually takes several weeks from port to port and air freight usually a few days, and customs clearance and delivery add time at both ends. Each quotation states the expected schedule for that shipment.', 'يعتمد ذلك على وسيلة الشحن والمسار وأي مسافنة. فالشحن البحري يستغرق عادة عدة أسابيع من ميناء إلى ميناء، والشحن الجوي بضعة أيام عادة، ويضيف التخليص الجمركي والتوصيل وقتاً في الطرفين. ويوضح كل عرض سعر الجدول المتوقع لتلك الشحنة.') },
      { q: t('What does DDP shipping from China to Saudi Arabia mean?', 'ماذا يعني الشحن من الصين إلى السعودية بشرط DDP؟'),
        a: t('Under DDP the seller delivers the goods to you cleared, with duty and VAT paid. Before agreeing, check who is named as the importer, what the price includes, and that the SABER and other product requirements are still met. The Incoterms guide explains the alternatives.', 'في قاعدة DDP يسلّمك البائع البضاعة مخلَّصة مع دفع الرسوم والضريبة. وقبل الموافقة تحقق من الجهة المسجلة مستورداً، وما يشمله السعر، واستيفاء اشتراطات سابر وغيرها من اشتراطات المنتجات. ويشرح دليل قواعد إنكوترمز البدائل المتاحة.') },
      { q: t('Can Airzone collect the goods from my supplier in China?', 'هل يمكن لإيرزون استلام البضاعة من المورد في الصين؟'),
        a: t('Share the supplier’s address, the ready date and the agreed Incoterm. The quotation states whether collection at origin is included and how the freight is routed to Saudi Arabia.', 'شارك عنوان المورد وتاريخ الجاهزية وشرط التسليم المتفق عليه، ويوضح عرض السعر ما إذا كان الاستلام من المنشأ مشمولاً وكيف يُوجَّه الشحن إلى المملكة.') },
    ],
    related: [SEA, AIR, DOCS, IMPORT],
    sources: [SRC.fasah, SRC.zatcaAci, SRC.zatcaImport, SRC.saber, SRC.saso, SRC.sfda],
  },

  '/logistics/guides/shipping-from-uae-to-saudi-arabia': {
    ...guideMeta['/logistics/guides/shipping-from-uae-to-saudi-arabia'],
    answer: t(
      'Most cargo from the UAE to Saudi Arabia travels by truck, crossing from Al Ghuwaifat in the UAE to Al Batha on the Saudi side. Each shipment needs an export declaration in the UAE, an import declaration in Saudi Arabia lodged on ZATCA’s Fasah platform, and documents that match the cargo exactly. Airzone Logistics arranges full-truckload road freight between the UAE and Saudi Arabia and coordinates the customs steps, working with licensed customs brokers where required.',
      'تُنقل معظم البضائع من الإمارات إلى المملكة بالشاحنات، عبوراً من منفذ الغويفات في الإمارات إلى منفذ البطحاء في الجانب السعودي. وتحتاج كل شحنة إلى بيان تصدير في الإمارات، وبيان استيراد في المملكة يُقدَّم عبر منصة فسح التابعة لهيئة الزكاة والضريبة والجمارك، ومستندات تطابق البضاعة تماماً. تنقل إيرزون للخدمات اللوجستية الشحنات البرية الكاملة بين الإمارات والمملكة وتنسّق الخطوات الجمركية، بالعمل مع مخلّصين جمركيين مرخّصين حيث يلزم ذلك.'),
    sections: [
      { id: 'route', title: t('How a UAE to Saudi Arabia shipment moves', 'كيف تسير الشحنة من الإمارات إلى المملكة'), ordered: true,
        points: [
          t('Collection from the shipper in the UAE, for example in Dubai, Abu Dhabi or Sharjah, or from a free zone', 'الاستلام من الشاحن في الإمارات، مثل دبي أو أبوظبي أو الشارقة، أو من منطقة حرة'),
          t('Export declaration in the UAE, with the free-zone exit procedure where the goods leave a free zone', 'بيان التصدير في الإمارات، مع إجراءات الخروج من المنطقة الحرة إذا كانت البضاعة تغادر منطقة حرة'),
          t('Exit at Al Ghuwaifat and entry at Al Batha, where the truck and the cargo are checked', 'الخروج من منفذ الغويفات والدخول من منفذ البطحاء حيث تُفحص الشاحنة والبضاعة'),
          t('Import declaration on Fasah, inspection, and payment of any duty and VAT', 'البيان الجمركي للاستيراد عبر فسح، والمعاينة، وسداد أي رسوم وضريبة مستحقة'),
          t('Delivery to the consignee, for example in Riyadh, Dammam, Jubail or Jeddah', 'التوصيل إلى المستلم، مثل الرياض أو الدمام أو الجبيل أو جدة'),
        ],
        paras: [t('Transit time depends on the destination, the border and the paperwork. The quotation gives the expected schedule for each route.', 'تعتمد مدة العبور على الوجهة والمنفذ والمستندات، ويوضح عرض السعر الجدول المتوقع لكل مسار.')] },
      { id: 'trucks', title: t('Which truck suits the cargo?', 'أي شاحنة تناسب البضاعة؟'), table: {
        caption: t('Vehicle availability is confirmed for each shipment.', 'يُؤكَّد توفر المركبة لكل شحنة.'),
        head: [t('Truck', 'الشاحنة'), t('Suits', 'تناسب')],
        rows: [
          [t('Curtain-side trailer', 'مقطورة جانبية الستائر'), t('Palletised general cargo loaded from the side', 'البضائع العامة على منصات، وتُحمَّل من الجانب')],
          [t('Flatbed trailer', 'مقطورة مسطحة (سطحة)'), t('Machinery, steel, pipes and building materials', 'المعدات والحديد والأنابيب ومواد البناء')],
          [t('Low-bed trailer', 'مقطورة منخفضة (لوبد)'), t('Heavy and oversized equipment; route permits may be needed', 'المعدات الثقيلة وكبيرة الحجم، وقد يلزم الحصول على تصاريح للمسار')],
          [t('Closed box trailer', 'مقطورة مغلقة'), t('Goods that need protection from dust and weather', 'البضائع التي تحتاج إلى حماية من الغبار والطقس')],
        ],
      } },
      { id: 'documents', title: t('Documents for cross-border road freight', 'مستندات الشحن البري عبر الحدود'), points: [
        t('Commercial invoice and packing list, with descriptions and values that match the cargo', 'الفاتورة التجارية وقائمة التعبئة بأوصاف وقيم تطابق البضاعة'),
        t('Certificate of origin; for goods made in the UAE, a GCC certificate of origin', 'شهادة المنشأ، وللبضائع المصنوعة في الإمارات شهادة منشأ خليجية'),
        t('The UAE export declaration and the Saudi import declaration', 'بيان التصدير الإماراتي وبيان الاستيراد السعودي'),
        t('Product certificates where Saudi rules require them, such as SABER certificates or SFDA approvals', 'شهادات المطابقة حيث تشترطها الأنظمة في المملكة، مثل شهادات سابر أو موافقات هيئة الغذاء والدواء'),
        t('The consignee’s details, including the commercial registration and importer information', 'بيانات المستلم، بما فيها السجل التجاري وبيانات المستورد'),
      ] },
      { id: 'origin', title: t('Made in the UAE, or re-exported from it?', 'مصنوعة في الإمارات أم معاد تصديرها منها؟'),
        paras: [t('Where the goods were made matters. Goods produced in the UAE that qualify as GCC national products and travel with a valid GCC certificate of origin can generally move without customs duty under the GCC customs union. Goods made elsewhere and re-exported from the UAE, for example from a free zone, are treated according to their origin and may be subject to duty. Import VAT is generally due in Saudi Arabia in both cases. The broker confirms how duty and VAT apply to each shipment.', 'مكان صنع البضاعة مهم. فالبضائع المنتجة في الإمارات التي تُعد منتجات وطنية خليجية وترافقها شهادة منشأ خليجية سارية يمكن أن تنتقل عادة دون رسوم جمركية في إطار الاتحاد الجمركي الخليجي، أما البضائع المصنوعة في بلد آخر والمعاد تصديرها من الإمارات، كأن تخرج من منطقة حرة، فتُعامل وفق منشئها وقد تخضع للرسوم. وتستحق ضريبة القيمة المضافة على الاستيراد في المملكة عادة في الحالتين، ويؤكد المخلّص طريقة تطبيق الرسوم والضريبة على كل شحنة.')] },
    ],
    faqs: [
      { q: t('Can you move part loads from the UAE?', 'هل يمكن نقل شحنات جزئية من الإمارات؟'),
        a: t('Airzone’s GCC road freight is planned around full truckloads. For smaller volumes, share the details and the team will tell you what can be arranged for that shipment.', 'يُخطَّط النقل البري الخليجي لدى إيرزون على أساس الشحنات الكاملة. وللكميات الأصغر، شارك التفاصيل وسيخبرك الفريق بما يمكن ترتيبه لتلك الشحنة.') },
      { q: t('How long does road freight from Dubai to Riyadh take?', 'كم يستغرق الشحن البري من دبي إلى الرياض؟'),
        a: t('It depends on loading, waiting and inspection at the border, and whether the documents are complete. Lodging the Saudi declaration early and checking the paperwork before the truck leaves avoids most delays. The quotation states the expected schedule.', 'يعتمد ذلك على التحميل والانتظار والمعاينة في المنفذ واكتمال المستندات. ويُجنّب تقديم البيان السعودي مبكراً ومراجعة المستندات قبل انطلاق الشاحنة معظم التأخير، ويوضح عرض السعر الجدول المتوقع.') },
      { q: t('Do I need a customs broker on both sides?', 'هل أحتاج إلى مخلّص جمركي في الجانبين؟'),
        a: t('A declaration is needed in each country. In Saudi Arabia it is lodged on Fasah by the importer or by a licensed customs broker; Airzone coordinates the documents and works with licensed brokers where required.', 'يلزم بيان جمركي في كل دولة. وفي المملكة يُقدَّم عبر فسح من المستورد أو من مخلّص جمركي مرخّص، وتنسّق إيرزون المستندات وتعمل مع مخلّصين مرخّصين حيث يلزم ذلك.') },
    ],
    related: [GCC, HEAVY, ROAD, CUSTOMS],
    sources: [SRC.fasah, SRC.zatcaImport],
  },

  '/travel/guides/international-travel-checklist': {
    ...guideMeta['/travel/guides/international-travel-checklist'],
    answer: t(
      'Before you fly from Saudi Arabia, check five things: a passport with enough validity left, the visa or entry permission each traveller needs, a valid exit and re-entry visa if you are a resident of the Kingdom, travel insurance where your destination or visa requires it, and bookings whose names match each passport exactly. Airzone Travel & Tourism reviews these points with you when it plans a trip from its office in Al Malaz, Riyadh. Each traveller remains responsible for their own documents, and visa decisions are made by the issuing authorities.',
      'قبل السفر من المملكة تحقق من خمسة أمور: جواز سفر بصلاحية كافية، والتأشيرة أو إذن الدخول الذي يحتاجه كل مسافر، وتأشيرة خروج وعودة سارية إن كنت مقيماً في المملكة، وتأمين السفر حيث تشترطه الوجهة أو التأشيرة، وحجوزات تطابق فيها الأسماء جوازات السفر تماماً. تراجع إيرزون للسفر والسياحة هذه النقاط معك عند تخطيط الرحلة من مكتبها في حي الملز بالرياض، ويبقى كل مسافر مسؤولاً عن مستنداته، والقرار في التأشيرات للجهات المصدرة.'),
    sections: [
      { id: 'timeline', title: t('When should you check each item?', 'متى تتحقق من كل أمر؟'), table: {
        caption: t('A general timeline. Some visas take longer, so start earlier for those destinations.', 'جدول عام، وبعض التأشيرات تستغرق وقتاً أطول، فابدأ مبكراً لتلك الوجهات.'),
        head: [t('When', 'الموعد'), t('What to check', 'ما الذي تتحقق منه')],
        rows: [
          [t('As soon as you choose a destination', 'فور اختيار الوجهة'), t('Passport validity, the visa or entry rules for each nationality, and how long a visa takes', 'صلاحية الجوازات، وشروط التأشيرة أو الدخول لكل جنسية، والمدة التي تستغرقها التأشيرة')],
          [t('Before you book', 'قبل الحجز'), t('Names exactly as in the passports, transit rules for any connection, and baggage allowances', 'الأسماء كما في الجوازات تماماً، وشروط العبور لأي رحلة ربط، ومسموحات الأمتعة')],
          [t('Two to four weeks before', 'قبل أسبوعين إلى أربعة أسابيع'), t('Travel insurance, any vaccinations, and the exit and re-entry visa for residents', 'تأمين السفر، وأي تطعيمات، وتأشيرة الخروج والعودة للمقيمين')],
          [t('The week before', 'قبل أسبوع'), t('Flight times, hotel and transfer confirmations, and copies of all documents', 'مواعيد الرحلات، وتأكيدات الفنادق والتنقلات، ونسخ من جميع المستندات')],
          [t('24 to 48 hours before', 'قبل 24 إلى 48 ساعة'), t('Online check-in where the airline offers it, and the time to leave for the airport', 'تسجيل الوصول عبر الإنترنت حيث تتيحه شركة الطيران، وموعد التوجه إلى المطار')],
        ],
      } },
      { id: 'documents', title: t('Documents to check for each traveller', 'المستندات التي تتحقق منها لكل مسافر'), points: [
        t('Passport: many countries require it to be valid for several months beyond your stay, commonly six, with blank pages for stamps', 'جواز السفر: تشترط دول كثيرة أن يكون سارياً لعدة أشهر بعد مدة الإقامة، وغالباً ستة أشهر، مع صفحات فارغة للأختام'),
        t('Visa, eVisa or visa-free entry: this depends on nationality, so check each traveller separately', 'التأشيرة أو التأشيرة الإلكترونية أو الدخول دون تأشيرة: يعتمد ذلك على الجنسية، فتحقق لكل مسافر على حدة'),
        t('Residents of Saudi Arabia: an exit and re-entry visa valid for the whole trip, issued through Absher', 'المقيمون في المملكة: تأشيرة خروج وعودة سارية طوال مدة الرحلة، تُصدر عبر أبشر'),
        t('Children: some countries ask for a birth certificate or a consent letter when a child travels with one parent', 'الأطفال: تطلب بعض الدول شهادة الميلاد أو خطاب موافقة عندما يسافر الطفل مع أحد والديه'),
        t('Travel within the GCC: Saudi citizens can usually use their national ID card; residents need a passport and the relevant visa', 'السفر داخل دول الخليج: يمكن للمواطنين السعوديين عادة استخدام بطاقة الهوية الوطنية، ويحتاج المقيمون إلى جواز السفر والتأشيرة المطلوبة'),
      ] },
      { id: 'bookings', title: t('Bookings to check', 'الحجوزات التي تراجعها'), points: [
        t('Names on tickets exactly as printed in the passport', 'الأسماء في التذاكر مطابقة تماماً لما في جواز السفر'),
        t('Transit: some countries require a transit visa even if you stay in the airport', 'العبور: تشترط بعض الدول تأشيرة عبور حتى إن بقيت داخل المطار'),
        t('The baggage allowance, which differs by airline and fare', 'مسموح الأمتعة، ويختلف باختلاف شركة الطيران والسعر'),
        t('Hotel confirmations and addresses, which immigration forms often ask for', 'تأكيدات الفنادق وعناوينها، إذ تطلبها نماذج الجوازات غالباً'),
        t('A return or onward ticket, which some countries ask to see on arrival', 'تذكرة العودة أو المغادرة، إذ تطلب بعض الدول الاطلاع عليها عند الوصول'),
      ] },
      { id: 'health', title: t('Insurance and health', 'التأمين والصحة'), points: [
        t('Travel medical insurance: required for some visas, such as Schengen visas, and worth having everywhere', 'التأمين الطبي للسفر: مطلوب لبعض التأشيرات مثل تأشيرة شنغن، ومن المفيد وجوده في كل وجهة'),
        t('Vaccinations: check the official health advice for your destination well before you travel', 'التطعيمات: راجع الإرشادات الصحية الرسمية لوجهتك قبل السفر بوقت كافٍ'),
        t('Medicines: carry them in their original packaging with the prescription; some countries restrict certain medicines', 'الأدوية: احملها في عبواتها الأصلية مع الوصفة الطبية، إذ تقيّد بعض الدول أدوية معينة'),
      ] },
      { id: 'day', title: t('On the day of travel', 'في يوم السفر'), points: [
        t('Allow plenty of time at the airport; airlines often advise arriving about three hours before international flights', 'خصص وقتاً كافياً في المطار، إذ تنصح شركات الطيران غالباً بالوصول قبل نحو ثلاث ساعات من الرحلات الدولية'),
        t('Keep passports, tickets and confirmations in your hand luggage, with digital copies on your phone', 'احتفظ بالجوازات والتذاكر والتأكيدات في حقيبة اليد، مع نسخ رقمية على هاتفك'),
        t('Check power banks and liquids against the airline’s cabin rules', 'راجع شواحن البطاريات المتنقلة والسوائل وفق قواعد المقصورة لدى شركة الطيران'),
      ] },
    ],
    faqs: [
      { q: t('Does Airzone issue visas?', 'هل تُصدر إيرزون التأشيرات؟'),
        a: t('No. Visas are issued by the destination country’s authorities or the visa centres they appoint, and they make every decision. Airzone Travel & Tourism explains the requirements that apply to each traveller and helps you organise the steps.', 'لا. تُصدر التأشيرات الجهات المختصة في دولة الوجهة أو مراكز التأشيرات المعتمدة لديها، وهي صاحبة القرار في كل طلب. وتوضح إيرزون للسفر والسياحة المتطلبات التي تنطبق على كل مسافر وتساعدك على تنظيم الخطوات.') },
      { q: t('How long must my passport be valid?', 'كم يجب أن تكون مدة صلاحية جوازي؟'),
        a: t('It depends on the destination. Six months beyond the end of your stay is a common rule, and some countries ask for less. Check the official rule for the destination and any transit country before you book.', 'يعتمد ذلك على الوجهة. فستة أشهر بعد نهاية الإقامة قاعدة شائعة، وتطلب بعض الدول مدة أقل. تحقق من القاعدة الرسمية للوجهة وأي دولة عبور قبل الحجز.') },
      { q: t('Do residents of Saudi Arabia need an exit and re-entry visa?', 'هل يحتاج المقيمون في المملكة إلى تأشيرة خروج وعودة؟'),
        a: t('Yes. Expatriate residents need a valid exit and re-entry visa to leave and return. It is issued through Absher, by the employer for employees or by the head of the family for dependants. Check that it covers your whole trip before you book.', 'نعم. يحتاج المقيمون الوافدون إلى تأشيرة خروج وعودة سارية للمغادرة والعودة، وتُصدر عبر أبشر من صاحب العمل لموظفيه أو من رب الأسرة لمرافقيه. تأكد من أنها تغطي مدة رحلتك كاملة قبل الحجز.') },
    ],
    related: [
      link('/travel/flights', 'Flights', 'الطيران'), link('/travel/holiday-packages', 'Holiday packages', 'باقات العطلات'),
      link('/travel/international-tours', 'International tours', 'الجولات الدولية'), link('/destinations', 'Destination guides', 'أدلة الوجهات'),
    ],
    sources: [SRC.absher, SRC.schengen, SRC.who],
  },

  '/travel/guides/corporate-travel-policy': {
    ...guideMeta['/travel/guides/corporate-travel-policy'],
    answer: t(
      'A corporate travel policy sets out who may travel, how trips are approved and booked, which class of travel and hotel standard apply, which expenses are reimbursed, and how travellers are supported when plans change. A short written policy keeps costs predictable and decisions fair. Airzone Travel & Tourism arranges flights and hotels for companies from Riyadh and can propose options that fit the rules you share, in writing, before anything is booked.',
      'تحدد سياسة السفر في الشركة من يحق له السفر، وكيف تُعتمد الرحلات وتُحجز، وأي درجة سفر وفئة فندق تنطبق، وما المصروفات التي تُسترد، وكيف يُدعم المسافرون عند تغيّر الخطط. وتجعل السياسة المكتوبة المختصرة التكاليف متوقعة والقرارات عادلة. ترتّب إيرزون للسفر والسياحة الطيران والفنادق للشركات من الرياض، ويمكنها اقتراح خيارات تتوافق مع القواعد التي تشاركها، كتابياً وقبل إتمام أي حجز.'),
    sections: [
      { id: 'cover', title: t('What should a travel policy cover?', 'ما الذي يجب أن تغطيه سياسة السفر؟'), points: [
        t('Scope: the employees, contractors and visitors whose travel the company pays for', 'النطاق: الموظفون والمتعاقدون والزوار الذين تتحمل الشركة تكاليف سفرهم'),
        t('Approval: who approves a trip and how far ahead requests are made', 'الاعتماد: من يعتمد الرحلة وقبل كم من الوقت تُقدَّم الطلبات'),
        t('Booking: one channel, such as a travel agency, so trips are visible and supported', 'الحجز: قناة واحدة مثل وكالة سفر، لتكون الرحلات واضحة ومدعومة'),
        t('Flights: the class allowed, for example by flight length or job grade, and when flexible fares are allowed', 'الطيران: الدرجة المسموحة، مثلاً حسب مدة الرحلة أو المرتبة الوظيفية، ومتى يُسمح بالأسعار المرنة'),
        t('Hotels: the standard and a nightly limit by city', 'الفنادق: الفئة وحد أقصى لليلة حسب المدينة'),
        t('Ground transport and daily allowances', 'التنقلات البرية والبدلات اليومية'),
        t('Documents: who arranges visas and exit and re-entry visas, and how early', 'المستندات: من يرتّب التأشيرات وتأشيرات الخروج والعودة وقبل كم من الوقت'),
        t('Safety and support: emergency contacts, travel insurance and what to do if plans change', 'السلامة والدعم: جهات الاتصال في الطوارئ وتأمين السفر وما يجب فعله عند تغيّر الخطط'),
        t('Expenses: receipts, tax invoices and the deadline for claims', 'المصروفات: الإيصالات والفواتير الضريبية والموعد النهائي للمطالبات'),
      ] },
      { id: 'decisions', title: t('Which decisions does each area need?', 'ما القرارات التي يحتاجها كل مجال؟'), table: {
        caption: t('Questions to settle when drafting or reviewing a policy.', 'أسئلة تُحسم عند إعداد السياسة أو مراجعتها.'),
        head: [t('Area', 'المجال'), t('Questions to answer', 'أسئلة يجب الإجابة عنها')],
        rows: [
          [t('Approval', 'الاعتماد'), t('Who approves? How many days ahead for international trips?', 'من يعتمد؟ وقبل كم يوماً للرحلات الدولية؟')],
          [t('Flights', 'الطيران'), t('Economy or business, and from how many flight hours? Cheapest fare or flexible fare?', 'درجة سياحية أم أعمال، وابتداءً من كم ساعة طيران؟ أرخص سعر أم سعر مرن؟')],
          [t('Hotels', 'الفنادق'), t('Which standard? What nightly limit in Riyadh, Jeddah and abroad?', 'أي فئة؟ وما الحد الأقصى لليلة في الرياض وجدة وخارج المملكة؟')],
          [t('Changes', 'التعديلات'), t('Who pays change fees? When is a refundable fare justified?', 'من يتحمل رسوم التعديل؟ ومتى يكون السعر القابل للاسترداد مبرراً؟')],
          [t('Allowances', 'البدلات'), t('A daily allowance or actual costs? Which meals are covered?', 'بدل يومي أم التكاليف الفعلية؟ وأي الوجبات مشمولة؟')],
          [t('Duty of care', 'رعاية المسافرين'), t('Who holds the itinerary? Who does a traveller call in an emergency?', 'من يحتفظ بخط سير الرحلة؟ وبمن يتصل المسافر في الطوارئ؟')],
        ],
      } },
      { id: 'saudi', title: t('Points that matter for companies in Saudi Arabia', 'نقاط مهمة للمنشآت في المملكة'), points: [
        t('Plan around the Friday–Saturday weekend when setting travel days and approvals', 'خطط وفق عطلة نهاية الأسبوع (الجمعة والسبت) عند تحديد أيام السفر والاعتمادات'),
        t('Book early for Ramadan, Eid and school holidays, when flights and hotels fill quickly', 'احجز مبكراً لمواسم رمضان والأعياد والإجازات المدرسية، حين تمتلئ الرحلات والفنادق سريعاً'),
        t('Allow time for exit and re-entry visas for resident employees, and for destination visas', 'خصص وقتاً لتأشيرات الخروج والعودة للموظفين المقيمين ولتأشيرات الوجهات'),
        t('Ask Saudi suppliers for VAT tax invoices where the company recovers VAT', 'اطلب فواتير ضريبية من الموردين في المملكة حيث تسترد الشركة ضريبة القيمة المضافة'),
        t('Publish the policy in Arabic and English if your team works in both', 'انشر السياسة بالعربية والإنجليزية إن كان فريقك يعمل باللغتين'),
      ] },
      { id: 'rollout', title: t('How do you introduce the policy?', 'كيف تطبّق السياسة؟'),
        paras: [t('Keep the policy short enough to read in a few minutes, name one contact for questions and exceptions, and review it once a year against what trips actually cost. A one-page summary for travellers, with the booking channel and the emergency contact, is often more useful than a long document.', 'اجعل السياسة قصيرة بحيث تُقرأ في دقائق، وحدّد جهة اتصال واحدة للأسئلة والاستثناءات، وراجعها مرة كل عام مقارنة بالتكلفة الفعلية للرحلات. وكثيراً ما يكون ملخص من صفحة واحدة للمسافرين، يتضمن قناة الحجز وجهة الاتصال في الطوارئ، أكثر فائدة من مستند طويل.')] },
    ],
    faqs: [
      { q: t('Does a small company need a travel policy?', 'هل تحتاج الشركة الصغيرة إلى سياسة سفر؟'),
        a: t('Yes; even a one-page policy helps. It answers the questions travellers ask before every trip, such as which fare and hotel they may book, and avoids deciding case by case.', 'نعم، فحتى السياسة المكونة من صفحة واحدة مفيدة. إذ تجيب عن الأسئلة التي يطرحها المسافرون قبل كل رحلة، مثل السعر والفندق المسموح بحجزهما، وتغني عن القرار في كل حالة على حدة.') },
      { q: t('Can Airzone book within our travel policy?', 'هل يمكن لإيرزون الحجز ضمن سياسة السفر لدينا؟'),
        a: t('Share the rules that apply, such as the class of travel and the hotel limits, with each request. The travel team proposes options that fit them in writing, and nothing is booked until an approver confirms.', 'شارك القواعد المطبقة، مثل درجة السفر وحدود الفنادق، مع كل طلب. ويقترح فريق السفر خيارات تتوافق معها كتابياً، ولا يتم أي حجز قبل تأكيد صاحب الصلاحية.') },
      { q: t('What should a policy say about cancellations?', 'ماذا يجب أن تقول السياسة عن الإلغاء؟'),
        a: t('State who pays when a trip changes for business reasons, when flexible or refundable fares may be booked, and how quickly travellers must report a change. Fare rules differ, so the change and cancellation terms are shown in each written proposal.', 'حدّد من يتحمل التكلفة عند تغيّر الرحلة لأسباب تتعلق بالعمل، ومتى يجوز حجز الأسعار المرنة أو القابلة للاسترداد، ومدى سرعة إبلاغ المسافرين عن أي تغيير. وتختلف شروط الأسعار، لذا تُوضَّح شروط التعديل والإلغاء في كل عرض مكتوب.') },
    ],
    related: [
      link('/travel/corporate-travel', 'Corporate travel', 'سفر الشركات'), link('/travel/flights', 'Flights', 'الطيران'),
      link('/travel/hotels', 'Hotels', 'الفنادق'), link('/travel/airport-transfers', 'Airport transfers', 'خدمات المطار'),
    ],
    sources: [SRC.absher],
  },
};

assertSamePaths('guide-index (logistics and travel guides)', [...Object.keys(logisticsGuides), ...Object.keys(travelGuides)], Object.keys(guides));

/** Division of a guide path, from its URL. */
export const guideDivision = (path: string): 'logistics' | 'travel' => (path.startsWith('/logistics/') ? 'logistics' : 'travel');
