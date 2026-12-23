/**
 * The two server reads, both same-origin `/api/lotte/...` (vite.config.ts / vercel.json proxy them to the
 * stage server, where the 롯데 data lives — prod 404s 롯데 shops; the 제주 pages keep `/api/shops` on prod):
 *  - GET /api/lotte/shops/{id}  (→ /api/shops/{id}) a shop in eight languages
 *  - GET /api/lotte/floor-guide?kioskId= the 층별안내 plans of the kiosk's buildings, its 현위치
 *
 * The plans' cell outlines are read from the plan SVGs themselves (the object storage allows any
 * origin), as the kiosk does (LotteService.cellShapesOf).
 */
import type { Lang } from './copy';

type Suffix = 'Kr' | 'En' | 'Jp' | 'Ch' | 'Vn' | 'Id' | 'Th' | 'Ru';
const SUFFIX: Record<Lang, Suffix> = { ko: 'Kr', en: 'En', ja: 'Jp', zh: 'Ch', vi: 'Vn', th: 'Th', ru: 'Ru', id: 'Id' };

export interface ApiShop {
  id: number;
  /** shops/v2 `no` — the floor-guide labels' `shopNo` ('롯데 뭐먹지=2-델리=04'). */
  no?: string | null;
  kioskId?: number;
  tel?: string | null;
  openTime?: string | null;
  homepage?: string | null;
  naverLink?: string | null;
  images?: Array<{ imageUrl?: string; sortOrder?: number }> | null;
  [key: string]: unknown;
}

export interface Shop {
  id: number;
  no: string | null;
  name: string;
  category: string;
  photos: string[];
  address: string;
  hours: string;
  phone: string;
  description: string;
  tags: string;
  homepage: string | null;
  naver: string | null;
}

const text = (shop: ApiShop, base: string, lang: Lang): string => {
  const own = shop[`${base}${SUFFIX[lang]}`];
  if (typeof own === 'string' && own.trim()) return own.trim();
  const ko = shop[`${base}Kr`];
  return typeof ko === 'string' ? ko.trim() : '';
};
const url = (v: unknown): string | null => (typeof v === 'string' && /^https?:\/\//i.test(v.trim()) ? v.trim() : null);

export function toShop(raw: ApiShop, lang: Lang): Shop {
  return {
    id: raw.id,
    no: typeof raw.no === 'string' ? raw.no : null,
    name: text(raw, 'shopName', lang) || `#${raw.id}`,
    category: text(raw, 'secondCategory', lang).replace(/^\d+-/, ''),
    photos: [...(raw.images ?? [])]
      .filter((i) => i?.imageUrl)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((i) => i.imageUrl!),
    address: text(raw, 'address', lang),
    hours: (raw.openTime ?? '').replace(/^Open>\s*/i, '').trim(),
    phone: (raw.tel ?? '').trim(),
    description: text(raw, 'description', lang),
    tags: text(raw, 'hashTag', lang),
    homepage: url(raw.homepage),
    naver: url(raw.naverLink),
  };
}

interface Envelope<T> {
  success?: boolean;
  data?: T;
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(path, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  const body = (await res.json()) as Envelope<T>;
  if (body?.data == null) throw new Error(`${path}: no data`);
  return body.data;
}

const shopCache = new Map<number, Promise<ApiShop>>();
export function fetchShop(id: number): Promise<ApiShop> {
  let p = shopCache.get(id);
  if (!p) {
    p = getJson<ApiShop>(`/api/lotte/shops/${id}`);
    p.catch(() => shopCache.delete(id));
    shopCache.set(id, p);
  }
  return p;
}

// ── 층별안내 ────────────────────────────────────────────────────────────────

export type PlanText = Partial<Record<'kr' | 'en' | 'jp' | 'ch' | 'vn' | 'id' | 'th' | 'ru', string>>;

export interface FloorLabel {
  id: string;
  x: number;
  y: number;
  box: [number, number, number, number] | null;
  name: PlanText;
  shopNo: string | null;
}

export interface FloorMap {
  floor: string;
  /** The plan with no lettering (SVG) — its `<path id>`s are the cells. */
  mapUrl: string;
  /** The lettered plans for phones, by language (kr · en), twice the plan's size. */
  appMapUrl: PlanText | null;
  width: number;
  height: number;
  labels: FloorLabel[];
}

export interface FloorGuide {
  building: string;
  /** Bottom floor first. */
  floors: FloorMap[];
  here: { floor: string; x: number | null; y: number | null } | null;
}

const guideCache = new Map<number, Promise<FloorGuide[]>>();
export function fetchFloorGuides(kiosk: number): Promise<FloorGuide[]> {
  let p = guideCache.get(kiosk);
  if (!p) {
    p = getJson<FloorGuide[]>(`/api/lotte/floor-guide?kioskId=${kiosk}`).then((list) =>
      Array.isArray(list) ? list.filter((g) => g && Array.isArray(g.floors)) : [],
    );
    p.catch(() => guideCache.delete(kiosk));
    guideCache.set(kiosk, p);
  }
  return p;
}

/** The shop's cell on its building's plans, matched by shops/v2 `no` = label `shopNo`. */
export function findCell(
  guides: readonly FloorGuide[],
  no: string | null,
): { guide: FloorGuide; map: FloorMap; label: FloorLabel } | null {
  if (!no) return null;
  for (const guide of guides) {
    for (const map of guide.floors) {
      const label = map.labels?.find((l) => l.shopNo === no);
      if (label) return { guide, map, label };
    }
  }
  return null;
}

const shapeCache = new Map<string, Promise<Record<string, string>>>();
/** Every `<path id="1F-001" d="…">` of a plan SVG, by id; none when it cannot be read. */
export function fetchCellShapes(svgUrl: string): Promise<Record<string, string>> {
  let p = shapeCache.get(svgUrl);
  if (!p) {
    p = fetch(svgUrl)
      .then((r) => (r.ok ? r.text() : ''))
      .then((svg) => {
        const out: Record<string, string> = {};
        for (const m of svg.matchAll(/<path\b([^>]*)>/g)) {
          const attrs = m[1] ?? '';
          const id = /\sid="([^"]+)"/.exec(attrs)?.[1];
          const d = /\sd="([^"]+)"/.exec(attrs)?.[1];
          if (id && d) out[id] = d;
        }
        return out;
      })
      .catch(() => ({}));
    shapeCache.set(svgUrl, p);
  }
  return p;
}

const PLAN_KEY: Record<Lang, keyof PlanText> = { ko: 'kr', en: 'en', ja: 'jp', zh: 'ch', vi: 'vn', th: 'th', ru: 'ru', id: 'id' };
/** The plan picture in the visitor's language: their lettered plan, else English, Korean, then the bare SVG. */
export function planImage(map: FloorMap, lang: Lang): string {
  const a = map.appMapUrl ?? {};
  return a[PLAN_KEY[lang]] ?? (lang === 'ko' ? a.kr : a.en) ?? a.en ?? a.kr ?? map.mapUrl;
}
export const planName = (t: PlanText, lang: Lang): string => t[PLAN_KEY[lang]] ?? t.en ?? t.kr ?? '';
