/**
 * Privacy notice and website terms, English with a matching Arabic translation. They describe only what the website does today (see the
 * forms, api-server/src/lib/enquiry.ts and analytics/runtime.tsx). NOT YET LEGALLY REVIEWED: the open
 * points are listed in docs/LEGAL-REVIEW.md and must be settled before the public launch.
 */
export type LegalSection = { title: string; body: string[] };

export const privacyEn: LegalSection[] = [
  { title: 'Who this notice covers', body: [
    'This notice covers the Airzone Group website and the enquiries sent through it. Logistics enquiries are handled by Airzone Logistics and travel enquiries by Airzone Travel & Tourism.',
  ] },
  { title: 'Information you send us', body: [
    'Our forms ask for contact details such as your name, email address, phone number and company, and for details of what you need, such as cargo, route, dates or travel plans. Fields marked as optional can be left blank.',
    'With your enquiry the website also records the page you sent it from, the page that referred you to us and any campaign tags in the link you followed. Please do not send identity documents, payment details or other sensitive information through the forms.',
  ] },
  { title: 'How we use it', body: [
    'We use the information to understand your request, reply to it, prepare a quotation and keep a record of the enquiry. Our forms are not used to sign you up for marketing.',
  ] },
  { title: 'Who handles it', body: [
    'Enquiries go to the Airzone team responsible for the service. Providers that host this website, store enquiries or deliver our email process the information for us so that the website can work. Arranging a service may also involve carriers, customs brokers, hotels, airlines or authorities, who receive the details needed for that service.',
  ] },
  { title: 'Analytics and browser storage', body: [
    'Analytics is optional. If Google Analytics 4 is in use on this website, it loads only after you allow it. It measures page views, contact clicks, form starts and enquiries received. It is not sent names, email addresses, phone numbers, messages or enquiry references.',
    'Your analytics choice and your language are saved in your browser. You can change the analytics choice at any time with the privacy choices button below; choosing to reject stops further events and attempts to remove the analytics cookies set for this website.',
  ] },
  { title: 'Questions and requests', body: [
    'To ask what information we hold about you, or to have it corrected or deleted, use the contact form and choose “Something else”. Tell us which enquiry it concerns so that we can find it.',
  ] },
];

export const termsEn: LegalSection[] = [
  { title: 'About this website', body: [
    'This website gives general information about Airzone Group and its two businesses, Airzone Logistics and Airzone Travel & Tourism. It is not an offer or a commitment to provide a service.',
  ] },
  { title: 'Using the website', body: [
    'You agree to use this website lawfully, not to interfere with its operation and not to attempt to access restricted areas without authorization.',
  ] },
  { title: 'Logistics services', body: [
    'Sending an enquiry does not create a booking. Scope, charges and responsibilities are set out in a written quotation, and availability is confirmed for each shipment. Work may involve carriers, partner-operated equipment and licensed customs brokers.',
    'Customs release, duties, permits and inspection times are decided by the relevant authorities. Information about regulations on this website is general and is not legal or customs advice.',
  ] },
  { title: 'Travel services', body: [
    'Travel enquiries are handled separately by Airzone Travel & Tourism. The travel forms are not a live booking system. Prices, availability and the conditions for changes, cancellations and refunds are confirmed before you book, and visa decisions are made by the authorities concerned.',
  ] },
  { title: 'Tracking information', body: [
    'Shipment status on this website is entered by our team. It is not live carrier tracking.',
  ] },
  { title: 'Changes', body: ['Airzone Group may update this website and these terms from time to time.'] },
];

export const privacyAr: LegalSection[] = [
  { title: 'نطاق هذا الإشعار', body: [
    'يشمل هذا الإشعار موقع مجموعة إيرزون والاستفسارات المرسلة من خلاله. تتولى إيرزون للخدمات اللوجستية الاستفسارات اللوجستية، وتتولى إيرزون للسفر والسياحة استفسارات السفر.',
  ] },
  { title: 'المعلومات التي ترسلها إلينا', body: [
    'تطلب نماذجنا بيانات التواصل مثل الاسم والبريد الإلكتروني ورقم الهاتف والشركة، وتفاصيل ما تحتاج إليه مثل البضاعة أو المسار أو التواريخ أو خطط السفر. ويمكنك ترك الحقول الاختيارية فارغة.',
    'يسجل الموقع مع استفسارك الصفحة التي أرسلته منها، والصفحة التي أحالتك إلينا، وأي وسوم حملات في الرابط الذي استخدمته. يرجى عدم إرسال وثائق الهوية أو بيانات الدفع أو أي معلومات حساسة أخرى عبر النماذج.',
  ] },
  { title: 'كيف نستخدمها', body: [
    'نستخدم المعلومات لفهم طلبك والرد عليه وإعداد عرض السعر والاحتفاظ بسجل للاستفسار. ولا تُستخدم نماذجنا لتسجيلك في رسائل تسويقية.',
  ] },
  { title: 'من يتعامل معها', body: [
    'تصل الاستفسارات إلى فريق إيرزون المسؤول عن الخدمة. وتعالج الجهات التي تستضيف الموقع أو تخزن الاستفسارات أو توصل بريدنا الإلكتروني المعلومات نيابة عنا ليعمل الموقع. وقد يتطلب ترتيب الخدمة مشاركة التفاصيل اللازمة لها مع ناقلين أو مخلصين جمركيين أو فنادق أو شركات طيران أو جهات حكومية.',
  ] },
  { title: 'التحليلات والتخزين في المتصفح', body: [
    'التحليلات اختيارية. إذا كان Google Analytics 4 مستخدماً في هذا الموقع فلن يُحمّل إلا بعد موافقتك. وهو يقيس مشاهدات الصفحات والنقر على وسائل التواصل وبدء النماذج والاستفسارات المستلمة، ولا تُرسل إليه أسماء أو عناوين بريد أو أرقام هواتف أو رسائل أو أرقام مراجع الاستفسارات.',
    'يُحفظ اختيارك للتحليلات ولغتك في متصفحك. ويمكنك تغيير اختيار التحليلات في أي وقت من زر خيارات الخصوصية أدناه؛ ويؤدي اختيار الرفض إلى إيقاف إرسال الأحداث ومحاولة حذف ملفات تعريف الارتباط الخاصة بالتحليلات في هذا الموقع.',
  ] },
  { title: 'الأسئلة والطلبات', body: [
    'لمعرفة المعلومات التي نحتفظ بها عنك أو تصحيحها أو حذفها، استخدم نموذج التواصل واختر «موضوع آخر»، واذكر الاستفسار المعني لنتمكن من العثور عليه.',
  ] },
];

export const termsAr: LegalSection[] = [
  { title: 'عن هذا الموقع', body: [
    'يقدم هذا الموقع معلومات عامة عن مجموعة إيرزون ونشاطيها: إيرزون للخدمات اللوجستية وإيرزون للسفر والسياحة. ولا يُعد عرضاً لتقديم خدمة أو التزاماً بها.',
  ] },
  { title: 'استخدام الموقع', body: [
    'توافق على استخدام هذا الموقع بصورة مشروعة، وعدم التدخل في تشغيله، وعدم محاولة الوصول إلى المناطق المقيدة دون تصريح.',
  ] },
  { title: 'الخدمات اللوجستية', body: [
    'لا يُنشئ إرسال الاستفسار حجزاً. يُحدَّد نطاق العمل والرسوم والمسؤوليات في عرض سعر مكتوب، ويُؤكَّد التوفر لكل شحنة. وقد يشمل العمل ناقلين ومعدات يشغلها شركاء ومخلصين جمركيين مرخصين.',
    'تحدد الجهات المختصة الفسح الجمركي والرسوم والتصاريح ومواعيد المعاينة. والمعلومات المتعلقة بالأنظمة في هذا الموقع عامة ولا تُعد استشارة قانونية أو جمركية.',
  ] },
  { title: 'خدمات السفر', body: [
    'تتولى إيرزون للسفر والسياحة استفسارات السفر بصورة مستقلة. نماذج السفر ليست نظام حجز فوري. وتُؤكَّد الأسعار والتوفر وشروط التغيير والإلغاء والاسترداد قبل الحجز، وتتخذ الجهات المعنية قرارات التأشيرات.',
  ] },
  { title: 'معلومات التتبع', body: [
    'يُدخل فريقنا حالة الشحنة المعروضة في هذا الموقع، وهي ليست تتبعاً مباشراً من الناقل.',
  ] },
  { title: 'التحديثات', body: ['قد تقوم مجموعة إيرزون بتحديث هذا الموقع وهذه الشروط من حين لآخر.'] },
];
