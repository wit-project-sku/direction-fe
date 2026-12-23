import type { ReactElement, ReactNode } from 'react';
import { siteName, type Lang } from './copy';
import s from './Frame.module.css';

/** The red LOTTE bar every page sits under: the mark, the site, the page title, an optional back. */
export function Frame({
  lang,
  kiosk,
  title,
  onBack,
  backLabel,
  children,
}: {
  lang: Lang;
  kiosk: number | null;
  title: string;
  onBack?: () => void;
  backLabel?: string;
  children: ReactNode;
}): ReactElement {
  return (
    <div className={s.page}>
      <header className={s.bar}>
        <div className={s.barInner}>
          {onBack && (
            <button type="button" className={s.back} onClick={onBack} aria-label={backLabel}>
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
                <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          <span className={s.brand}>LOTTE</span>
          <span className={s.site}>{siteName(kiosk, lang)}</span>
        </div>
        <h1 className={s.title}>{title}</h1>
      </header>
      <main className={s.main}>{children}</main>
    </div>
  );
}

export function Status({ children }: { children: ReactNode }): ReactElement {
  return <div className={s.status}>{children}</div>;
}
