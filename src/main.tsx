import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { AiCoursePage } from './ai/AiCoursePage';
import { LotteApp } from './lotte/LotteApp';
import './index.css';

/*
 * The 롯데 상세 QR of kiosk builds before /lotte/shop: `/?shopdirection&id=&lang=&k=&ib=…` — the
 * building code `ib` is 롯데's alone. Moved to its page so those QRs open the 롯데 상세, not the 제주 card.
 */
const query = new URLSearchParams(window.location.search);
if ((window.location.pathname === '/' || window.location.pathname === '') && query.has('ib') && query.has('id')) {
  query.delete('shopdirection');
  window.history.replaceState(null, '', `/lotte/shop?${query.toString()}`);
}
/** A few extra routes — no router dependency; Vercel rewrites all paths to index.html. */
const path = window.location.pathname.replace(/\/+$/, '') || '/';
const under = (base: string): boolean => path === base || path.startsWith(`${base}/`);

createRoot(document.getElementById('root')!).render(
  <StrictMode>{under('/ai') ? <AiCoursePage /> : under('/lotte') ? <LotteApp /> : <App />}</StrictMode>,
);
