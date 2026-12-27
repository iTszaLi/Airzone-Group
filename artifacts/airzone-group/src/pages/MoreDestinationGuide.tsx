import { moreDestinations } from '@/config/guide-index';
import { destinationGuides } from '@/config/travel-destinations';
import { travelLinkNamesAr, travelOverview } from '@/config/travel-overview';
import { useLocale } from '@/site/locale';
import { MoreDestinationPage } from './MoreDestinationPage';

/** Destination guides added on 4 Nov 2026 (config/guide-index.ts, copy in config/travel-destinations-more.ts); same layout. */
export function MoreDestinationGuide({ path }: { path: string }) {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const g = moreDestinations[path];
  const l = ar ? 'ar' : 'en';
  const related = [
    ...[...Object.entries(destinationGuides), ...Object.entries(moreDestinations)].filter(([p]) => p !== path).map(([href, d]) => ({ href, label: d.name[l] })),
    { href: '/travel/guides/international-travel-checklist', label: ar ? 'قائمة التحقق للسفر الدولي' : 'International travel checklist' },
    ...['/travel/holiday-packages', '/travel/international-tours', '/travel/flights', '/travel/hotels'].map(href => ({ href, label: ar ? (travelLinkNamesAr[href] ?? travelOverview[href][0]) : travelOverview[href][0] })),
  ];
  return <MoreDestinationPage path={path} copy={{ title: g.name[l], lead: g.lead[l], text: g.text[l] }} related={related} parent={{ href: '/destinations', label: ar ? 'الوجهات' : 'Destinations' }} />;
}
