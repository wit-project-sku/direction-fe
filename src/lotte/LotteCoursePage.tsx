import { useEffect, useState, type ReactElement } from 'react';
import { shopToDetailFields } from '../shopApi';
import type { Lang } from '../types';
import { ENTER_BEFORE_MIN, demoLotteCourse, loadLotteCourse, toHm, type LotteCourse, type LottePlace } from './lotteCourse';
import { COPY, PARTY, SITES, hall, minutes, say, span } from './lotteCopy';
import styles from './LotteCoursePage.module.css';

/** The shortest stop (a 25-minute browse) plus the walks either side — the kiosk's SHORTEST_BEFORE_MIN. */
const SHORTEST_BEFORE_MIN = 30;

interface Row {
  key: string;
  kind: 'here' | 'place' | 'enter' | 'movie';
  at: number;
  badge: string;
  name: string;
  detail: string;
  open?: string;
  walk?: number | null;
  place?: LottePlace;
}

/**
 * `/lotte` — phone view of the kiosk's 롯데 '뭐하지' 영화 전후 코스 result (Figma C-02, 8768:663),
 * reached by the QR under it. Same order and shapes as the kiosk: the red hero (movie · time ·
 * party · kind), then the timeline — 지금 여기, the places before, 상영관 입장, the film, the places
 * after. A place opens in place to show its photo, floor, hours and phone.
 */
export function LotteCoursePage(): ReactElement {
  const [course, setCourse] = useState<LotteCourse | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('demo') === '1') {
      setCourse(demoLotteCourse());
      setLoading(false);
      return;
    }
    let cancelled = false;
    void loadLotteCourse(window.location.search)
      .then((c) => !cancelled && setCourse(c))
      .catch((e: unknown) => {
        console.error(e);
        if (!cancelled) setCourse(null);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const lang: Lang = course?.lang ?? 'ko';
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = say(COPY.title, lang);
  }, [lang]);

  const site = course ? SITES[course.kiosk] : undefined;
  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <header className={styles.header}>
          <span className={styles.brand}>LOTTE</span>
          {site && <span className={styles.site}>{lang === 'ko' ? site.ko : site.en}</span>}
          <h1 className={styles.title}>{say(COPY.title, lang)}</h1>
          <p className={styles.subtitle}>{say(COPY.subtitle, lang)}</p>
        </header>
        {loading ? (
          <div className={styles.status}>{say(COPY.loading, lang)}</div>
        ) : !course ? (
          <div className={styles.status}>{say(COPY.broken, lang)}</div>
        ) : (
          <Course course={course} open={open} onToggle={(k) => setOpen((o) => (o === k ? null : k))} />
        )}
      </div>
    </div>
  );
}

function Course({
  course,
  open,
  onToggle,
}: {
  course: LotteCourse;
  open: string | null;
  onToggle: (key: string) => void;
}): ReactElement {
  const { lang, when } = course;
  const end = course.start + course.runtime;
  const enterAt = course.start - ENTER_BEFORE_MIN;
  const before = course.places.filter((p) => p.at < end);
  const after = course.places.filter((p) => p.at >= end);
  const beforeMin = when === 'after' ? 0 : Math.max(0, enterAt - course.here);
  const lastAfter = after[after.length - 1];
  const afterMin = lastAfter ? lastAfter.at + lastAfter.stay - end : 0;

  const placeRow = (p: LottePlace, i: number): Row => {
    const fields = p.shop ? shopToDetailFields(p.shop, lang) : null;
    const category = (fields?.category ?? '').replace(/^\d+-/, '');
    return {
      key: `p${i}-${p.shopId}`,
      kind: 'place',
      at: p.at,
      badge: p.floor || '·',
      name: fields?.name ?? p.name ?? '',
      detail: [category, minutes(p.stay, lang)].filter(Boolean).join(' · '),
      open: say(p.at >= end ? COPY.openAfterUntil : COPY.openUntil, lang, { t: toHm(p.close) }),
      walk: p.walk,
      place: p,
    };
  };
  const rows: Row[] = [
    {
      key: 'here',
      kind: 'here',
      at: course.here,
      badge: '★',
      name: say(COPY.here, lang),
      detail: [say(COPY.kiosk, lang), course.kioskFloor].filter(Boolean).join(' · '),
    },
    ...before.map(placeRow),
    {
      key: 'enter',
      kind: 'enter',
      at: enterAt,
      badge: course.cinemaFloor ?? say(COPY.enterShort, lang),
      name: say(COPY.enter, lang),
      detail: [course.hall && hall(course.hall, lang), say(COPY.arriveEarly, lang, { n: ENTER_BEFORE_MIN })]
        .filter(Boolean)
        .join(' · '),
      walk: course.enterWalk,
    },
    {
      key: 'movie',
      kind: 'movie',
      at: course.start,
      badge: '▶',
      name: course.movie,
      detail: `${toHm(course.start)} ~ ${toHm(end)} · ${minutes(course.runtime, lang)}`,
    },
    ...after.map((p, i) => placeRow(p, before.length + i)),
  ];

  const kind = when === 'both' ? COPY.kindBoth : when === 'before' ? COPY.kindBefore : COPY.kindAfter;
  const spanLine = [
    when !== 'after' ? say(COPY.spanBefore, lang, { t: span(beforeMin, lang) }) : null,
    when !== 'before' && afterMin > 0 ? say(COPY.spanAfter, lang, { t: span(afterMin, lang) }) : null,
    say(COPY.openOnly, lang),
  ]
    .filter(Boolean)
    .join(' · ');
  const emptyBefore =
    when !== 'after' && before.length === 0
      ? say(beforeMin < SHORTEST_BEFORE_MIN ? COPY.noTimeBefore : COPY.noneBefore, lang)
      : null;
  const emptyAfter = when !== 'before' && after.length === 0 ? say(COPY.noneAfter, lang) : null;

  return (
    <>
      <section className={styles.hero}>
        <span className={styles.heroTitle}>
          {course.movie} {toHm(course.start)}
        </span>
        <span className={styles.heroChips}>
          <span className={styles.heroChip}>{PARTY[lang][course.party]}</span>
          <span className={styles.heroChip}>{say(kind, lang)}</span>
        </span>
        <span className={styles.heroSub}>{spanLine}</span>
      </section>

      <section className={styles.timeline}>
        {rows.map((r, i) => (
          <div key={r.key}>
            <TimelineRow row={r} lang={lang} last={i === rows.length - 1} open={open === r.key} onToggle={onToggle} />
            {r.kind === 'here' && emptyBefore && <div className={styles.empty}>{emptyBefore}</div>}
          </div>
        ))}
        {emptyAfter && <div className={styles.empty}>{emptyAfter}</div>}
      </section>
    </>
  );
}

function TimelineRow({
  row,
  lang,
  last,
  open,
  onToggle,
}: {
  row: Row;
  lang: Lang;
  last: boolean;
  open: boolean;
  onToggle: (key: string) => void;
}): ReactElement {
  const place = row.kind === 'place';
  const fields = row.place?.shop ? shopToDetailFields(row.place.shop, lang) : null;
  const canOpen = place && fields != null;
  const head = (
    <>
      <span className={`${styles.time} ${place ? styles.timeRed : ''}`}>{toHm(row.at)}</span>
      <span className={`${styles.badge} ${place ? styles.badgeRose : ''}`}>{row.badge}</span>
      <span className={styles.body}>
        <span className={styles.name}>{row.name}</span>
        <span className={styles.detail}>{row.detail}</span>
        {row.open && <span className={styles.open}>{row.open}</span>}
        {row.walk != null && <span className={styles.walk}>{say(COPY.walk, lang, { n: row.walk })}</span>}
      </span>
      {canOpen && <span className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`} aria-hidden>›</span>}
    </>
  );
  return (
    <div className={styles.row}>
      {!last && <span className={styles.line} aria-hidden />}
      {canOpen ? (
        <button
          type="button"
          className={styles.rowHead}
          aria-expanded={open}
          aria-label={`${row.name} · ${say(open ? COPY.less : COPY.more, lang)}`}
          onClick={() => onToggle(row.key)}
        >
          {head}
        </button>
      ) : (
        <div className={styles.rowHead}>{head}</div>
      )}
      {canOpen && open && fields && (
        <div className={styles.more}>
          {fields.photos[0] && (
            <img
              className={styles.photo}
              src={fields.photos[0]}
              alt=""
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          )}
          {fields.description && <p className={styles.desc}>{fields.description}</p>}
          <dl className={styles.facts}>
            {fields.address && (
              <>
                <dt>{say(COPY.address, lang)}</dt>
                <dd>{fields.address}</dd>
              </>
            )}
            {fields.hours && (
              <>
                <dt>{say(COPY.hours, lang)}</dt>
                <dd>{fields.hours}</dd>
              </>
            )}
            {fields.phone && (
              <>
                <dt>{say(COPY.phone, lang)}</dt>
                <dd>
                  <a href={`tel:${fields.phone.replace(/[^\d+]/g, '')}`}>{fields.phone}</a>
                </dd>
              </>
            )}
          </dl>
        </div>
      )}
    </div>
  );
}
