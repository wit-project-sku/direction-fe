/**
 * `/lotte` — phone view of the kiosk's '롯데' 뭐하지 결과 (kiosk-app LotteCourseResult, Figma
 * 10273:180313), reached by the QR beside its title. Same pieces in the same order: ★ heading,
 * tags, the 4-cell summary (총 소요시간 · 이동거리 · 방문 인원 · 일정), the picked 즐길 거리, then the
 * sheet — 출발 지점 and the numbered cards (the film as the ▶ card on a 영화 course), with the walk
 * between them. A store card opens its 상세 (`/lotte/shop`) with the way there.
 */
import { useEffect, useState, type ReactElement } from 'react';
import {
  COPY,
  PARTY,
  STAY,
  MOVIE_INTEREST,
  floorChip,
  hall,
  interestLabel,
  minutes,
  say,
  siteName,
  span,
  type Lang,
} from './copy';
import { ENTER_BEFORE_MIN, LOCAL_ID_FROM, demoCourse, loadCourse, toHm, type Course, type Kind, type Place } from './course';
import { Frame, Status } from './Frame';
import { openShop } from './router';
import s from './CoursePage.module.css';

/** The loaded course by query, so 뒤로 from a shop draws it at once (and the scroll comes back). */
const loaded = new Map<string, Course | null>();

export function CoursePage({ search }: { search: string }): ReactElement {
  const demo = new URLSearchParams(search).get('demo');
  const [course, setCourse] = useState<Course | null | undefined>(() =>
    demo ? demoCourse((['movie', 'recommend', 'custom'] as Kind[]).find((k) => k[0] === demo[0]) ?? 'movie') : loaded.get(search),
  );

  useEffect(() => {
    if (demo || loaded.has(search)) return undefined;
    let cancelled = false;
    void loadCourse(search)
      .catch((e: unknown) => {
        console.error(e);
        return null;
      })
      .then((c) => {
        loaded.set(search, c);
        if (!cancelled) setCourse(c);
      });
    return () => {
      cancelled = true;
    };
  }, [search, demo]);

  const lang: Lang = course?.lang ?? 'ko';
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = say(COPY.title, lang);
  }, [lang]);

  return (
    <Frame lang={lang} kiosk={course?.kiosk ?? null} title={say(COPY.title, lang)}>
      {course === undefined ? (
        <Status>{say(COPY.loading, lang)}</Status>
      ) : course === null ? (
        <Status>{say(COPY.broken, lang)}</Status>
      ) : (
        <Result course={course} />
      )}
    </Frame>
  );
}

type Card =
  | { kind: 'place'; place: Place; n: number }
  | { kind: 'movie' };

function Result({ course }: { course: Course }): ReactElement {
  const { lang, film } = course;
  const end = film ? film.start + film.runtime : course.here;
  const enterAt = film ? film.start - ENTER_BEFORE_MIN : null;

  // The cards in time order; the film sits between the places before and after it.
  const cards: Card[] = [];
  let n = 0;
  const before = film ? course.places.filter((p) => p.at < end) : course.places;
  const after = film ? course.places.filter((p) => p.at >= end) : [];
  for (const place of before) cards.push({ kind: 'place', place, n: ++n });
  if (film) cards.push({ kind: 'movie' });
  for (const place of after) cards.push({ kind: 'place', place, n: ++n });

  const lastEnd = Math.max(end, ...course.places.map((p) => p.at + p.stay));
  const total = Math.max(0, lastEnd - course.here);
  const walked = course.places.reduce((t, p) => t + p.walk, 0) + (film?.enterWalk ?? 0);

  const kindRow = film ? (film.when === 'before' ? COPY.kindBefore : film.when === 'after' ? COPY.kindAfter : COPY.kindBoth) : null;
  const heading =
    course.kind === 'recommend'
      ? say(COPY.headRecommend, lang)
      : kindRow
        ? `${say(COPY.headCustom, lang)} · ${say(kindRow, lang)}`
        : say(COPY.headCustom, lang);
  const tags =
    course.kind === 'recommend'
      ? [say(COPY.tagPopular, lang), say(COPY.tagOpen, lang)]
      : [...(film ? [MOVIE_INTEREST] : []), ...course.picks].map((i) => `#${interestLabel(i, lang)}`);
  const schedule = kindRow ? say(kindRow, lang) : course.stay != null ? STAY[lang][course.stay]! : '–';
  const distance =
    course.meters != null
      ? say(COPY.about, lang, { v: `${(course.meters / 1000).toFixed(1)}km` })
      : say(COPY.walkValue, lang, { v: minutes(walked, lang) });

  const summary: Array<[string, string]> = [
    [say(COPY.total, lang), say(COPY.about, lang, { v: span(total, lang) })],
    [say(COPY.distance, lang), distance],
    [say(COPY.party, lang), PARTY[lang][course.party]!],
    [say(COPY.schedule, lang), schedule],
  ];

  return (
    <>
      <section className={s.hero}>
        <p className={s.heading}>
          <span className={s.star}>★</span> {heading}
        </p>
        {tags.length > 0 && <p className={s.tags}>{tags.join(' ')}</p>}
        <dl className={s.summary}>
          {summary.map(([label, value]) => (
            <div key={label} className={s.cell}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {course.kind !== 'recommend' && course.picks.length > 0 && (
          <div className={s.chips}>
            {course.picks.map((i) => (
              <span key={i} className={s.chip}>
                {interestLabel(i, lang)}
              </span>
            ))}
          </div>
        )}
      </section>

      <section className={s.sheet}>
        <div className={s.origin}>
          {say(COPY.start, lang)} &gt; {siteName(course.kiosk, lang)} {say(COPY.kiosk, lang)}
          {course.kioskFloor ? ` (${floorChip(course.kioskFloor, lang)})` : ''}
          <span className={s.originTime}>{toHm(course.here)}</span>
        </div>

        {cards.length === 0 ? (
          <p className={s.empty}>{say(COPY.notAvailable, lang)}</p>
        ) : (
          <>
            <p className={s.hint}>{say(COPY.tapHint, lang)}</p>
            <ol className={s.timeline}>
              {cards.map((c, i) => {
                const next = cards[i + 1];
                const walk = next ? (next.kind === 'place' ? next.place.walk : film?.enterWalk ?? null) : null;
                const meters = next?.kind === 'place' ? next.place.meters : null;
                return (
                  <li key={c.kind === 'place' ? `p${c.n}` : 'movie'} className={s.row}>
                    {c.kind === 'place' ? (
                      <PlaceCard course={course} place={c.place} n={c.n} />
                    ) : (
                      <MovieCard course={course} enterAt={enterAt!} end={end} />
                    )}
                    {walk != null && walk > 0 && (
                      <span className={s.travel}>
                        <WalkIcon />
                        {minutes(walk, lang)}
                        {meters != null && meters > 0 && <span className={s.travelKm}>{legKm(meters)}</span>}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </>
        )}

        {course.skipped.length > 0 && (
          <p className={s.skipped}>
            {say(COPY.skipped, lang, { list: course.skipped.map((i) => interestLabel(i, lang)).join(', ') })}
          </p>
        )}
      </section>
    </>
  );
}

/** '0.05km' — the legs inside one building are tens of metres. */
const legKm = (m: number): string => `${Number((m / 1000).toFixed(m < 100 ? 2 : 1))}km`;

function PlaceCard({ course, place, n }: { course: Course; place: Place; n: number }): ReactElement {
  const { lang } = course;
  const shop = place.shop;
  const name = shop?.name ?? place.name ?? '';
  const category =
    typeof place.interest === 'number' ? interestLabel(place.interest, lang) : (shop?.category ?? '');
  const photo = shop?.photos[0];
  const canOpen = place.shopId < LOCAL_ID_FROM;
  const open = (): void => {
    const q = new URLSearchParams({ id: String(place.shopId), k: String(course.kiosk) });
    if (lang !== 'ko') q.set('l', lang);
    openShop(`?${q.toString()}`);
  };
  const body = (
    <>
      <span className={s.marker}>{n}</span>
      <span className={s.photo}>
        {photo ? (
          <img
            src={photo}
            alt=""
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <span className={s.photoMark}>LOTTE</span>
        )}
      </span>
      <span className={s.body}>
        <span className={s.titleRow}>
          <span className={s.name}>{name}</span>
          {category && <span className={s.category}>{category}</span>}
        </span>
        {shop?.description && <span className={s.desc}>{shop.description}</span>}
        <span className={s.meta}>
          <span className={s.metaPart}>
            <PinIcon />
            {place.floor ? floorChip(place.floor, lang) : '–'}
          </span>
          <span className={s.metaPart}>{say(COPY.openUntil, lang, { t: toHm(place.close) })}</span>
        </span>
        <span className={s.meta}>
          <span className={s.metaPart}>
            <ClockIcon />
            <b className={s.time}>
              {toHm(place.at)} ~ {toHm(place.at + place.stay)}
            </b>
          </span>
          <span className={s.metaPart}>
            {say(COPY.stay, lang)} {minutes(place.stay, lang)}
          </span>
        </span>
      </span>
      {canOpen && <span className={s.chevron} aria-hidden>›</span>}
    </>
  );
  return canOpen ? (
    <button type="button" className={s.card} onClick={open}>
      {body}
    </button>
  ) : (
    <div className={s.card}>{body}</div>
  );
}

function MovieCard({ course, enterAt, end }: { course: Course; enterAt: number; end: number }): ReactElement {
  const { lang } = course;
  const film = course.film!;
  const hallName = film.hall ? hall(film.hall, lang) : '';
  const where = [course.cinemaFloor && floorChip(course.cinemaFloor, lang), `LOTTE CINEMA ${hallName}`.trim()]
    .filter(Boolean)
    .join(' · ');
  return (
    <div className={`${s.card} ${s.cardMovie}`}>
      <span className={`${s.marker} ${s.markerMovie}`}>▶</span>
      <span className={`${s.photo} ${s.poster}`}>{film.title}</span>
      <span className={s.body}>
        <span className={s.titleRow}>
          <span className={s.name}>{film.title}</span>
          <span className={s.category}>{say(COPY.movie, lang)}</span>
        </span>
        <span className={s.desc}>
          {say(COPY.movieDesc, lang, { n: film.start - enterAt, hall: hallName || say(COPY.movie, lang) })}
        </span>
        <span className={s.meta}>
          <span className={s.metaPart}>
            <PinIcon />
            {where}
          </span>
        </span>
        <span className={s.meta}>
          <span className={s.metaPart}>
            <ClockIcon />
            <b className={s.time}>
              {toHm(film.start)} ~ {toHm(end)}
            </b>
          </span>
          <span className={s.metaPart}>
            {say(COPY.runtime, lang)} {minutes(film.runtime, lang)}
          </span>
        </span>
      </span>
    </div>
  );
}

const PinIcon = (): ReactElement => (
  <svg className={s.icon} viewBox="0 0 24 24" aria-hidden>
    <path d="M12 21s-6.5-6.1-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.9-6.5 11-6.5 11z" fill="none" stroke="currentColor" strokeWidth="2" />
    <circle cx="12" cy="10" r="2.3" fill="currentColor" />
  </svg>
);
const ClockIcon = (): ReactElement => (
  <svg className={s.icon} viewBox="0 0 24 24" aria-hidden>
    <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const WalkIcon = (): ReactElement => (
  <svg className={s.icon} viewBox="0 0 24 24" aria-hidden>
    <circle cx="13" cy="4.5" r="2" fill="currentColor" />
    <path d="M10 21l2-6 2.5 2.5V21M8 12l2-4.5 3 1 2 3.5 3 1M10 7.5L7 9v3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
