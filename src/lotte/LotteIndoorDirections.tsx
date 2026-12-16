/**
 * 롯데 건물 안 길안내 on the phone — the same panel and plans as the kiosk's 매장 상세
 * (kiosk-app `LotteIndoorDirections.tsx`; Figma 9999:75, the phone frame 10002:919).
 *
 *  · Line: "{출발지}에서 N개 층 아래|위" / "{출발지}와 같은 층"; time slot "7F → 3F" / "같은 층 7F".
 *  · Steps: 출발 "{출발지} {층}" → 수단 + pill + "N개 층 아래로" → the shop (hollow dot). Same floor:
 *    no 수단 step and the 출발 line is dashed.
 *  · Plans: 출발 · 도착 side by side (one when the floors are the same) — the 현위치 pin and the
 *    boarding ring on the first, the getting-off ring and the shop's cell in red on the second.
 *    No coordinates → no pin / ring; no plan → that plan is left out.
 *
 * The look is the shared Directions.module.css (the kiosk's 제주 panel) tinted #F6E3E0; sizes are
 * the kiosk's, since the whole 1820 card is scaled down to the phone.
 */
import type { ReactElement } from 'react';
import type { Lang } from '../types';
import {
  T,
  floorChip,
  floorIndex,
  placeName,
  say,
  type FloorGuide,
  type FloorMap,
  type IndoorRoute,
  type PlanPoint,
} from './lotteIndoor';
import hereIcon from './fg-here.png';
import d from '../Directions.module.css';
import s from './LotteIndoorDirections.module.css';

/** The boarding / getting-off ring in the plan's own units. */
const VIA_R = 44;
const VIA_LINE = 9;

const pct = (n: number): string => `${n * 100}%`;

interface PlanProps {
  caption: string;
  map: FloorMap;
  here?: PlanPoint | null;
  hereText: string;
  via?: PlanPoint | null;
  cellId?: string | null;
  shopName?: string;
}

function Plan({ caption, map, here, hereText, via, cellId, shopName }: PlanProps): ReactElement {
  const cell = cellId ? (map.labels.find((l) => l.id === cellId) ?? null) : null;
  const box = cell?.box ?? null;
  return (
    <div className={s.plan}>
      <p className={s.planCaption}>{caption}</p>
      <div className={s.planBox} style={{ aspectRatio: `${map.width} / ${map.height}` }}>
        <img src={map.mapUrl} alt="" className={s.planImg} crossOrigin="anonymous" draggable={false} />
        <svg className={s.planMarks} viewBox={`0 0 ${map.width} ${map.height}`} aria-hidden>
          {cell?.shape ? (
            <path className={s.cell} d={cell.shape} />
          ) : box ? (
            <rect
              className={s.cell}
              x={box[0] * map.width}
              y={box[1] * map.height}
              width={(box[2] - box[0]) * map.width}
              height={(box[3] - box[1]) * map.height}
            />
          ) : null}
          {via && (
            <circle
              className={s.via}
              cx={via.x * map.width}
              cy={via.y * map.height}
              r={VIA_R}
              strokeWidth={VIA_LINE}
            />
          )}
        </svg>
        {cell && shopName && (
          <span className={s.cellName} style={{ left: pct(cell.x), top: pct(box ? box[1] : cell.y) }}>
            {shopName}
          </span>
        )}
        {here && (
          <div className={s.here} style={{ left: pct(here.x), top: pct(here.y) }}>
            <img src={hereIcon} alt="" className={s.hereIcon} draggable={false} />
            <span className={s.hereLabel}>{hereText}</span>
          </div>
        )}
      </div>
    </div>
  );
}

interface Props {
  indoor: IndoorRoute;
  /** This building's plans; null when they could not be loaded — the steps draw without them. */
  guide: FloorGuide | null;
  /** The shop's name in the visitor's language — the last step and its cell on the plan. */
  shopName: string;
  lang: Lang;
}

export function LotteIndoorDirections({ indoor, guide, shopName, lang }: Props): ReactElement {
  const place = placeName(indoor.kiosk, lang);
  const fromChip = floorChip(indoor.fromFloor, lang);
  const toChip = floorChip(indoor.toFloor, lang);
  const a = floorIndex(indoor.fromFloor, guide);
  const b = floorIndex(indoor.toFloor, guide);
  const same = indoor.fromFloor === indoor.toFloor;
  const n = Number.isFinite(a) && Number.isFinite(b) ? Math.abs(b - a) : 0;
  const down = b < a;

  const line = same
    ? say(T.sameFloor, lang, { place })
    : n > 0
      ? say(T.fromPlace, lang, { place, move: say(down ? T.floorsDown : T.floorsUp, lang, { n }) })
      : place;
  const time = same ? say(T.sameFloorAt, lang, { floor: fromChip }) : `${fromChip} → ${toChip}`;
  const viaName = say(indoor.via === 'ELEVATOR' ? T.elevator : T.escalator, lang);

  const h = guide?.here;
  const hereSpot =
    h && h.floor === indoor.fromFloor && h.x != null && h.y != null ? { x: h.x, y: h.y } : null;
  const hereText = say(T.here, lang);
  const departMeta =
    !same && hereSpot && indoor.fromVia ? say(T.goVia, lang, { via: viaName }) : hereText;
  const arriveMeta = say(same ? T.arriveSame : down ? T.arriveDown : T.arriveUp, lang, {
    floor: toChip,
  });

  const fromMap = guide?.floors.find((f) => f.floor === indoor.fromFloor) ?? null;
  const toMap = guide?.floors.find((f) => f.floor === indoor.toFloor) ?? null;
  const oneMap = toMap ?? fromMap;

  return (
    <div className={s.root}>
      <div className={`${d.wrap} ${s.tint}`}>
        <p className={d.distance}>{line}</p>
        <div className={d.busCard}>
          <div className={d.modeHead}>
            <span className={d.modeHeadLeft}>
              <span className={d.modeIcon} aria-hidden>
                🚶
              </span>
              <span className={d.modeLabel}>{say(T.walk, lang)}</span>
            </span>
            <span className={`${d.modeTime} ${d.modeTimeAccent}`}>{time}</span>
          </div>
          <div className={d.timeline}>
            <div className={`${d.stop} ${same ? d.stopDashed : ''}`}>
              <div className={d.rail}>
                <span className={d.dot} aria-hidden />
              </div>
              <div className={d.stopBody}>
                <div className={d.stopTop}>
                  <p className={d.stopName}>{`${place} ${fromChip}`}</p>
                </div>
                <p className={d.stopMeta}>{departMeta}</p>
              </div>
            </div>
            {!same && (
              <div className={d.stop}>
                <div className={d.rail}>
                  <span className={d.dot} aria-hidden />
                </div>
                <div className={d.stopBody}>
                  <div className={d.stopTop}>
                    <p className={d.stopName}>{viaName}</p>
                    <span className={d.pill}>{time}</span>
                  </div>
                  {n > 0 && <p className={d.stopMeta}>{say(down ? T.goDown : T.goUp, lang, { n })}</p>}
                </div>
              </div>
            )}
            <div className={`${d.stop} ${d.stopLast}`}>
              <div className={d.rail}>
                <span className={`${d.dot} ${d.dotHollow}`} aria-hidden />
              </div>
              <div className={d.stopBody}>
                <div className={d.stopTop}>
                  <p className={`${d.stopName} ${d.stopNameDest}`}>{shopName}</p>
                </div>
                <p className={d.stopMeta}>{arriveMeta}</p>
              </div>
            </div>
          </div>
          {indoor.via === 'ELEVATOR' && <p className={d.busFoot}>{say(T.foot, lang)}</p>}
        </div>
      </div>
      {(fromMap || toMap) && (
        <div className={s.plans}>
          {same ? (
            oneMap && (
              <Plan
                caption={say(T.arrive, lang, { floor: toChip })}
                map={oneMap}
                here={hereSpot}
                hereText={hereText}
                cellId={indoor.cellId}
                shopName={shopName}
              />
            )
          ) : (
            <>
              {fromMap && (
                <Plan
                  caption={say(T.depart, lang, { floor: fromChip })}
                  map={fromMap}
                  here={hereSpot}
                  hereText={hereText}
                  via={indoor.fromVia}
                />
              )}
              {toMap && (
                <Plan
                  caption={say(T.arrive, lang, { floor: toChip })}
                  map={toMap}
                  hereText={hereText}
                  via={indoor.toVia}
                  cellId={indoor.cellId}
                  shopName={shopName}
                />
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
