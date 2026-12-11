/**
 * `/lotte` — the 롯데 '뭐하지' 영화 전후 코스, carried by the kiosk QR (kiosk-app
 * `src/layouts/lotte/lotteCourseLink.ts` builds it; keep the two in step).
 *
 *   /lotte?k=12&w=x&p=1&m=<movie>&r=122&s=1915&h=6&t=1730&f=1F.5F&ew=4
 *         &x=5665.1735.40.3.B1.2200_5702.1820.25.2.2F.2130
 *         [&l=en] [&n1=<name>]
 *
 *   k   kiosk 12 월드몰 · 13 청량리 · 14 건대스타시티 · 15 홍대입구 (W012 → 12)
 *   l   language (ko when absent)
 *   w   b 상영 전 · a 상영 후 · x 둘 다
 *   p   party 0 혼자 · 1 2명 · 2 3~4명 · 3 5명 이상
 *   m   movie title (the cinema feed's own, as on the kiosk)
 *   r   runtime, minutes          s  session start HHMM
 *   h   hall: a number ("6" = 6관) or the feed's own text
 *   t   "지금 여기" time HHMM        f  kiosk floor . cinema floor (cinema may be empty)
 *   ew  walk into the theater, minutes
 *   x   places, `_`-joined: shopId.arriveHHMM.stayMin.walkMin.floor.closeHHMM
 *   n<i> the place's name, only for a shop the API cannot return (the kiosk's
 *        collected list, id ≥ 900000) — i is the place's index in x
 *
 * Everything the kiosk planned travels as numbers; names, categories and photos
 * come from GET /api/shops/{id} in the phone's language.
 */
import { fetchShopById, parseLang, type ApiShop } from '../shopApi';
import type { Lang } from '../types';

export type When = 'before' | 'after' | 'both';

export interface LottePlace {
  shopId: number;
  at: number;
  stay: number;
  walk: number;
  floor: string;
  close: number;
  /** From the QR, for a shop the API does not know. */
  name?: string;
  shop?: ApiShop;
}

export interface LotteCourse {
  lang: Lang;
  kiosk: number;
  when: When;
  party: number;
  movie: string;
  runtime: number;
  start: number;
  hall: string;
  here: number;
  kioskFloor: string;
  cinemaFloor: string | null;
  enterWalk: number | null;
  places: LottePlace[];
}

/** Arrive this long before the start — the kiosk planner's ENTER_BEFORE_MIN. */
export const ENTER_BEFORE_MIN = 10;
/** Shops from the kiosk's collected list carry ids from here up; the API has none of them. */
const LOCAL_ID_FROM = 900_000;

const hhmm = (raw: string | null | undefined): number | null => {
  if (!raw || !/^\d{3,4}$/.test(raw)) return null;
  const n = Number(raw);
  return Math.floor(n / 100) * 60 + (n % 100);
};
const int = (raw: string | null | undefined): number | null =>
  raw != null && /^\d+$/.test(raw) ? Number(raw) : null;

export const toHm = (min: number): string =>
  `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

export function parseLotteCourse(search: string): LotteCourse | null {
  const q = new URLSearchParams(search);
  const kiosk = int(q.get('k'));
  const start = hhmm(q.get('s'));
  const runtime = int(q.get('r'));
  const movie = (q.get('m') ?? '').trim();
  if (kiosk == null || start == null || runtime == null || !movie) return null;
  const w = q.get('w');
  const [kf = '', cf = ''] = (q.get('f') ?? '').split('.');
  const places: LottePlace[] = [];
  (q.get('x') ?? '').split('_').forEach((raw, i) => {
    const [id, at, stay, walk, floor, close] = raw.split('.');
    const p = {
      shopId: int(id),
      at: hhmm(at),
      stay: int(stay),
      walk: int(walk),
      close: hhmm(close),
    };
    if (p.shopId == null || p.at == null || p.stay == null || p.walk == null || p.close == null) return;
    const name = q.get(`n${i}`)?.trim();
    places.push({
      shopId: p.shopId,
      at: p.at,
      stay: p.stay,
      walk: p.walk,
      close: p.close,
      floor: floor ?? '',
      ...(name ? { name } : {}),
    });
  });
  return {
    lang: parseLang(q.get('l')),
    kiosk,
    when: w === 'b' ? 'before' : w === 'a' ? 'after' : 'both',
    party: Math.min(Math.max(int(q.get('p')) ?? 0, 0), 3),
    movie,
    runtime,
    start,
    hall: (q.get('h') ?? '').trim(),
    here: hhmm(q.get('t')) ?? start - ENTER_BEFORE_MIN,
    kioskFloor: kf,
    cinemaFloor: cf || null,
    enterWalk: int(q.get('ew')),
    places,
  };
}

/** The course from the page's query, its shops filled in (a shop that fails keeps its QR fields). */
export async function loadLotteCourse(search: string): Promise<LotteCourse | null> {
  const course = parseLotteCourse(search);
  if (!course) return null;
  const places = await Promise.all(
    course.places.map(async (p) => {
      if (p.shopId >= LOCAL_ID_FROM) return p;
      try {
        return { ...p, shop: await fetchShopById(p.shopId) };
      } catch (e) {
        console.warn(e);
        return p;
      }
    }),
  );
  return { ...course, places };
}

/** A sample for `?demo=1` — the layout without a kiosk. */
export function demoLotteCourse(): LotteCourse {
  return {
    lang: 'ko',
    kiosk: 12,
    when: 'both',
    party: 1,
    movie: '예시 영화',
    runtime: 122,
    start: 19 * 60 + 15,
    hall: '6',
    here: 17 * 60 + 30,
    kioskFloor: '1F',
    cinemaFloor: '5F',
    enterWalk: 3,
    places: [
      { shopId: 900_001, at: 17 * 60 + 35, stay: 40, walk: 5, floor: 'B1', close: 22 * 60, name: '예시 카페' },
      { shopId: 900_002, at: 18 * 60 + 18, stay: 25, walk: 3, floor: '2F', close: 21 * 60 + 30, name: '예시 패션 매장' },
      { shopId: 900_003, at: 21 * 60 + 23, stay: 50, walk: 6, floor: '6F', close: 22 * 60, name: '예시 식당' },
    ],
  };
}
