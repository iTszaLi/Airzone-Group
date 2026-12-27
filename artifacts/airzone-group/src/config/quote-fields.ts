/**
 * What the logistics quote form asks for each service. Every service gets the common questions
 * (service, shipment type, route, cargo, date, notes); this file adds the ones that matter for it.
 * Answers without their own API field are sent as labelled lines at the top of `details`
 * (always in English, for the team that reads them).
 */
import { serviceCatalog } from './service-catalog';

type Text = { en: string; ar: string };
type Choice = readonly [value: string, ar: string];
export type QuoteField = {
  name: string; label: Text; placeholder?: Text; maxLength?: number; type?: 'number';
  options?: readonly Choice[];
  /** Heading of the line in `details`; fields without it have their own API field. */
  line?: string;
};
export type QuoteKind = 'general' | 'air' | 'sea' | 'road' | 'heavy' | 'warehouse' | 'destuffing' | 'customs' | 'event';

const t = (en: string, ar: string): Text => ({ en, ar });
const NOT_SURE: Choice = ['Not sure yet', 'لم أحدد بعد'];

const field = {
  packages: { name: 'packages', label: t('Pallets or packages', 'عدد المنصات أو الطرود'), type: 'number' },
  weight: { name: 'weight', label: t('Total weight', 'الوزن الإجمالي'), placeholder: t('e.g. 12,000 kg', 'مثال: 12,000 كغ'), maxLength: 80 },
  dimensions: { name: 'dimensions', label: t('Dimensions', 'الأبعاد'), placeholder: t('L × W × H per piece', 'الطول × العرض × الارتفاع لكل قطعة'), maxLength: 120 },
  volume: { name: 'volume', line: 'Volume', label: t('Total volume', 'الحجم الإجمالي'), placeholder: t('e.g. 28 cubic metres', 'مثال: 28 متراً مكعباً'), maxLength: 60 },
  temperature: { name: 'temperature', line: 'Temperature requirement', label: t('Temperature requirement', 'متطلبات الحرارة'), options: [
    ['No temperature control needed', 'لا يلزم التحكم بالحرارة'], ['Temperature-controlled', 'متحكم بدرجة الحرارة'], NOT_SURE] },
  equipment: { name: 'equipment', line: 'Preferred vehicle/equipment', label: t('Preferred vehicle or equipment', 'المركبة أو المعدات المفضلة'), options: [
    ['Heavy-duty truck', 'شاحنة ثقيلة'], ['Flatbed trailer', 'مقطورة مسطحة'], ['Curtain-side trailer', 'مقطورة جانبية الستائر'],
    ['Other commercial trailer', 'مقطورة تجارية أخرى'], ['Specialised / oversized transport', 'نقل متخصص أو كبير الحجم'],
    ['Dayana 7-metre truck', 'شاحنة Dayana بطول 7 أمتار'], ['Dayana 5-metre truck', 'شاحنة Dayana بطول 5 أمتار'], ['Dayana van', 'عربة فان من Dayana'],
    ['Not sure, please advise', 'غير متأكد، أرجو الإرشاد']] },
  lifting: { name: 'lifting', line: 'Lifting equipment at loading and delivery', label: t('Crane or forklift on site', 'رافعة أو رافعة شوكية في الموقع'), options: [
    ['Available at both ends', 'متوفرة في موقعي التحميل والتسليم'], ['Needed at one or both ends', 'مطلوبة في أحد الموقعين أو كليهما'], NOT_SURE] },
  loadType: { name: 'loadType', line: 'Sea load type', label: t('Full or shared container', 'حاوية كاملة أو مشتركة'), options: [
    ['Full container (FCL)', 'حاوية كاملة (FCL)'], ['Shared container (LCL)', 'حاوية مشتركة (LCL)'], NOT_SURE] },
  containerType: { name: 'containerType', line: 'Container type', label: t('Container type', 'نوع الحاوية'), options: [
    ['20 ft standard', 'قياسية 20 قدماً'], ['40 ft standard', 'قياسية 40 قدماً'], ['40 ft high cube', 'عالية 40 قدماً'], ['Refrigerated', 'مبرّدة'],
    ['Open top or flat rack', 'مفتوحة السقف أو مسطحة'], NOT_SURE] },
  storagePeriod: { name: 'storagePeriod', line: 'Storage period', label: t('Storage period', 'مدة التخزين'), placeholder: t('e.g. 3 months from March', 'مثال: 3 أشهر من مارس'), maxLength: 80 },
  arrival: { name: 'arrival', line: 'Cargo moves by', label: t('How the cargo travels', 'طريقة نقل البضاعة'), options: [
    ['Sea', 'بحراً'], ['Air', 'جواً'], ['Road', 'براً'], NOT_SURE] },
  documents: { name: 'documents', line: 'Shipping documents', label: t('Shipping documents', 'مستندات الشحن'), options: [
    ['Ready', 'جاهزة'], ['Partly ready', 'جاهزة جزئياً'], ['Not started', 'لم يبدأ إعدادها'], NOT_SURE] },
  eventName: { name: 'eventName', line: 'Event', label: t('Event name', 'اسم الفعالية'), maxLength: 120 },
  venue: { name: 'venue', line: 'Venue', label: t('Venue and stand', 'المكان ورقم الجناح'), maxLength: 120 },
  eventDates: { name: 'eventDates', line: 'Event dates', label: t('Event dates', 'تواريخ الفعالية'), placeholder: t('e.g. 10–14 March', 'مثال: 10–14 مارس'), maxLength: 60 },
  returnTrip: { name: 'returnTrip', line: 'After the event', label: t('After the event', 'بعد الفعالية'), options: [
    ['Goods return to origin', 'تعود البضاعة إلى بلد المنشأ'], ['Goods stay in Saudi Arabia', 'تبقى البضاعة في المملكة'], ['Goods move to another event', 'تنتقل البضاعة إلى فعالية أخرى'], NOT_SURE] },
} satisfies Record<string, QuoteField>;

type Plan = { origin: Text; destination: Text; destinationOptions?: readonly Choice[]; fields: readonly QuoteField[] };

export const quotePlans: Record<QuoteKind, Plan> = {
  general: { origin: t('Origin', 'نقطة الانطلاق'), destination: t('Destination', 'الوجهة'), fields: [field.packages, field.weight, field.dimensions] },
  air: { origin: t('Departure airport or city', 'مطار أو مدينة المغادرة'), destination: t('Arrival airport or city', 'مطار أو مدينة الوصول'), fields: [field.packages, field.weight, field.dimensions] },
  sea: { origin: t('Loading port or city', 'ميناء أو مدينة التحميل'), destination: t('Discharge port or city', 'ميناء أو مدينة التفريغ'), fields: [field.loadType, field.containerType, field.weight, field.volume] },
  road: { origin: t('Loading location', 'موقع التحميل'), destination: t('Delivery location', 'موقع التسليم'), fields: [field.equipment, field.temperature, field.packages, field.weight, field.dimensions] },
  heavy: { origin: t('Loading location', 'موقع التحميل'), destination: t('Delivery location', 'موقع التسليم'), fields: [field.equipment, field.lifting, field.weight, field.dimensions] },
  warehouse: { origin: t('Where the goods are now', 'مكان البضاعة حالياً'), destination: t('Storage city', 'مدينة التخزين'),
    destinationOptions: [['Riyadh', 'الرياض'], ['Dammam', 'الدمام'], ['Jeddah', 'جدة'], ['Jubail', 'الجبيل'], NOT_SURE],
    fields: [field.storagePeriod, field.temperature, field.packages, field.volume] },
  destuffing: { origin: t('Where the container is', 'مكان الحاوية'), destination: t('Delivery or storage location', 'موقع التسليم أو التخزين'), fields: [field.containerType, field.packages, field.weight] },
  customs: { origin: t('Goods come from', 'البضاعة قادمة من'), destination: t('Goods go to', 'وجهة البضاعة'), fields: [field.arrival, field.documents, field.weight] },
  event: { origin: t('Where the goods are now', 'مكان البضاعة حالياً'), destination: t('Event city', 'مدينة الفعالية'), fields: [field.eventName, field.venue, field.eventDates, field.returnTrip, field.weight, field.dimensions] },
};

const kinds: Record<string, QuoteKind> = {
  'gcc-transportation': 'road', transportation: 'road', 'dayana-local-delivery': 'road', 'heavy-transport': 'heavy',
  warehousing: 'warehouse', 'container-destuffing': 'destuffing',
  'customs-clearance': 'customs', 'customs-documentation': 'customs', 'import-export': 'customs',
  'air-freight': 'air', 'sea-freight': 'sea', 'ata-carnet': 'event', 'exhibition-event-logistics': 'event',
};

/** The set of questions for a chosen service (its English name, the value the form submits). */
export function quoteKind(service: string): QuoteKind {
  const slug = serviceCatalog.find(s => s.en.name === service)?.path.split('/').pop();
  return (slug && kinds[slug]) || 'general';
}
