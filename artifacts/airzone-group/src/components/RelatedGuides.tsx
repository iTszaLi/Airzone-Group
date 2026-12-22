import { ArrowUpRight } from 'lucide-react';
import { Link, useLocale } from '@/site/locale';
import { guideName, relatedGuides } from '@/config/guide-index';

/**
 * "Guides" links added at the end of existing logistics and travel pages (4 Nov 2026). Logistics pages list
 * logistics guides only and travel pages travel guides only (config/guide-index.ts). Renders nothing for
 * pages without guides, and the same section in both languages so the language switch keeps its place.
 */
export function RelatedGuides({ path }: { path: string }) {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const links = relatedGuides[path];
  if (!links?.length) return null;
  const travel = !path.startsWith('/logistics');
  return <section className="az-section-tight az-travel-more az-guides-more" aria-labelledby="az-guides-more">
    <div className="az-container">
      <h2 id="az-guides-more">{travel ? (ar ? 'أدلة تساعدك على التخطيط' : 'Guides to help you plan') : (ar ? 'أدلة تساعدك على الشحن' : 'Guides for shippers and importers')}</h2>
      <ul className="az-link-tiles">
        {links.map(href => <li key={href}><Link href={href}><span>{guideName(href)?.[locale]}</span><ArrowUpRight size={16} aria-hidden="true" className="az-flip" /></Link></li>)}
      </ul>
    </div>
  </section>;
}
