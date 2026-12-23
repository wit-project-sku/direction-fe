/**
 * 롯데 건물 안 길안내 — the way from the kiosk's floor to the shop's cell, read off the QR.
 *
 * The kiosk's 매장 상세 (kiosk-app `LotteIndoorDirections`) puts the way itself in the link, since
 * `/api/shops/{id}` has no route (kiosk-app `detailCardSave.ts` → `setIndoor`):
 *
 *   /?shopdirection&id=6199&lang=ko&k=13&ib=DEPT_CHEONGNYANGNI&if=7F&it=3F&iv=ELEVATOR
 *     &fv=0.2176,0.0414&tv=0.9355,0.797&ic=3F-016
 *
 *   k   kiosk number (W013 → 13): the floor-guide's `kioskId` and the 출발지 name
 *   ib  building (the floor-guide's `building`)
 *   if / it  from / to floor, as the floor-guide writes them
 *   iv  WALK | ESCALATOR | ELEVATOR
 *   fv / tv  where to board / get off, `x,y` as a share of the plan (left out when unknown)
 *   ic  the shop's cell on the arrival plan (a floor-guide label id; left out when unknown)
 *
 * No `ib` / `if` / `it` / `iv` → an ordinary QR (제주 · 인사동): nothing here applies.
 * The plans and the kiosk's own spot come from `GET /api/lotte/floor-guide?kioskId={k}`.
 */
import type { Lang } from '../types';

export type IndoorVia = 'WALK' | 'ESCALATOR' | 'ELEVATOR';

export interface PlanPoint {
  x: number;
  y: number;
}

export interface IndoorRoute {
  kiosk: number | null;
  building: string;
  fromFloor: string;
  toFloor: string;
  via: IndoorVia;
  fromVia: PlanPoint | null;
  toVia: PlanPoint | null;
  cellId: string | null;
}

export interface FloorLabel {
  id: string;
  x: number;
  y: number;
  /** [left, top, right, bottom] as a share of the plan. */
  box: [number, number, number, number] | null;
  /** The cell's outline as an SVG path in the plan's own units, when the server has one. */
  shape: string | null;
}

export interface FloorMap {
  floor: string;
  mapUrl: string;
  width: number;
  height: number;
  labels: FloorLabel[];
}

export interface FloorGuide {
  building: string;
  /** Bottom floor first — floors are counted in this order. */
  floors: FloorMap[];
  here: { floor: string; x: number | null; y: number | null } | null;
}

const VIAS: readonly IndoorVia[] = ['WALK', 'ESCALATOR', 'ELEVATOR'];

function parsePoint(raw: string | null): PlanPoint | null {
  if (!raw) return null;
  const [x, y, ...rest] = raw.split(',').map((s) => Number(s.trim()));
  if (rest.length > 0 || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x: x!, y: y! };
}

/** The way out of the QR's query; null when the link carries none (or a broken one). */
export function parseIndoorRoute(q: URLSearchParams): IndoorRoute | null {
  const building = q.get('ib')?.trim() ?? '';
  const fromFloor = q.get('if')?.trim() ?? '';
  const toFloor = q.get('it')?.trim() ?? '';
  const via = (q.get('iv')?.trim().toUpperCase() ?? '') as IndoorVia;
  if (!building || !fromFloor || !toFloor || !VIAS.includes(via)) return null;

  const k = Number(q.get('k'));
  return {
    kiosk: q.get('k') && Number.isInteger(k) && k > 0 ? k : null,
    building,
    fromFloor,
    toFloor,
    via,
    fromVia: parsePoint(q.get('fv')),
    toVia: parsePoint(q.get('tv')),
    cellId: q.get('ic')?.trim() || null,
  };
}

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

function toLabel(raw: unknown): FloorLabel | null {
  const l = raw as Record<string, unknown> | null;
  if (!l || typeof l.id !== 'string') return null;
  const x = num(l.x);
  const y = num(l.y);
  if (x == null || y == null) return null;
  const b = Array.isArray(l.box) && l.box.length === 4 && l.box.every((n) => num(n) != null);
  return {
    id: l.id,
    x,
    y,
    box: b ? (l.box as [number, number, number, number]) : null,
    shape: typeof l.shape === 'string' && l.shape.trim() ? l.shape : null,
  };
}

function toFloor(raw: unknown): FloorMap | null {
  const f = raw as Record<string, unknown> | null;
  if (!f || typeof f.floor !== 'string') return null;
  const width = num(f.width);
  const height = num(f.height);
  if (typeof f.mapUrl !== 'string' || !f.mapUrl || !width || !height) return null;
  return {
    floor: f.floor,
    mapUrl: f.mapUrl,
    width,
    height,
    labels: (Array.isArray(f.labels) ? f.labels : []).map(toLabel).filter((l) => l != null),
  };
}

function toGuide(raw: unknown): FloorGuide | null {
  const g = raw as Record<string, unknown> | null;
  if (!g || typeof g.building !== 'string') return null;
  const here = g.here as Record<string, unknown> | null | undefined;
  return {
    building: g.building,
    floors: (Array.isArray(g.floors) ? g.floors : []).map(toFloor).filter((f) => f != null),
    here: here && typeof here.floor === 'string' ? { floor: here.floor, x: num(here.x), y: num(here.y) } : null,
  };
}

/**
 * This building's plans from the kiosk's floor-guide. null when the kiosk is unknown, the call
 * fails or the building is not in it — the steps still draw, only the plans are left out.
 */
export async function fetchFloorGuide(kiosk: number | null, building: string): Promise<FloorGuide | null> {
  if (kiosk == null) return null;
  try {
    const res = await fetch(`/api/lotte/floor-guide?kioskId=${kiosk}`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: unknown } | unknown[];
    const list = Array.isArray(body) ? body : Array.isArray(body?.data) ? body.data : [];
    return list.map(toGuide).find((g) => g?.building === building) ?? null;
  } catch (e) {
    console.warn('floor-guide failed', e);
    return null;
  }
}

/** Floor order from the plans when this building has them, else read off the name (B2F < B1F < 1F). */
export function floorIndex(floor: string, guide: FloorGuide | null): number {
  const i = guide?.floors.findIndex((f) => f.floor === floor) ?? -1;
  if (i >= 0) return i;
  const m = /^(B)?(\d+)/i.exec(floor);
  if (!m) return NaN;
  return m[1] ? -Number(m[2]) : Number(m[2]) - 1;
}

/** The floor as the kiosk writes it: 'B1F' → 'B1'; 롯데월드's MAGIC → 매직. */
export function floorChip(floor: string, lang: Lang): string {
  if (floor === 'MAGIC') return lang === 'ko' ? '매직' : 'MAGIC';
  return /^B\d+F$/.test(floor) ? floor.slice(0, -1) : floor;
}

type Text = Record<Lang, string>;

/** The 출발지 by kiosk number — kiosk-app `kioskName.ts` (W012 → 12). Brand names stay in Latin. */
const PLACES: Record<number, Text> = {
  12: {
    ko: '롯데월드몰', en: 'LOTTE WORLD MALL', ja: 'ロッテワールドモール', zh: '乐天世界购物中心',
    vi: 'LOTTE WORLD MALL', th: 'ล็อตเต้เวิลด์มอลล์', ru: 'LOTTE WORLD MALL', id: 'LOTTE WORLD MALL',
  },
  13: {
    ko: '롯데백화점 청량리점', en: 'LOTTE Dept. Store Cheongnyangni', ja: 'ロッテ百貨店 清凉里店',
    zh: '乐天百货 清凉里店', vi: 'LOTTE Dept. Store Cheongnyangni', th: 'ล็อตเต้ดีพาร์ตเมนต์สโตร์ ชองนยังนี',
    ru: 'LOTTE Dept. Store Cheongnyangni', id: 'LOTTE Dept. Store Cheongnyangni',
  },
  14: {
    ko: '롯데시네마 홍대입구', en: 'LOTTE CINEMA Hongdae', ja: 'ロッテシネマ 弘大入口', zh: '乐天影城 弘大入口',
    vi: 'LOTTE CINEMA Hongdae', th: 'ล็อตเต้ซีนีมา ฮงแด', ru: 'LOTTE CINEMA Hongdae', id: 'LOTTE CINEMA Hongdae',
  },
};

/** The kiosk's place in `lang`; 'LOTTE' for a kiosk this page does not know yet. */
export const placeName = (kiosk: number | null, lang: Lang): string =>
  (kiosk != null ? PLACES[kiosk]?.[lang] : undefined) ?? 'LOTTE';

/** The kiosk's Route_* rows, word for word (kiosk-app `LotteIndoorDirections.tsx`). */
export const T = {
  fromPlace: {
    ko: '{place}에서 {move}', en: '{move} from {place}', ja: '{place}から{move}', zh: '从{place}{move}',
    vi: '{move} từ {place}', th: '{move}จาก{place}', ru: '{move} от {place}', id: '{move} dari {place}',
  },
  sameFloor: {
    ko: '{place}와 같은 층', en: 'Same floor as {place}', ja: '{place}と同じ階', zh: '与{place}同一层',
    vi: 'Cùng tầng với {place}', th: 'ชั้นเดียวกับ{place}', ru: 'Тот же этаж, что {place}',
    id: 'Lantai yang sama dengan {place}',
  },
  floorsDown: {
    ko: '{n}개 층 아래', en: '{n} floor(s) down', ja: '{n}階下', zh: '向下{n}层',
    vi: 'Xuống {n} tầng', th: 'ลง {n} ชั้น', ru: 'на {n} эт. ниже', id: '{n} lantai ke bawah',
  },
  floorsUp: {
    ko: '{n}개 층 위', en: '{n} floor(s) up', ja: '{n}階上', zh: '向上{n}层',
    vi: 'Lên {n} tầng', th: 'ขึ้น {n} ชั้น', ru: 'на {n} эт. выше', id: '{n} lantai ke atas',
  },
  goDown: {
    ko: '{n}개 층 아래로', en: 'Go down {n} floor(s)', ja: '{n}階下へ', zh: '下行{n}层',
    vi: 'Đi xuống {n} tầng', th: 'ลงไป {n} ชั้น', ru: 'Спуститесь на {n} эт.', id: 'Turun {n} lantai',
  },
  goUp: {
    ko: '{n}개 층 위로', en: 'Go up {n} floor(s)', ja: '{n}階上へ', zh: '上行{n}层',
    vi: 'Đi lên {n} tầng', th: 'ขึ้นไป {n} ชั้น', ru: 'Поднимитесь на {n} эт.', id: 'Naik {n} lantai',
  },
  sameFloorAt: {
    ko: '같은 층 {floor}', en: 'Same floor {floor}', ja: '同じ階 {floor}', zh: '同一层 {floor}',
    vi: 'Cùng tầng {floor}', th: 'ชั้นเดียวกัน {floor}', ru: 'Тот же этаж {floor}', id: 'Lantai sama {floor}',
  },
  walk: {
    ko: '도보', en: 'Walk', ja: '徒歩', zh: '步行', vi: 'Đi bộ', th: 'เดิน', ru: 'Пешком', id: 'Jalan kaki',
  },
  elevator: {
    ko: '엘리베이터', en: 'Elevator', ja: 'エレベーター', zh: '电梯',
    vi: 'Thang máy', th: 'ลิฟต์', ru: 'Лифт', id: 'Lift',
  },
  escalator: {
    ko: '에스컬레이터', en: 'Escalator', ja: 'エスカレーター', zh: '自动扶梯',
    vi: 'Thang cuốn', th: 'บันไดเลื่อน', ru: 'Эскалатор', id: 'Eskalator',
  },
  here: {
    ko: '현위치', en: 'You are here', ja: '現在地', zh: '当前位置',
    vi: 'Vị trí hiện tại', th: 'ตำแหน่งปัจจุบัน', ru: 'Вы здесь', id: 'Anda di sini',
  },
  goVia: {
    ko: '현위치 · 지도의 {via}로 이동', en: 'You are here · Go to the {via} on the map',
    ja: '現在地 · 地図の{via}へ', zh: '当前位置 · 前往地图上的{via}',
    vi: 'Vị trí hiện tại · Đến {via} trên bản đồ', th: 'ตำแหน่งปัจจุบัน · ไปที่{via}บนแผนที่',
    ru: 'Вы здесь · Идите к: {via} (см. карту)', id: 'Anda di sini · Menuju {via} di peta',
  },
  arriveDown: {
    ko: '{floor} · 내려서 지도의 빨간 칸', en: '{floor} · Get off, then the red cell on the map',
    ja: '{floor} · 降りて地図の赤い区画', zh: '{floor} · 下来后前往地图上的红色区域',
    vi: '{floor} · Xuống rồi đến ô đỏ trên bản đồ', th: '{floor} · ลงแล้วไปที่ช่องสีแดงบนแผนที่',
    ru: '{floor} · Выйдите, затем к красной ячейке на карте', id: '{floor} · Turun, lalu ke kotak merah di peta',
  },
  arriveUp: {
    ko: '{floor} · 올라가서 지도의 빨간 칸', en: '{floor} · Get off, then the red cell on the map',
    ja: '{floor} · 上がって地図の赤い区画', zh: '{floor} · 上去后前往地图上的红色区域',
    vi: '{floor} · Lên rồi đến ô đỏ trên bản đồ', th: '{floor} · ขึ้นไปแล้วไปที่ช่องสีแดงบนแผนที่',
    ru: '{floor} · Выйдите, затем к красной ячейке на карте', id: '{floor} · Naik, lalu ke kotak merah di peta',
  },
  arriveSame: {
    ko: '{floor} · 지도의 빨간 칸', en: '{floor} · The red cell on the map',
    ja: '{floor} · 地図の赤い区画', zh: '{floor} · 地图上的红色区域',
    vi: '{floor} · Ô đỏ trên bản đồ', th: '{floor} · ช่องสีแดงบนแผนที่',
    ru: '{floor} · Красная ячейка на карте', id: '{floor} · Kotak merah di peta',
  },
  depart: {
    ko: '출발 · {floor}', en: 'Start · {floor}', ja: '出発 · {floor}', zh: '出发 · {floor}',
    vi: 'Xuất phát · {floor}', th: 'ออกเดินทาง · {floor}', ru: 'Старт · {floor}', id: 'Berangkat · {floor}',
  },
  arrive: {
    ko: '도착 · {floor}', en: 'Arrive · {floor}', ja: '到着 · {floor}', zh: '到达 · {floor}',
    vi: 'Đến nơi · {floor}', th: 'ถึง · {floor}', ru: 'Прибытие · {floor}', id: 'Tiba · {floor}',
  },
  foot: {
    ko: '엘리베이터 운행 층은 매장 사정에 따라 다를 수 있습니다',
    en: 'Elevator stops may vary by store',
    ja: 'エレベーターの停止階は店舗の事情により異なる場合があります',
    zh: '电梯停靠楼层可能因商场情况而异',
    vi: 'Các tầng thang máy dừng có thể thay đổi tùy cửa hàng',
    th: 'ชั้นที่ลิฟต์จอดอาจแตกต่างกันตามร้านค้า',
    ru: 'Этажи остановки лифта могут отличаться',
    id: 'Lantai pemberhentian lift dapat berbeda',
  },
} as const satisfies Record<string, Text>;

export const say = (row: Text, lang: Lang, slots: Record<string, string | number> = {}): string =>
  Object.entries(slots).reduce((text, [k, v]) => text.replace(`{${k}}`, String(v)), row[lang] ?? row.ko);
