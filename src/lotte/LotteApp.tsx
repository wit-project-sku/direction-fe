/**
 * The 롯데 pages (main.tsx renders this for every `/lotte…` path): `/lotte` the '롯데' 뭐하지
 * result, `/lotte/shop` a store's 상세 with the 건물 안 길안내. See router.ts.
 */
import { useEffect, type ReactElement } from 'react';
import { CoursePage } from './CoursePage';
import { ShopPage } from './ShopPage';
import { Frame, Status } from './Frame';
import { COPY, say } from './copy';
import { useRoute } from './router';

export function LotteApp(): ReactElement {
  const route = useRoute();
  useEffect(() => {
    // index.html carries the 제주 orange; the 롯데 pages paint the phone's bar red.
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#DA291C');
  }, []);
  if (route.page === 'course') return <CoursePage search={route.search} />;
  if (route.page === 'shop') return <ShopPage search={route.search} fromCourse={route.fromCourse} />;
  return (
    <Frame lang="ko" kiosk={null} title={say(COPY.title, 'ko')}>
      <Status>{say(COPY.broken, 'ko')}</Status>
    </Frame>
  );
}
