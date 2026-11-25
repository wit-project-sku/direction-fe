import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { AiCoursePage } from './ai/AiCoursePage';
import { LotteCoursePage } from './lotte/LotteCoursePage';
import './index.css';

/** A few extra routes — no router dependency; Vercel rewrites all paths to index.html. */
const path = window.location.pathname.replace(/\/+$/, '') || '/';
const under = (base: string): boolean => path === base || path.startsWith(`${base}/`);

createRoot(document.getElementById('root')!).render(
  <StrictMode>{under('/ai') ? <AiCoursePage /> : under('/lotte') ? <LotteCoursePage /> : <App />}</StrictMode>,
);
