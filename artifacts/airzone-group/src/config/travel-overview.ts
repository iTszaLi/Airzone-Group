import { assertSamePaths, travelServicePaths } from './route-paths';

/** Short copy of each travel service page: title, lead and text. Arabic is in page-localization.ts. */
export const travelOverview: Record<string, [string, string, string]> = {
  '/travel': ['Travel, thoughtfully brought together', 'From the first idea to the final detail, plan a journey that feels like yours.', 'A single conversation can bring the moving parts of a trip into focus. Tell us where you want to go.'],
  '/travel/flights': ['Flights', 'Find a flight plan that fits your journey.', 'Share your departure city, destination and dates. Our team can help explore your options.'],
  '/travel/holiday-packages': ['Holiday packages', 'Time away, planned around what matters to you.', 'Tell us the kind of holiday you have in mind and we will help shape the next step.'],
  '/travel/international-tours': ['International tours', 'See somewhere new, with a plan that works for you.', 'Start with a destination or a feeling. We can help explore the details together.'],
  '/travel/domestic-tours': ['Domestic tours', 'Discover more of Saudi Arabia, at your own pace.', 'Share the places and experiences you have in mind.'],
  '/travel/hotels': ['Hotels', 'A stay that fits the rest of your journey.', 'Let us know your destination, dates and preferences.'],
  '/travel/visa-assistance': ['Visa assistance', 'Guidance to help you understand your visa requirements.', 'Requirements depend on your destination and circumstances. Share your plans and we can discuss the right support.'],
  '/travel/umrah': ['Umrah', 'Plan your pilgrimage with considered travel support.', 'Tell us your preferred dates and travel arrangements so our team can help you plan.'],
  '/travel/corporate-travel': ['Corporate travel', 'Travel support for teams, meetings and business journeys.', 'Share your company travel needs and our team can help understand the right arrangements.'],
  '/travel/airport-transfers': ['Airport transfers', 'A smoother connection between arrival and onward travel.', 'Share your flight details and ground transport needs.'],
};

export const travelLinkNamesAr: Record<string, string> = {
  '/travel/flights': 'الطيران', '/travel/holiday-packages': 'باقات العطلات', '/travel/international-tours': 'الجولات الدولية',
  '/travel/domestic-tours': 'الجولات الداخلية', '/travel/hotels': 'الفنادق', '/travel/visa-assistance': 'مساعدة التأشيرات',
  '/travel/umrah': 'العمرة', '/travel/airport-transfers': 'خدمات المطار',
};

assertSamePaths('travelServicePaths', travelServicePaths, Object.keys(travelOverview).filter(p => p !== '/travel'));
