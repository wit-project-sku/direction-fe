/**
 * The 롯데 course page's words — the kiosk's own rows (kiosk-app lotteCopy.ts, Course_*) so the
 * phone says what the screen said, plus the few the phone alone needs.
 */
import type { Lang } from '../types';

type Row = Record<Lang, string>;
const L = (ko: string, en: string, ja: string, zh: string, vi: string, th: string, ru: string, id: string): Row => ({
  ko, en, ja, zh, vi, th, ru, id,
});

export const COPY = {
  title: L("'롯데' 뭐하지", "LOTTE · What to do", '「ロッテ」何する？', '"乐天" 做什么', 'LOTTE · Làm gì', 'LOTTE · ทำอะไรดี', 'LOTTE · Чем заняться', 'LOTTE · Mau apa'),
  subtitle: L('영화 전후 코스 · 상영 시각에 맞춘 추천 코스입니다', 'Before & after the movie · Planned around your showtime', '映画の前後コース・上映時刻に合わせたおすすめ', '观影前后路线 · 根据场次推荐', 'Trước & sau phim · Gợi ý theo giờ chiếu', 'ก่อนและหลังหนัง · แนะนำตามรอบฉาย', 'До и после фильма · По времени сеанса', 'Sebelum & sesudah film · Sesuai jam tayang'),
  spanBefore: L('상영 전 {t}', '{t} before', '上映前 {t}', '观影前 {t}', 'Trước phim {t}', 'ก่อนฉาย {t}', 'До сеанса {t}', '{t} sebelum film'),
  spanAfter: L('상영 후 {t}', '{t} after', '上映後 {t}', '观影后 {t}', 'Sau phim {t}', 'หลังฉาย {t}', 'После сеанса {t}', '{t} setelah film'),
  openOnly: L('그 시각에 열려 있는 곳만 골랐어요', 'Only places open at that time', 'その時間に営業中の場所だけを選びました', '只选了那时营业的地方', 'Chỉ chọn nơi mở cửa vào giờ đó', 'เลือกเฉพาะที่เปิดในเวลานั้น', 'Только места, открытые в это время', 'Hanya tempat yang buka saat itu'),
  kindBoth: L('앞뒤 코스', 'Before & after', '前後コース', '前后路线', 'Trước & sau', 'ก่อนและหลัง', 'До и после', 'Sebelum & sesudah'),
  kindBefore: L('상영 전 코스', 'Before the movie', '上映前コース', '观影前路线', 'Trước phim', 'ก่อนหนัง', 'До фильма', 'Sebelum film'),
  kindAfter: L('상영 후 코스', 'After the movie', '上映後コース', '观影后路线', 'Sau phim', 'หลังหนัง', 'После фильма', 'Setelah film'),
  noTimeBefore: L('상영 전에는 들를 시간이 부족해요', 'Not enough time for a stop before the movie', '上映前に立ち寄る時間が足りません', '观影前时间不够', 'Không đủ thời gian ghé trước phim', 'มีเวลาไม่พอแวะก่อนหนัง', 'До сеанса не хватит времени', 'Waktu sebelum film tidak cukup'),
  noneBefore: L('상영 전에는 문을 연 곳이 없어요', 'Nothing is open before the movie', '上映前に営業中の場所がありません', '观影前没有营业的地方', 'Không có nơi mở cửa trước phim', 'ก่อนหนังไม่มีที่เปิดอยู่', 'До сеанса ничего не открыто', 'Tidak ada yang buka sebelum film'),
  noneAfter: L('상영 후에는 문을 연 곳이 없어요', 'Nothing is open after the movie', '上映後に営業中の場所がありません', '观影后没有营业的地方', 'Không có nơi mở cửa sau phim', 'หลังหนังไม่มีที่เปิดอยู่', 'После сеанса ничего не открыто', 'Tidak ada yang buka setelah film'),
  walk: L('도보 {n}분', '{n} min walk', '徒歩{n}分', '步行{n}分钟', 'Đi bộ {n} phút', 'เดิน {n} นาที', '{n} мин пешком', 'Jalan {n} mnt'),
  here: L('지금 여기', 'You are here', '現在地', '当前位置', 'Bạn đang ở đây', 'คุณอยู่ที่นี่', 'Вы здесь', 'Anda di sini'),
  kiosk: L('키오스크', 'Kiosk', 'キオスク', '自助终端', 'Kiosk', 'คีออสก์', 'Киоск', 'Kios'),
  enter: L('상영관 입장', 'Enter the theater', '入場', '入场', 'Vào rạp', 'เข้าโรงภาพยนตร์', 'Вход в зал', 'Masuk teater'),
  enterShort: L('입장', 'In', '入場', '入场', 'Vào', 'เข้า', 'Вход', 'Masuk'),
  arriveEarly: L('상영 {n}분 전 도착', 'Arrive {n} min early', '上映{n}分前に到着', '开映前{n}分钟到达', 'Đến trước {n} phút', 'มาถึงก่อนฉาย {n} นาที', 'Приходите за {n} мин', 'Tiba {n} menit lebih awal'),
  openUntil: L('영업 중 · {t} 까지', 'Open until {t}', '営業中・{t}まで', '营业中 · 至{t}', 'Mở cửa đến {t}', 'เปิดถึง {t}', 'Открыто до {t}', 'Buka hingga {t}'),
  openAfterUntil: L('상영 후에도 영업 · {t} 까지', 'Still open after the movie · until {t}', '上映後も営業・{t}まで', '观影后仍营业 · 至{t}', 'Vẫn mở sau phim · đến {t}', 'ยังเปิดหลังหนัง · ถึง {t}', 'Открыто и после сеанса · до {t}', 'Masih buka setelah film · hingga {t}'),
  address: L('위치', 'Location', '場所', '位置', 'Vị trí', 'ที่ตั้ง', 'Где', 'Lokasi'),
  hours: L('영업시간', 'Hours', '営業時間', '营业时间', 'Giờ mở cửa', 'เวลาทำการ', 'Часы работы', 'Jam buka'),
  phone: L('전화', 'Phone', '電話', '电话', 'Điện thoại', 'โทร', 'Телефон', 'Telepon'),
  more: L('매장 정보', 'Store info', '店舗情報', '店铺信息', 'Thông tin', 'ข้อมูลร้าน', 'О магазине', 'Info toko'),
  less: L('접기', 'Close', '閉じる', '收起', 'Đóng', 'ปิด', 'Свернуть', 'Tutup'),
  loading: L('코스를 불러오고 있어요', 'Loading your course', 'コースを読み込んでいます', '正在加载路线', 'Đang tải lộ trình', 'กำลังโหลดเส้นทาง', 'Загружаем маршрут', 'Memuat rute'),
  broken: L('코스를 열 수 없어요. 키오스크에서 QR 을 다시 찍어 주세요.', "This course can't be opened. Please scan the QR on the kiosk again.", 'コースを開けません。キオスクのQRをもう一度読み取ってください。', '无法打开路线，请重新扫描自助终端上的二维码。', 'Không mở được lộ trình. Hãy quét lại QR trên kiosk.', 'เปิดเส้นทางไม่ได้ กรุณาสแกน QR ที่คีออสก์อีกครั้ง', 'Не удалось открыть маршрут. Отсканируйте QR на киоске ещё раз.', 'Rute tidak dapat dibuka. Pindai ulang QR di kios.'),
} as const;

export const PARTY: Record<Lang, readonly string[]> = {
  ko: ['혼자', '2명', '3~4명', '5명 이상'],
  en: ['Solo', '2 people', '3–4 people', '5+ people'],
  ja: ['1人', '2人', '3〜4人', '5人以上'],
  zh: ['1人', '2人', '3~4人', '5人以上'],
  vi: ['1 người', '2 người', '3–4 người', '5+ người'],
  th: ['1 คน', '2 คน', '3–4 คน', '5 คนขึ้นไป'],
  ru: ['1 чел.', '2 чел.', '3–4 чел.', '5+ чел.'],
  id: ['1 orang', '2 orang', '3–4 orang', '5+ orang'],
};

/**
 * The site under the LOTTE mark, by kiosk number — the digits of the kiosk's own
 * code (W012 → 12), which is what kiosk-app's lotteCourseLink sends as `k`.
 */
export const SITES: Record<number, { ko: string; en: string }> = {
  12: { ko: '롯데월드몰', en: 'LOTTE WORLD MALL' },
  13: { ko: '롯데백화점 청량리점', en: 'LOTTE CHEONGNYANGNI' },
  14: { ko: '롯데백화점 건대스타시티점', en: 'LOTTE STAR CITY' },
  15: { ko: '롯데시네마 홍대입구점', en: 'LOTTE CINEMA HONGDAE' },
};

export const say = (row: Row, lang: Lang, vars: Record<string, string | number> = {}): string =>
  (row[lang] || row.ko).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));

const MIN: Record<Lang, (n: number) => string> = {
  ko: (n) => `${n}분`,
  en: (n) => `${n} min`,
  ja: (n) => `${n}分`,
  zh: (n) => `${n}分钟`,
  vi: (n) => `${n} phút`,
  th: (n) => `${n} นาที`,
  ru: (n) => `${n} мин`,
  id: (n) => `${n} mnt`,
};
const HOUR: Record<Lang, (n: number) => string> = {
  ko: (n) => `${n}시간`,
  en: (n) => `${n} h`,
  ja: (n) => `${n}時間`,
  zh: (n) => `${n}小时`,
  vi: (n) => `${n} giờ`,
  th: (n) => `${n} ชม.`,
  ru: (n) => `${n} ч`,
  id: (n) => `${n} jam`,
};
export const minutes = (n: number, lang: Lang): string => MIN[lang](n);
/** '1시간 20분' / '50분'. */
export const span = (n: number, lang: Lang): string =>
  n >= 60 ? [HOUR[lang](Math.floor(n / 60)), n % 60 ? MIN[lang](n % 60) : ''].filter(Boolean).join(' ') : MIN[lang](n);

const HALL: Record<Lang, (n: string) => string> = {
  ko: (n) => `${n}관`,
  en: (n) => `Hall ${n}`,
  ja: (n) => `${n}番シアター`,
  zh: (n) => `${n}号厅`,
  vi: (n) => `Rạp ${n}`,
  th: (n) => `โรง ${n}`,
  ru: (n) => `Зал ${n}`,
  id: (n) => `Teater ${n}`,
};
/** "6" → 6관 / Hall 6; anything else is the feed's own name. */
export const hall = (raw: string, lang: Lang): string => (/^\d+$/.test(raw) ? HALL[lang](raw) : raw);
