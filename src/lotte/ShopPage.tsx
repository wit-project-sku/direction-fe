/**
 * `/lotte/shop` — a 롯데 store's 상세 on the phone (kiosk-app LotteDetail + LotteIndoorDirections):
 * photos, name · category, 층 / 영업 시간 / 전화번호, the introduction and tags, then the
 * 건물 안 길안내 — the steps from the kiosk's floor and the 출발 · 도착 plans with the 현위치 pin,
 * the boarding / getting-off circles and the store's cell in red.
 *
 *   /lotte/shop?id=6056&k=13[&l=en]                                   (a tap on the course)
 *   /lotte/shop?id=6056&k=13&ib=DEPT_CHEONGNYANGNI&if=7F&it=B2F&iv=ELEVATOR
 *              &fv=0.2176,0.0414&tv=0.749,0.1717&ic=B2-037[&l=en]      (the kiosk's 상세 QR)
 *
 * The way rides in the kiosk's QR (its shop API row has `route.indoor`; the phone's
 * /api/shops/{id} has none). Without it — a store opened from the course — the page finds the
 * store's cell on the floor guide by its `no` and starts from the kiosk's 현위치 floor; the means
 * follow the server's rule (같은 층 도보 · 1~2개 층 에스컬레이터 · 3개 층 이상 엘리베이터), and with
 * no boarding points the plans draw no circles.
 *
 * `lang` is read too: the kiosk builds before this page sent the way to direction-fe's root with
 * `?shopdirection&id=&lang=…&ib=…`, and main.tsx sends those here.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactElement } from 'react';
import {
  fetchCellShapes,
  fetchFloorGuides,
  fetchShop,
  findCell,
  planImage,
  toShop,
  type FloorGuide,
  type FloorMap,
  type Shop,
} from './api';
import { COPY, ROUTE, floorChip, parseLang, say, siteName, type Lang } from './copy';
import { Frame, Status } from './Frame';
import s from './ShopPage.module.css';

type Pt = { x: number; y: number };
type Via = 'WALK' | 'ESCALATOR' | 'ELEVATOR';

interface Way {
  building: string | null;
  from: string;
  to: string;
  via: Via;
  fromVia: Pt | null;
  toVia: Pt | null;
  cellId: string | null;
}

const point = (raw: string | null): Pt | null => {
  const [x, y] = (raw ?? '').split(',').map(Number);
  return Number.isFinite(x) && Number.isFinite(y) && raw ? { x: x!, y: y! } : null;
};
const asVia = (raw: string | null | undefined): Via | null =>
  raw === 'WALK' || raw === 'ESCALATOR' || raw === 'ELEVATOR' ? raw : null;

/** Floor order from the plans when the building has them, else read off the name (B2F < B1F < 1F). */
function floorIndex(floor: string, guide: FloorGuide | null): number {
  const i = guide?.floors.findIndex((f) => f.floor === floor) ?? -1;
  if (i >= 0) return i;
  const m = /^(B)?(\d+)/i.exec(floor);
  if (!m) return NaN;
  return m[1] ? -Number(m[2]) : Number(m[2]) - 1;
}

export function ShopPage({ search, fromCourse }: { search: string; fromCourse: boolean }): ReactElement {
  const q = new URLSearchParams(search);
  const id = Number(q.get('id'));
  const kiosk = Number(q.get('k')) || null;
  const lang: Lang = parseLang(q.get('l') ?? q.get('lang'));

  const [shop, setShop] = useState<Shop | null | undefined>(undefined);
  const [guides, setGuides] = useState<FloorGuide[] | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    if (!Number.isFinite(id) || id <= 0) {
      setShop(null);
      return undefined;
    }
    let cancelled = false;
    fetchShop(id)
      .then((raw) => !cancelled && setShop(toShop(raw, lang)))
      .catch((e: unknown) => {
        console.error(e);
        if (!cancelled) setShop(null);
      });
    return () => {
      cancelled = true;
    };
  }, [id, lang]);
  useEffect(() => {
    if (kiosk == null) return undefined;
    let cancelled = false;
    fetchFloorGuides(kiosk)
      .then((g) => !cancelled && setGuides(g))
      .catch((e: unknown) => {
        console.warn(e);
        if (!cancelled) setGuides([]);
      });
    return () => {
      cancelled = true;
    };
  }, [kiosk]);
  useEffect(() => {
    document.title = shop ? `${shop.name} · LOTTE` : say(COPY.shopTitle, lang);
  }, [shop, lang]);

  return (
    <Frame
      lang={lang}
      kiosk={kiosk}
      title={say(COPY.shopTitle, lang)}
      {...(fromCourse ? { onBack: () => window.history.back(), backLabel: say(COPY.back, lang) } : {})}
    >
      {shop === undefined ? (
        <Status>{say(COPY.loading, lang)}</Status>
      ) : shop === null ? (
        <Status>{say(COPY.broken, lang)}</Status>
      ) : (
        <>
          <Detail shop={shop} lang={lang} />
          <Directions q={q} shop={shop} guides={guides} kiosk={kiosk} lang={lang} />
        </>
      )}
    </Frame>
  );
}

function Detail({ shop, lang }: { shop: Shop; lang: Lang }): ReactElement {
  const facts: Array<[string, string, ReactElement, string | null]> = [
    [say(COPY.floor, lang), shop.address, <PinIcon key="p" />, null],
    [say(COPY.hours, lang), shop.hours, <ClockIcon key="c" />, null],
    [say(COPY.phone, lang), shop.phone, <PhoneIcon key="t" />, shop.phone ? `tel:${shop.phone.replace(/[^\d+]/g, '')}` : null],
  ];
  return (
    <section className={s.card}>
      {shop.photos.length > 0 && (
        <div className={s.photos}>
          {shop.photos.slice(0, 6).map((src, i) => (
            <img
              key={src}
              src={src}
              alt={say(COPY.photo, lang, { n: i + 1 })}
              loading={i === 0 ? 'eager' : 'lazy'}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ))}
        </div>
      )}
      <div className={s.head}>
        <h2 className={s.name}>{shop.name}</h2>
        {shop.category && <span className={s.tag}>{shop.category}</span>}
      </div>
      <ul className={s.facts}>
        {facts
          .filter(([, v]) => !!v)
          .map(([label, value, icon, href]) => (
            <li key={label}>
              <span className={s.factIcon} aria-label={label}>
                {icon}
              </span>
              {href ? <a href={href}>{value}</a> : <span>{value}</span>}
            </li>
          ))}
      </ul>
      {(shop.homepage || shop.naver) && (
        <div className={s.links}>
          {shop.homepage && (
            <a className={s.link} href={shop.homepage} target="_blank" rel="noopener noreferrer">
              {say(COPY.website, lang)} ↗
            </a>
          )}
          {shop.naver && (
            <a className={s.link} href={shop.naver} target="_blank" rel="noopener noreferrer">
              {say(COPY.naver, lang)} ↗
            </a>
          )}
        </div>
      )}
      {shop.description && <p className={s.text}>{shop.description}</p>}
      {shop.tags && <p className={s.tags}>{shop.tags}</p>}
    </section>
  );
}

function Directions({
  q,
  shop,
  guides,
  kiosk,
  lang,
}: {
  q: URLSearchParams;
  shop: Shop;
  guides: FloorGuide[] | null;
  kiosk: number | null;
  lang: Lang;
}): ReactElement | null {
  const given = q.get('if') && q.get('it');
  const cell = guides ? findCell(guides, shop.no) : null;

  let way: Way | null = null;
  if (given) {
    way = {
      building: q.get('ib'),
      from: q.get('if')!,
      to: q.get('it')!,
      via: asVia(q.get('iv')) ?? 'WALK',
      fromVia: point(q.get('fv')),
      toVia: point(q.get('tv')),
      cellId: q.get('ic'),
    };
  } else if (cell?.guide.here?.floor) {
    const from = cell.guide.here.floor;
    const to = cell.map.floor;
    const n = Math.abs(floorIndex(to, cell.guide) - floorIndex(from, cell.guide));
    way = {
      building: cell.guide.building,
      from,
      to,
      via: from === to ? 'WALK' : n <= 2 ? 'ESCALATOR' : 'ELEVATOR',
      fromVia: null,
      toVia: null,
      cellId: cell.label.id,
    };
  }

  const guide =
    (way?.building ? guides?.find((g) => g.building === way.building) : null) ?? cell?.guide ?? null;

  if (!way) {
    // No way to draw — a store in another building, or one not on the plans: its plan alone.
    if (!cell) return null;
    return (
      <section className={s.card}>
        <h3 className={s.wayTitle}>{say(COPY.way, lang)}</h3>
        <Plan
          caption={say(ROUTE.arrive, lang, { floor: floorChip(cell.map.floor, lang) })}
          map={cell.map}
          lang={lang}
          cellId={cell.label.id}
          shopName={shop.name}
        />
        <p className={s.zoom}>{say(COPY.zoom, lang)}</p>
      </section>
    );
  }

  const place = siteName(kiosk, lang);
  const fromChip = floorChip(way.from, lang);
  const toChip = floorChip(way.to, lang);
  const same = way.from === way.to;
  const a = floorIndex(way.from, guide);
  const b = floorIndex(way.to, guide);
  const n = Number.isFinite(a) && Number.isFinite(b) ? Math.abs(b - a) : 0;
  const down = b < a;
  const viaName = way.via === 'ELEVATOR' ? say(ROUTE.elevator, lang) : say(ROUTE.escalator, lang);

  const line = same
    ? say(ROUTE.sameFloor, lang, { place })
    : n > 0
      ? say(ROUTE.fromPlace, lang, { place, move: say(down ? ROUTE.floorsDown : ROUTE.floorsUp, lang, { n }) })
      : place;
  const pill = same ? say(ROUTE.sameFloorAt, lang, { floor: fromChip }) : `${fromChip} → ${toChip}`;
  const here = guide?.here && guide.here.floor === way.from && guide.here.x != null && guide.here.y != null
    ? { x: guide.here.x, y: guide.here.y }
    : null;
  const departMeta = !same ? (here && way.fromVia ? say(ROUTE.goVia, lang, { via: viaName }) : `${say(ROUTE.here, lang)} · ${say(ROUTE.goViaPlain, lang, { via: viaName })}`) : say(ROUTE.here, lang);
  const arriveMeta = say(same ? ROUTE.arriveSame : down ? ROUTE.arriveDown : ROUTE.arriveUp, lang, { floor: toChip });

  const fromMap = guide?.floors.find((f) => f.floor === way.from) ?? null;
  const toMap = guide?.floors.find((f) => f.floor === way.to) ?? null;

  return (
    <section className={s.card}>
      <h3 className={s.wayTitle}>{say(COPY.way, lang)}</h3>
      <p className={s.wayLine}>{line}</p>
      <div className={s.mode}>
        <span>🚶 {say(ROUTE.walk, lang)}</span>
        <span className={s.modeTime}>{pill}</span>
      </div>
      <ol className={s.steps}>
        <li className={`${s.step} ${same ? s.stepDashed : ''}`}>
          <span className={s.stepDot} aria-hidden />
          <div>
            <p className={s.stepName}>{`${place} ${fromChip}`}</p>
            <p className={s.stepMeta}>{departMeta}</p>
          </div>
        </li>
        {!same && (
          <li className={s.step}>
            <span className={s.stepDot} aria-hidden />
            <div>
              <p className={s.stepName}>
                {viaName} <span className={s.pill}>{pill}</span>
              </p>
              {n > 0 && <p className={s.stepMeta}>{say(down ? ROUTE.goDown : ROUTE.goUp, lang, { n })}</p>}
            </div>
          </li>
        )}
        <li className={`${s.step} ${s.stepLast}`}>
          <span className={`${s.stepDot} ${s.stepDotHollow}`} aria-hidden />
          <div>
            <p className={`${s.stepName} ${s.stepDest}`}>{shop.name}</p>
            <p className={s.stepMeta}>{arriveMeta}</p>
          </div>
        </li>
      </ol>
      {way.via === 'ELEVATOR' && <p className={s.foot}>{say(ROUTE.foot, lang)}</p>}

      {(fromMap || toMap) && (
        <div className={s.plans}>
          {same ? (
            <Plan
              caption={say(ROUTE.arrive, lang, { floor: toChip })}
              map={(toMap ?? fromMap)!}
              lang={lang}
              here={here}
              cellId={way.cellId}
              shopName={shop.name}
            />
          ) : (
            <>
              {fromMap && (
                <Plan
                  caption={say(ROUTE.depart, lang, { floor: fromChip })}
                  map={fromMap}
                  lang={lang}
                  here={here}
                  via={way.fromVia}
                />
              )}
              {toMap && (
                <Plan
                  caption={say(ROUTE.arrive, lang, { floor: toChip })}
                  map={toMap}
                  lang={lang}
                  via={way.toVia}
                  cellId={way.cellId}
                  shopName={shop.name}
                />
              )}
            </>
          )}
          <p className={s.zoom}>{say(COPY.zoom, lang)}</p>
        </div>
      )}
    </section>
  );
}

/** The boarding / getting-off circle in the plan's own units (the kiosk's: r 44, line 9). */
const VIA_R = 44;
const VIA_LINE = 9;
/** How much larger a tapped plan draws. */
const ZOOM = 2.6;

function Plan({
  caption,
  map,
  lang,
  here,
  via,
  cellId,
  shopName,
}: {
  caption: string;
  map: FloorMap;
  lang: Lang;
  here?: Pt | null;
  via?: Pt | null;
  cellId?: string | null;
  shopName?: string;
}): ReactElement {
  const [shapes, setShapes] = useState<Record<string, string>>({});
  const [zoomed, setZoomed] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!cellId) return undefined;
    let cancelled = false;
    void fetchCellShapes(map.mapUrl).then((x) => !cancelled && setShapes(x));
    return () => {
      cancelled = true;
    };
  }, [map.mapUrl, cellId]);
  const cell = cellId ? (map.labels.find((l) => l.id === cellId) ?? null) : null;
  const box = cell?.box ?? null;
  const shape = cellId ? shapes[cellId] : undefined;
  const W = map.width;
  const H = map.height;
  /* Enlarged, the plan is ZOOM× the card's width and scrolls; it opens on the red cell, else the
     현위치, else the circle. */
  const focus = cell ? { x: cell.x, y: cell.y } : (here ?? via ?? null);
  useEffect(() => {
    const el = scroller.current;
    if (!zoomed || !el) return;
    const f = focus ?? { x: 0.5, y: 0.5 };
    el.scrollTo({
      left: f.x * el.scrollWidth - el.clientWidth / 2,
      top: f.y * el.scrollHeight - el.clientHeight / 2,
    });
  }, [zoomed]);
  return (
    <figure className={s.plan}>
      <figcaption className={s.planCaption}>{caption}</figcaption>
      <div
        ref={scroller}
        className={`${s.planScroll} ${zoomed ? s.planScrollZoomed : ''}`}
        role="button"
        tabIndex={0}
        aria-pressed={zoomed}
        onClick={() => setZoomed((z) => !z)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') setZoomed((z) => !z);
        }}
      >
      <div className={s.planBox} style={{ aspectRatio: `${W} / ${H}`, width: zoomed ? `${ZOOM * 100}%` : '100%' }}>
        <img className={s.planImg} src={planImage(map, lang)} alt="" />
        <svg className={s.planMarks} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
          {shape ? (
            <path className={s.cell} d={shape} />
          ) : box ? (
            <rect
              className={s.cell}
              x={box[0] * W}
              y={box[1] * H}
              width={(box[2] - box[0]) * W}
              height={(box[3] - box[1]) * H}
            />
          ) : null}
          {via && <circle className={s.via} cx={via.x * W} cy={via.y * H} r={VIA_R} strokeWidth={VIA_LINE} />}
        </svg>
        {cell && shopName && (
          <span
            className={s.cellName}
            style={{ left: `${cell.x * 100}%`, top: `${(box ? box[1] : cell.y) * 100}%` } as CSSProperties}
          >
            {shopName}
          </span>
        )}
        {here && (
          <span className={s.here} style={{ left: `${here.x * 100}%`, top: `${here.y * 100}%` }}>
            <span className={s.hereDot} />
            <span className={s.hereLabel}>{say(ROUTE.here, lang)}</span>
          </span>
        )}
      </div>
      </div>
    </figure>
  );
}

const PinIcon = (): ReactElement => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <path d="M12 21s-6.5-6.1-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.9-6.5 11-6.5 11z" fill="none" stroke="currentColor" strokeWidth="2" />
    <circle cx="12" cy="10" r="2.3" fill="currentColor" />
  </svg>
);
const ClockIcon = (): ReactElement => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const PhoneIcon = (): ReactElement => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <path
      d="M6.6 3.5h2.6l1.4 4.2-2 1.4a12 12 0 0 0 6.3 6.3l1.4-2 4.2 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);
