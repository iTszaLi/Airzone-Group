import { useLocale } from '@/site/locale';
import { LAND, MAP, nodes, project, routes } from './gcc-geo';

const pos = Object.fromEntries(nodes.map(n => [n.id, project(n.lat, n.lon)]));

/** A gently curved line between two cities, bent sideways by a share of its length. */
const routePath = (a: string, b: string, bend: number) => {
  const p = pos[a], q = pos[b];
  const dx = q.x - p.x, dy = q.y - p.y;
  const mx = (p.x + q.x) / 2 - dy * bend, my = (p.y + q.y) / 2 + dx * bend;
  return `M${p.x.toFixed(1)} ${p.y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
};

/**
 * Illustrative GCC network: Saudi warehouse cities (green) and GCC road destinations (blue) on a
 * flat, server-rendered map. Geography is never mirrored, including in right-to-left layouts, so
 * label positions are physical (left/top) on purpose.
 */
export function GccNetwork() {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const label = ar
    ? 'رسم توضيحي لمدن المستودعات في المملكة ووجهات النقل البري في دول الخليج'
    : 'Illustrative map of Saudi warehouse cities and GCC road transportation destinations';

  return <figure className="az-net">
    <div className="az-net-stage" role="img" aria-label={label}>
      <svg className="az-net-svg" viewBox={`0 0 ${MAP.width} ${MAP.height}`} aria-hidden="true" focusable="false">
        <path className="az-net-land" d={LAND} />
        {routes.map(([a, b, bend]) => <path key={`${a}-${b}`} className="az-net-route" d={routePath(a, b, bend)} />)}
        {nodes.map(n => <line key={n.id} className="az-net-leader" x1={pos[n.id].x} y1={pos[n.id].y} x2={n.label.x} y2={n.label.y} />)}
        {nodes.map(n => <g key={n.id} className={`az-net-node az-net-${n.kind}`}>
          <circle cx={pos[n.id].x} cy={pos[n.id].y} r="11" className="az-net-halo" />
          <circle cx={pos[n.id].x} cy={pos[n.id].y} r="5.5" className="az-net-pin" />
        </g>)}
      </svg>
      <div className="az-net-labels" aria-hidden="true">
        {nodes.map(n => <span key={n.id} className={`az-net-label az-net-label-${n.kind} az-net-side-${n.label.side}`}
          style={{ left: `${(n.label.x / MAP.width) * 100}%`, top: `${(n.label.y / MAP.height) * 100}%` }}>
          {ar ? n.ar : n.en}
        </span>)}
      </div>
    </div>
    <figcaption className="az-net-legend">
      <span><i className="az-dot az-dot-orange" />{ar ? 'مدن المستودعات المتحكم بحرارتها' : 'Temperature-controlled warehouse cities'}</span>
      <span><i className="az-dot az-dot-blue" />{ar ? 'وجهات خليجية، تُؤكَّد لكل مسار' : 'GCC destinations, confirmed route by route'}</span>
      <small>{ar ? 'رسم توضيحي؛ المسارات لا تمثل جداول ثابتة.' : 'Illustrative only; routes are not fixed schedules.'}</small>
    </figcaption>
  </figure>;
}
