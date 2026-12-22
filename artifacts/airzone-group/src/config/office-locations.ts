import { businessContacts } from './business-contacts';

type Text = { en: string; ar: string };

/**
 * Riyadh office of Airzone Travel & Tourism, the travel business of Airzone Group (/locations/riyadh and the
 * office entry on /locations). Address, phone, email and WhatsApp come from business-contacts.ts (owner-confirmed).
 * The Google Maps listing URL was supplied by the owner on 4 Nov 2026; the listing's name, coordinates, plus code
 * and opening hours were read from it the same day. Keep them in step with the Google Business Profile, and never
 * add a rating, review count or service the listing does not show.
 */
export const riyadhOffice = {
  path: '/locations/riyadh',
  contact: businessContacts.travel,
  /** Google Maps listing "AirZone Travel & Tourism", exactly as supplied. Used for every directions link on the page. */
  mapsListingUrl: 'https://www.google.com/maps/place/AirZone+Travel+%26+Tourism/@24.6536512,46.7272678,1030m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3e2f056473ade2a7:0x36d68cc21928b35d!8m2!3d24.6536512!4d46.7298481!16s%2Fg%2F11kbr96c69',
  listingName: 'AirZone Travel & Tourism',
  geo: { latitude: 24.6536512, longitude: 46.7298481 },
  plusCode: 'MP3H+FW',
  district: { en: 'Al Malaz', ar: 'الملز' } as Text,
  /** Arabic rendering of the owner-confirmed address in business-contacts.ts. */
  addressAr: 'الأمير فهد بن إبراهيم آل سعود، الملز، الرياض 12642، المملكة العربية السعودية',
  /** As shown on the Google Maps listing (4 Nov 2026): Saturday to Thursday 09:00–18:00, closed on Friday. */
  hours: { days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '09:00', closes: '18:00' },
  hoursText: { en: 'Saturday to Thursday, 9:00 am to 6:00 pm', ar: 'من السبت إلى الخميس، من 9:00 صباحاً حتى 6:00 مساءً' } as Text,
  updated: '2026-11-04',
};

/** Google Maps embed for the office coordinates; loaded only after the visitor asks for the map. */
export const officeMapEmbedUrl = (locale: 'en' | 'ar') =>
  `https://www.google.com/maps?q=${riyadhOffice.geo.latitude},${riyadhOffice.geo.longitude}&z=17&hl=${locale}&output=embed`;
