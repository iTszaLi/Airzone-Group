/**
 * Homepage questions (English). Every answer restates facts already published on the service
 * pages; nothing here is a new claim. Keep them in step with those pages when they change.
 */
export const homeFaqs: { q: string; a: string; href: string; link: string }[] = [
  {
    q: 'What logistics services does Airzone provide?',
    a: 'Customs clearance coordination, import and export documentation, road and heavy transportation, air and sea freight coordination, temperature-controlled warehousing, local delivery under the Dayana name, and exhibition logistics. Services can be combined under one quotation.',
    href: '/logistics', link: 'See all logistics services',
  },
  {
    q: 'Does Airzone arrange customs clearance in Saudi Arabia?',
    a: 'Yes, as a coordinator. We prepare and check the documents and coordinate the steps. The declaration itself is lodged on ZATCA’s Fasah platform by the importer or a licensed customs broker, and the authorities decide on release, duties and timing.',
    href: '/logistics/customs-clearance', link: 'How customs clearance works',
  },
  {
    q: 'Does Airzone handle air and sea freight?',
    a: 'Yes. Air and sea freight is coordinated through airlines, shipping lines and forwarding partners, together with documents, customs and road delivery. Airzone does not own aircraft or vessels.',
    href: '/logistics/freight-forwarding', link: 'Freight forwarding',
  },
  {
    q: 'Which GCC countries can you deliver to by road?',
    a: 'Road freight can be arranged between Saudi Arabia and the UAE, Kuwait, Qatar, Bahrain and Oman. Each route is confirmed for vehicle availability, border procedures and the cargo itself before work begins.',
    href: '/logistics/gcc-transportation', link: 'GCC transportation',
  },
  {
    q: 'Which Saudi cities have warehousing?',
    a: 'Riyadh, Dammam, Jeddah and Jubail. Storage conditions, temperature ranges and space differ by facility, so they are confirmed for your product in the quotation.',
    href: '/locations', link: 'Service locations',
  },
  {
    q: 'What do you need from us to prepare a quotation?',
    a: 'The service you need, origin and destination, cargo type, weight and dimensions, and your target date. Any temperature, handling or document requirements also help. Send what you know and the team will ask for anything missing.',
    href: '/logistics/request-quote', link: 'Request a logistics quote',
  },
];
