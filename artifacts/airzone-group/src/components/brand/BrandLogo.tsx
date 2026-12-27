/**
 * The one official logo, AIRZONE LOGISTICS, used on every page and for both businesses
 * (docs/branding-assets.md). It keeps its own navy background because its lettering is white,
 * so it always sits on a navy plate; never recoloured, stretched or cut out by CSS.
 */
import { useLocale } from '@/site/locale';

const file = (width: number) => `${import.meta.env.BASE_URL}assets/brand/airzone-logo-v3-${width}.webp`;

export function BrandLogo({ sizes = '160px', eager = false, decorative = false }: {
  sizes?: string; eager?: boolean; decorative?: boolean;
}) {
  const { locale } = useLocale();
  // The logo gives way to the hero image, the LCP element, which needs the bandwidth first.
  return <img className="brand-logo" src={file(320)} srcSet={[160, 320, 640].map(w => `${file(w)} ${w}w`).join(', ')}
    sizes={sizes} width={736} height={844} alt={decorative ? '' : locale === 'ar' ? 'إيرزون للخدمات اللوجستية' : 'Airzone Logistics'}
    loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'low' : undefined} decoding="async" />;
}
