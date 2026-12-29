import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLocale } from '@/site/locale';
import { PhotoImg } from '@/components/ui-kit/Primitives';
import { usePrefersReducedMotion } from '@/motion/reduced-motion';
import { cabinWindows } from '@/config/travel-content';

/**
 * A row of aircraft windows, one per destination (owner's design, 29 Dec 2026). The chosen one is wide
 * and fully open; the others are narrow with the blind partly down. Choosing a window fills in the
 * destination on the boarding pass above. The blinds lift once, when the row first comes into view.
 */
export function CabinWindows({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const reduced = usePrefersReducedMotion();
  const [shut, setShut] = useState(false);
  const row = useRef<HTMLDivElement>(null);

  // Blinds start open in the served page, so the photos never depend on scripts.
  useEffect(() => {
    const el = row.current;
    if (reduced || !el || typeof IntersectionObserver === 'undefined' || el.getBoundingClientRect().top < window.innerHeight) return;
    setShut(true);
    const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { setShut(false); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => { io.disconnect(); setShut(false); };
  }, [reduced]);

  const wide = selected || cabinWindows[0].id;
  return <section className="tv-cabin" aria-labelledby="tv-cabin-title">
    <div className="az-container">
      <h2 id="tv-cabin-title">{ar ? 'اختر الوجهة من نافذتك' : 'Choose the view from your window'}</h2>
      <div ref={row} className={`tv-windows ${shut ? 'is-shut' : ''}`} role="group" aria-labelledby="tv-cabin-title" data-lenis-prevent-touch="">
        {cabinWindows.map((w, i) => <button key={w.id} type="button" className={`tv-window ${wide === w.id ? 'is-wide' : ''}`} aria-pressed={selected === w.id}
          style={{ '--i': i } as CSSProperties} onClick={() => onSelect(w.id)}>
          <span className="tv-window-frame"><span className="tv-window-glass"><PhotoImg photo={w.photo} sizes="(min-width: 761px) 480px, 300px" /><i aria-hidden="true" /></span></span>
          <span className="tv-window-name">{w[locale]}</span>
        </button>)}
      </div>
    </div>
  </section>;
}
