/**
 * The 롯데 pages under `/lotte` (main.tsx hands every /lotte path here), no router dependency:
 *   /lotte        the '롯데' 뭐하지 result (the kiosk's result QR)
 *   /lotte/shop   a store's 상세 with the 건물 안 길안내 (the kiosk's 상세 QR, or a tap on the course)
 * A tap from the course into a shop is a pushState, so the phone's back button returns to it.
 */
import { useEffect, useState } from 'react';

export type Route = { page: 'course' | 'shop' | 'none'; search: string; fromCourse: boolean };

function current(): Route {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const fromCourse = (window.history.state as { fromCourse?: boolean } | null)?.fromCourse === true;
  const search = window.location.search;
  if (path === '/lotte') return { page: 'course', search, fromCourse };
  if (path === '/lotte/shop') return { page: 'shop', search, fromCourse };
  return { page: 'none', search, fromCourse };
}

const listeners = new Set<() => void>();
window.addEventListener('popstate', () => listeners.forEach((l) => l()));

export function useRoute(): Route {
  const [route, setRoute] = useState(current);
  useEffect(() => {
    const on = (): void => setRoute(current());
    listeners.add(on);
    return () => {
      listeners.delete(on);
    };
  }, []);
  return route;
}

/** Open a shop from the course; history.back() returns to it. */
export function openShop(search: string): void {
  window.history.pushState({ fromCourse: true }, '', `/lotte/shop${search}`);
  window.scrollTo(0, 0);
  listeners.forEach((l) => l());
}
