/**
 * `/lotte` — the '롯데' 뭐하지 result the kiosk QR carries (kiosk-app
 * src/layouts/lotte/lotteCourseLink.ts builds it; keep the two in step).
 *
 *   /lotte?k=13&c=m&p=1&t=1730&f=7F.8F&i=0.1&d=420
 *         &w=x&m=<movie>&r=122&s=1915&h=6&ew=4                  (영화 courses only)
 *         &st=1                                                  (추천 · 커스텀 only)
 *         &x=6056.1735.40.3.B2.2000.120.0_5702.1820.25.2.2F.2130 [&n1=<name>] [&sk=4] [&l=en]
 *
 *   k   kiosk number (12 월드몰 · 13 청량리 · 14 홍대입구)       l  language (ko when absent)
 *   c   m 영화 · r 롯데 추천 · c 커스텀 (absent + m given → 영화: the QRs of kiosk builds before this format)
 *   p   방문 인원 0 혼자 · 1 2명 · 2 3~4명 · 3 5명 이상
 *   t   지금 여기 HHMM          f  kiosk floor . cinema floor (cinema may be empty)
 *   i   picked 즐길 거리, `.`-joined indexes into INTERESTS (copy.ts)
 *   sk  picked ones the server could not place, same form
 *   d   이동거리 in metres when the server planned it
 *   st  머무를 시간 0..3 (StayTime_1..4)
 *   w   b 상영 전 · a 상영 후 · x 둘 다     m movie title · r runtime min · s start HHMM
 *   h   hall: a number ("6" = 6관) or the feed's own text  · ew walk into the theater, min
 *   x   places, `_`-joined: shopId.arriveHHMM.stayMin.walkMin.floor.closeHHMM[.walkMetres[.interest]]
 *       interest: an INTERESTS index, `d` for a stop filled the default way, empty for none
 *   n<i> the place's name, only for a shop the API cannot return (id ≥ 900000)
 */
import { fetchShop, toShop, type Shop } from './api';
import { parseLang, type Lang } from './copy';

export type Kind = 'movie' | 'recommend' | 'custom';
export type When = 'before' | 'after' | 'both';

export interface Place {
  shopId: number;
  at: number;
  stay: number;
  walk: number;
  floor: string;
  close: number;
  meters: number | null;
  /** INTERESTS index, 'default', or null. */
  interest: number | 'default' | null;
  /** From the QR, for a shop the API does not know. */
  name?: string;
  shop?: Shop;
}

export interface Film {
  title: string;
  runtime: number;
  start: number;
  hall: string;
  when: When;
  enterWalk: number | null;
}

export interface Course {
  lang: Lang;
  kiosk: number;
  kind: Kind;
  party: number;
  here: number;
  kioskFloor: string;
  cinemaFloor: string | null;
  picks: number[];
  skipped: number[];
  meters: number | null;
  stay: number | null;
  film: Film | null;
  places: Place[];
}

/** Arrive this long before the start — the kiosk planner's ENTER_BEFORE_MIN. */
export const ENTER_BEFORE_MIN = 10;
export const LOCAL_ID_FROM = 900_000;

const hhmm = (raw: string | null | undefined): number | null => {
  if (!raw || !/^\d{3,4}$/.test(raw)) return null;
  const n = Number(raw);
  return Math.floor(n / 100) * 60 + (n % 100);
};
const int = (raw: string | null | undefined): number | null =>
  raw != null && /^\d+$/.test(raw) ? Number(raw) : null;
const indexes = (raw: string | null): number[] =>
  (raw ?? '')
    .split('.')
    .map((v) => int(v))
    .filter((v): v is number => v != null);

export const toHm = (min: number): string =>
  `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

export function parseCourse(search: string): Course | null {
  const q = new URLSearchParams(search);
  const kiosk = int(q.get('k'));
  if (kiosk == null) return null;
  const c = q.get('c');
  const title = (q.get('m') ?? '').trim();
  const kind: Kind = c === 'r' ? 'recommend' : c === 'c' ? 'custom' : c === 'm' || title ? 'movie' : 'custom';

  let film: Film | null = null;
  if (kind === 'movie') {
    const start = hhmm(q.get('s'));
    const runtime = int(q.get('r'));
    if (start == null || runtime == null || !title) return null;
    const w = q.get('w');
    film = {
      title,
      runtime,
      start,
      hall: (q.get('h') ?? '').trim(),
      when: w === 'b' ? 'before' : w === 'a' ? 'after' : 'both',
      enterWalk: int(q.get('ew')),
    };
  }

  const [kf = '', cf = ''] = (q.get('f') ?? '').split('.');
  const places: Place[] = [];
  (q.get('x') ?? '').split('_').forEach((raw, i) => {
    if (!raw) return;
    const [id, at, stay, walk, floor, close, meters, interest] = raw.split('.');
    const p = { shopId: int(id), at: hhmm(at), stay: int(stay), walk: int(walk), close: hhmm(close) };
    if (p.shopId == null || p.at == null || p.stay == null || p.walk == null || p.close == null) return;
    const name = q.get(`n${i}`)?.trim();
    places.push({
      shopId: p.shopId,
      at: p.at,
      stay: p.stay,
      walk: p.walk,
      close: p.close,
      floor: floor ?? '',
      meters: int(meters),
      interest: interest === 'd' ? 'default' : int(interest),
      ...(name ? { name } : {}),
    });
  });

  const here = hhmm(q.get('t')) ?? (film ? film.start - ENTER_BEFORE_MIN : (places[0]?.at ?? 0));
  const stay = int(q.get('st'));
  return {
    lang: parseLang(q.get('l')),
    kiosk,
    kind,
    party: Math.min(Math.max(int(q.get('p')) ?? 0, 0), 3),
    here,
    kioskFloor: kf,
    cinemaFloor: cf || null,
    picks: indexes(q.get('i')),
    skipped: indexes(q.get('sk')),
    meters: int(q.get('d')),
    stay: stay != null && stay <= 3 ? stay : null,
    film,
    places,
  };
}

/** The course from the page's query, its shops filled in (a shop that fails keeps its QR fields). */
export async function loadCourse(search: string): Promise<Course | null> {
  const course = parseCourse(search);
  if (!course) return null;
  const places = await Promise.all(
    course.places.map(async (p) => {
      if (p.shopId >= LOCAL_ID_FROM) return p;
      try {
        return { ...p, shop: toShop(await fetchShop(p.shopId), course.lang) };
      } catch (e) {
        console.warn(e);
        return p;
      }
    }),
  );
  return { ...course, places };
}

/** `?demo=1` — the layout without a kiosk. */
export function demoCourse(kind: Kind = 'movie'): Course {
  return {
    lang: 'ko',
    kiosk: 13,
    kind,
    party: 1,
    here: 17 * 60 + 30,
    kioskFloor: '7F',
    cinemaFloor: kind === 'movie' ? '8F' : null,
    picks: kind === 'recommend' ? [] : [0, 1],
    skipped: [],
    meters: 260,
    stay: kind === 'movie' ? null : 1,
    film:
      kind === 'movie'
        ? { title: '예시 영화', runtime: 122, start: 19 * 60 + 15, hall: '6', when: 'both', enterWalk: 3 }
        : null,
    places: [
      { shopId: 900_001, at: 17 * 60 + 35, stay: 40, walk: 5, floor: 'B1F', close: 22 * 60, meters: 120, interest: 1, name: '예시 카페' },
      { shopId: 900_002, at: 18 * 60 + 20, stay: 30, walk: 3, floor: '2F', close: 21 * 60 + 30, meters: 60, interest: 'default', name: '예시 패션 매장' },
      { shopId: 900_003, at: 21 * 60 + 25, stay: 50, walk: 6, floor: '6F', close: 22 * 60, meters: 80, interest: 0, name: '예시 식당' },
    ],
  };
}
