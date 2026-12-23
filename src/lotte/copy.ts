/**
 * Every word the 롯데 phone pages draw, in the kiosk's eight languages. Most lines are the kiosk's
 * own (kiosk-app src/layouts/lotte: lotteCopy.ts, LotteIndoorDirections.tsx, LotteDetail.tsx), so
 * the phone says what the screen said.
 */
import type { Lang } from '../types';
export type { Lang };
export const LANGS: readonly Lang[] = ['ko', 'en', 'ja', 'zh', 'vi', 'th', 'ru', 'id'];

export const parseLang = (raw: string | null): Lang =>
  raw && (LANGS as readonly string[]).includes(raw) ? (raw as Lang) : 'ko';

type Row = Record<Lang, string>;
const L = (ko: string, en: string, ja: string, zh: string, vi: string, th: string, ru: string, id: string): Row => ({
  ko, en, ja, zh, vi, th, ru, id,
});

export const say = (row: Row, lang: Lang, vars: Record<string, string | number> = {}): string =>
  (row[lang] || row.ko).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));

export const COPY = {
  title: L("'롯데' 뭐하지", 'LOTTE · What to do', '「ロッテ」何する？', '"乐天" 做什么', 'LOTTE · Làm gì', 'LOTTE · ทำอะไรดี', 'LOTTE · Чем заняться', 'LOTTE · Mau apa'),
  shopTitle: L('매장 상세', 'Store details', '店舗詳細', '店铺详情', 'Chi tiết cửa hàng', 'รายละเอียดร้าน', 'О магазине', 'Detail toko'),
  loading: L('불러오는 중…', 'Loading…', '読み込み中…', '加载中…', 'Đang tải…', 'กำลังโหลด…', 'Загрузка…', 'Memuat…'),
  broken: L('열 수 없어요. 키오스크에서 QR 을 다시 찍어 주세요.', "This can't be opened. Please scan the QR on the kiosk again.", '開けません。キオスクのQRをもう一度読み取ってください。', '无法打开，请重新扫描自助终端上的二维码。', 'Không mở được. Hãy quét lại QR trên kiosk.', 'เปิดไม่ได้ กรุณาสแกน QR ที่คีออสก์อีกครั้ง', 'Не удалось открыть. Отсканируйте QR на киоске ещё раз.', 'Tidak dapat dibuka. Pindai ulang QR di kios.'),
  back: L('코스로', 'Back to course', 'コースへ', '返回路线', 'Về lộ trình', 'กลับไปที่เส้นทาง', 'К маршруту', 'Kembali ke rute'),

  // ── 코스 결과 ──
  headCustom: L('나만의 코스', 'My course', 'マイコース', '我的路线', 'Lộ trình của tôi', 'เส้นทางของฉัน', 'Мой маршрут', 'Rute saya'),
  headRecommend: L('롯데 추천 코스', 'LOTTE picks', 'ロッテおすすめコース', '乐天推荐路线', 'Lộ trình LOTTE gợi ý', 'เส้นทางแนะนำจากล็อตเต้', 'Маршрут от LOTTE', 'Rute pilihan LOTTE'),
  tagPopular: L('#많이찾는곳', '#Popular', '#人気スポット', '#热门', '#Phổ biến', '#ยอดนิยม', '#Популярное', '#Populer'),
  tagOpen: L('#지금영업', '#OpenNow', '#営業中', '#正在营业', '#ĐangMởCửa', '#เปิดอยู่', '#ОткрытоСейчас', '#BukaSekarang'),
  kindBoth: L('영화 앞뒤', 'Before & after', '映画の前後', '观影前后', 'Trước & sau phim', 'ก่อนและหลังหนัง', 'До и после', 'Sebelum & sesudah'),
  kindBefore: L('영화 보기 전', 'Before the movie', '映画の前', '观影前', 'Trước phim', 'ก่อนหนัง', 'До фильма', 'Sebelum film'),
  kindAfter: L('영화 본 후', 'After the movie', '映画の後', '观影后', 'Sau phim', 'หลังหนัง', 'После фильма', 'Setelah film'),
  total: L('총 소요시간', 'Total time', '所要時間', '总时长', 'Tổng thời gian', 'เวลารวม', 'Всего', 'Total waktu'),
  distance: L('이동거리', 'Distance', '移動距離', '移动距离', 'Quãng đường', 'ระยะทาง', 'Путь', 'Jarak'),
  party: L('방문 인원', 'Party', '人数', '人数', 'Số người', 'จำนวนคน', 'Гостей', 'Jumlah orang'),
  schedule: L('일정', 'Schedule', '日程', '行程', 'Lịch trình', 'กำหนดการ', 'План', 'Jadwal'),
  about: L('약 {v}', 'About {v}', '約{v}', '约{v}', 'Khoảng {v}', 'ประมาณ {v}', 'Около {v}', 'Sekitar {v}'),
  walkValue: L('도보 {v}', '{v} walk', '徒歩{v}', '步行{v}', 'Đi bộ {v}', 'เดิน {v}', '{v} пешком', 'Jalan {v}'),
  start: L('출발 지점', 'Start', '出発地点', '出发点', 'Điểm xuất phát', 'จุดเริ่มต้น', 'Старт', 'Titik awal'),
  kiosk: L('키오스크', 'Kiosk', 'キオスク', '自助终端', 'Kiosk', 'คีออสก์', 'Киоск', 'Kios'),
  stay: L('머무는 시간', 'Stay', '滞在時間', '停留时间', 'Thời gian ở lại', 'เวลาที่อยู่', 'Время', 'Durasi'),
  runtime: L('상영 시간', 'Runtime', '上映時間', '片长', 'Thời lượng', 'ความยาว', 'Длительность', 'Durasi film'),
  movie: L('영화', 'Movie', '映画', '电影', 'Phim', 'ภาพยนตร์', 'Кино', 'Film'),
  movieDesc: L('상영 {n}분 전에 {hall} 앞에 도착하도록 짰어요', 'Planned so you reach {hall} {n} min before the start', '上映{n}分前に{hall}の前に着くように組みました', '安排在开映前{n}分钟到达{hall}门口', 'Lên lịch để bạn đến {hall} trước {n} phút', 'จัดให้ถึงหน้า{hall}ก่อนฉาย {n} นาที', 'Чтобы вы были у зала {hall} за {n} мин', 'Diatur agar tiba di {hall} {n} menit sebelumnya'),
  openUntil: L('{t} 까지 영업', 'Open until {t}', '{t}まで営業', '营业至{t}', 'Mở đến {t}', 'เปิดถึง {t}', 'Открыто до {t}', 'Buka hingga {t}'),
  notAvailable: L('지금은 너무 이르거나 늦은 시간입니다! 잠시 후 다시 이용해 주세요.', 'It is currently too early or too late! Please try again in a moment.', '現在は時間が早すぎるか遅すぎます！しばらくしてからもう一度ご利用ください。', '现在时间太早或太晚！请稍后再试。', 'Hiện tại quá sớm hoặc quá muộn! Vui lòng thử lại sau giây lát.', 'ตอนนี้ยังเช้าเกินไปหรือดึกเกินไป! กรุณาลองใหม่อีกครั้งในอีกสักครู่ค่ะ', 'Сейчас слишком рано или слишком поздно! Пожалуйста, попробуйте еще раз позже.', 'Saat ini terlalu awal atau terlalu larut! Silakan coba lagi beberapa saat lagi.'),
  skipped: L('{list}은(는) 지금 시간에 맞는 곳이 없어 뺐어요', '{list}: nothing fits this time, so left out', '{list}は今の時間に合う場所がないため外しました', '{list}在当前时间没有合适的地方，已省略', '{list}: không có nơi phù hợp lúc này nên đã bỏ qua', '{list}: ไม่มีที่เหมาะกับเวลานี้ จึงไม่ได้ใส่', '{list}: сейчас нет подходящих мест — пропущено', '{list}: tidak ada yang cocok saat ini, jadi dilewati'),
  tapHint: L('매장을 누르면 위치와 가는 길이 열려요', 'Tap a store for its location and the way there', '店舗をタップすると場所と行き方が開きます', '点击店铺查看位置和路线', 'Chạm vào cửa hàng để xem vị trí và đường đi', 'แตะร้านเพื่อดูตำแหน่งและทางไป', 'Нажмите на магазин — покажем, где он и как пройти', 'Ketuk toko untuk lokasi dan jalannya'),

  // ── 매장 상세 ──
  floor: L('층', 'Floor', '階', '楼层', 'Tầng', 'ชั้น', 'Этаж', 'Lantai'),
  hours: L('영업 시간', 'Hours', '営業時間', '营业时间', 'Giờ mở cửa', 'เวลาทำการ', 'Часы работы', 'Jam buka'),
  phone: L('전화번호', 'Phone', '電話番号', '电话', 'Điện thoại', 'โทร', 'Телефон', 'Telepon'),
  website: L('홈페이지', 'Website', 'ホームページ', '官网', 'Trang web', 'เว็บไซต์', 'Сайт', 'Situs web'),
  naver: L('네이버 지도', 'Naver Map', 'NAVERマップ', 'Naver地图', 'Naver Map', 'Naver Map', 'Naver Map', 'Naver Map'),
  way: L('건물 안 길안내', 'Finding it in the building', '館内の行き方', '馆内路线', 'Đường đi trong tòa nhà', 'เส้นทางในอาคาร', 'Как пройти в здании', 'Rute di dalam gedung'),
  photo: L('사진 {n}', 'Photo {n}', '写真 {n}', '照片 {n}', 'Ảnh {n}', 'รูป {n}', 'Фото {n}', 'Foto {n}'),
  zoom: L('지도를 누르면 크게 볼 수 있어요', 'Tap a map to enlarge it', '地図をタップすると拡大します', '点击地图可放大', 'Chạm vào bản đồ để phóng to', 'แตะแผนที่เพื่อขยาย', 'Нажмите на карту, чтобы увеличить', 'Ketuk peta untuk memperbesar'),
} as const;

/** The kiosk's lines for the 건물 안 길안내 (LotteIndoorDirections T, Route_* rows). */
export const ROUTE = {
  fromPlace: L('{place}에서 {move}', '{move} from {place}', '{place}から{move}', '从{place}{move}', '{move} từ {place}', '{move}จาก{place}', '{move} от {place}', '{move} dari {place}'),
  sameFloor: L('{place}와 같은 층', 'Same floor as {place}', '{place}と同じ階', '与{place}同一层', 'Cùng tầng với {place}', 'ชั้นเดียวกับ{place}', 'Тот же этаж, что {place}', 'Lantai yang sama dengan {place}'),
  floorsDown: L('{n}개 층 아래', '{n} floor(s) down', '{n}階下', '向下{n}层', 'Xuống {n} tầng', 'ลง {n} ชั้น', 'на {n} эт. ниже', '{n} lantai ke bawah'),
  floorsUp: L('{n}개 층 위', '{n} floor(s) up', '{n}階上', '向上{n}层', 'Lên {n} tầng', 'ขึ้น {n} ชั้น', 'на {n} эт. выше', '{n} lantai ke atas'),
  goDown: L('{n}개 층 아래로', 'Go down {n} floor(s)', '{n}階下へ', '下行{n}层', 'Đi xuống {n} tầng', 'ลงไป {n} ชั้น', 'Спуститесь на {n} эт.', 'Turun {n} lantai'),
  goUp: L('{n}개 층 위로', 'Go up {n} floor(s)', '{n}階上へ', '上行{n}层', 'Đi lên {n} tầng', 'ขึ้นไป {n} ชั้น', 'Поднимитесь на {n} эт.', 'Naik {n} lantai'),
  sameFloorAt: L('같은 층 {floor}', 'Same floor {floor}', '同じ階 {floor}', '同一层 {floor}', 'Cùng tầng {floor}', 'ชั้นเดียวกัน {floor}', 'Тот же этаж {floor}', 'Lantai sama {floor}'),
  walk: L('도보', 'Walk', '徒歩', '步行', 'Đi bộ', 'เดิน', 'Пешком', 'Jalan kaki'),
  elevator: L('엘리베이터', 'Elevator', 'エレベーター', '电梯', 'Thang máy', 'ลิฟต์', 'Лифт', 'Lift'),
  escalator: L('에스컬레이터', 'Escalator', 'エスカレーター', '自动扶梯', 'Thang cuốn', 'บันไดเลื่อน', 'Эскалатор', 'Eskalator'),
  here: L('현위치', 'You are here', '現在地', '当前位置', 'Vị trí hiện tại', 'ตำแหน่งปัจจุบัน', 'Вы здесь', 'Anda di sini'),
  goVia: L('현위치 · 지도의 {via}로 이동', 'You are here · Go to the {via} on the map', '現在地 · 地図の{via}へ', '当前位置 · 前往地图上的{via}', 'Vị trí hiện tại · Đến {via} trên bản đồ', 'ตำแหน่งปัจจุบัน · ไปที่{via}บนแผนที่', 'Вы здесь · Идите к: {via} (см. карту)', 'Anda di sini · Menuju {via} di peta'),
  goViaPlain: L('{via}를 타고 이동', 'Take the {via}', '{via}で移動', '乘坐{via}', 'Đi {via}', 'ใช้{via}', 'Воспользуйтесь: {via}', 'Naik {via}'),
  arriveDown: L('{floor} · 내려서 지도의 빨간 칸', '{floor} · Get off, then the red cell on the map', '{floor} · 降りて地図の赤い区画', '{floor} · 下来后前往地图上的红色区域', '{floor} · Xuống rồi đến ô đỏ trên bản đồ', '{floor} · ลงแล้วไปที่ช่องสีแดงบนแผนที่', '{floor} · Выйдите, затем к красной ячейке на карте', '{floor} · Turun, lalu ke kotak merah di peta'),
  arriveUp: L('{floor} · 올라가서 지도의 빨간 칸', '{floor} · Get off, then the red cell on the map', '{floor} · 上がって地図の赤い区画', '{floor} · 上去后前往地图上的红色区域', '{floor} · Lên rồi đến ô đỏ trên bản đồ', '{floor} · ขึ้นไปแล้วไปที่ช่องสีแดงบนแผนที่', '{floor} · Выйдите, затем к красной ячейке на карте', '{floor} · Naik, lalu ke kotak merah di peta'),
  arriveSame: L('{floor} · 지도의 빨간 칸', '{floor} · The red cell on the map', '{floor} · 地図の赤い区画', '{floor} · 地图上的红色区域', '{floor} · Ô đỏ trên bản đồ', '{floor} · ช่องสีแดงบนแผนที่', '{floor} · Красная ячейка на карте', '{floor} · Kotak merah di peta'),
  depart: L('출발 · {floor}', 'Start · {floor}', '出発 · {floor}', '出发 · {floor}', 'Xuất phát · {floor}', 'ออกเดินทาง · {floor}', 'Старт · {floor}', 'Berangkat · {floor}'),
  arrive: L('도착 · {floor}', 'Arrive · {floor}', '到着 · {floor}', '到达 · {floor}', 'Đến nơi · {floor}', 'ถึง · {floor}', 'Прибытие · {floor}', 'Tiba · {floor}'),
  foot: L('엘리베이터 운행 층은 매장 사정에 따라 다를 수 있습니다', 'Elevator stops may vary by store', 'エレベーターの停止階は店舗の事情により異なる場合があります', '电梯停靠楼层可能因商场情况而异', 'Các tầng thang máy dừng có thể thay đổi tùy cửa hàng', 'ชั้นที่ลิฟต์จอดอาจแตกต่างกันตามร้านค้า', 'Этажи остановки лифта могут отличаться', 'Lantai pemberhentian lift dapat berbeda'),
} as const;

/** 방문 인원 — the kiosk's Visitor_1..4. */
export const PARTY: Record<Lang, readonly string[]> = {
  ko: ['혼자', '2명', '3 ~ 4명', '5명 이상'],
  en: ['Solo', '2 people', '3–4 people', '5+ people'],
  ja: ['1人', '2人', '3〜4人', '5人以上'],
  zh: ['1人', '2人', '3~4人', '5人以上'],
  vi: ['1 người', '2 người', '3–4 người', '5+ người'],
  th: ['1 คน', '2 คน', '3–4 คน', '5 คนขึ้นไป'],
  ru: ['1 чел.', '2 чел.', '3–4 чел.', '5+ чел.'],
  id: ['1 orang', '2 orang', '3–4 orang', '5+ orang'],
};

/** 머무를 시간 — the kiosk's StayTime_1..4. */
export const STAY: Record<Lang, readonly string[]> = {
  ko: ['1시간 이내', '1 ~ 2시간', '2 ~ 3시간', '3시간 이상'],
  en: ['Under 1 h', '1–2 h', '2–3 h', '3 h or more'],
  ja: ['1時間以内', '1〜2時間', '2〜3時間', '3時間以上'],
  zh: ['1小时以内', '1~2小时', '2~3小时', '3小时以上'],
  vi: ['Dưới 1 giờ', '1–2 giờ', '2–3 giờ', 'Từ 3 giờ'],
  th: ['ไม่เกิน 1 ชม.', '1–2 ชม.', '2–3 ชม.', '3 ชม. ขึ้นไป'],
  ru: ['До 1 ч', '1–2 ч', '2–3 ч', '3 ч и больше'],
  id: ['Kurang dari 1 jam', '1–2 jam', '2–3 jam', '3 jam atau lebih'],
};

/**
 * 즐길 거리 — kiosk lotteCoursePlan INTERESTS, in its order: the QR sends their indexes. Append
 * new ones at the end on both sides; never reorder.
 */
export const INTERESTS: readonly Row[] = [
  L('맛집', 'Restaurants', 'グルメ', '美食', 'Nhà hàng ngon', 'ร้านอาหารอร่อย', 'Рестораны', 'Kuliner'),
  L('카페·디저트', 'Cafe·Dessert', 'カフェ・デザート', '咖啡·甜点', 'Cà phê·Tráng miệng', 'คาเฟ่·ของหวาน', 'Кафе·Десерты', 'Kafe·Hidangan Penutup'),
  L('장보기', 'Grocery', 'お買い物(食品)', '采购食品', 'Mua thực phẩm', 'ซื้อของกิน', 'Продукты', 'Belanja Bahan Makanan'),
  L('여성패션', "Women's Fashion", 'レディースファッション', '女装', 'Thời trang nữ', 'แฟชั่นผู้หญิง', 'Женская мода', 'Fesyen Wanita'),
  L('남성패션', "Men's Fashion", 'メンズファッション', '男装', 'Thời trang nam', 'แฟชั่นผู้ชาย', 'Мужская мода', 'Fesyen Pria'),
  L('패션잡화', 'Fashion Accessories', 'ファッション雑貨', '时尚配饰', 'Phụ kiện thời trang', 'เครื่องประดับแฟชั่น', 'Аксессуары', 'Aksesori Fesyen'),
  L('뷰티', 'Beauty', 'ビューティー', '美妆', 'Làm đẹp', 'บิวตี้', 'Красота', 'Kecantikan'),
  L('스포츠', 'Sports', 'スポーツ', '运动', 'Thể thao', 'กีฬา', 'Спорт', 'Olahraga'),
  L('키즈', 'Kids', 'キッズ', '儿童', 'Trẻ em', 'เด็ก', 'Детям', 'Anak-anak'),
  L('리빙', 'Living', 'リビング', '家居', 'Đồ gia dụng', 'ของใช้ในบ้าน', 'Для дома', 'Perabot Rumah'),
  L('영화', 'Movies', '映画', '电影', 'Xem phim', 'ภาพยนตร์', 'Кино', 'Film'),
  L('문화', 'Culture', 'カルチャー', '文化', 'Văn hóa', 'วัฒนธรรม', 'Культура', 'Budaya'),
];
export const MOVIE_INTEREST = 10;
export const interestLabel = (i: number, lang: Lang): string => (INTERESTS[i] ? say(INTERESTS[i], lang) : '');

/** The site, by kiosk number (kiosk-app kioskName.ts W012~W014). */
export const SITES: Record<number, Row> = {
  12: L('롯데월드몰', 'LOTTE WORLD MALL', 'ロッテワールドモール', '乐天世界购物中心', 'LOTTE WORLD MALL', 'ล็อตเต้เวิลด์มอลล์', 'LOTTE WORLD MALL', 'LOTTE WORLD MALL'),
  13: L('롯데백화점 청량리점', 'LOTTE Dept. Store Cheongnyangni', 'ロッテ百貨店 清凉里店', '乐天百货 清凉里店', 'LOTTE Dept. Store Cheongnyangni', 'ล็อตเต้ดีพาร์ตเมนต์สโตร์ ชองนยังนี', 'LOTTE Dept. Store Cheongnyangni', 'LOTTE Dept. Store Cheongnyangni'),
  14: L('롯데시네마 홍대입구', 'LOTTE CINEMA Hongdae', 'ロッテシネマ 弘大入口', '乐天影城 弘大入口', 'LOTTE CINEMA Hongdae', 'ล็อตเต้ซีนีมา ฮงแด', 'LOTTE CINEMA Hongdae', 'LOTTE CINEMA Hongdae'),
};
export const siteName = (kiosk: number | null, lang: Lang): string =>
  kiosk != null && SITES[kiosk] ? say(SITES[kiosk], lang) : 'LOTTE';

const MIN: Record<Lang, (n: number) => string> = {
  ko: (n) => `${n}분`, en: (n) => `${n} min`, ja: (n) => `${n}分`, zh: (n) => `${n}分钟`,
  vi: (n) => `${n} phút`, th: (n) => `${n} นาที`, ru: (n) => `${n} мин`, id: (n) => `${n} mnt`,
};
const HOUR: Record<Lang, (n: number) => string> = {
  ko: (n) => `${n}시간`, en: (n) => `${n} h`, ja: (n) => `${n}時間`, zh: (n) => `${n}小时`,
  vi: (n) => `${n} giờ`, th: (n) => `${n} ชม.`, ru: (n) => `${n} ч`, id: (n) => `${n} jam`,
};
export const minutes = (n: number, lang: Lang): string => MIN[lang](n);
/** '1시간 20분' / '50분'. */
export const span = (n: number, lang: Lang): string =>
  n >= 60 ? [HOUR[lang](Math.floor(n / 60)), n % 60 ? MIN[lang](n % 60) : ''].filter(Boolean).join(' ') : MIN[lang](n);

const HALL: Record<Lang, (n: string) => string> = {
  ko: (n) => `${n}관`, en: (n) => `Screen ${n}`, ja: (n) => `${n}番スクリーン`, zh: (n) => `${n}号厅`,
  vi: (n) => `Phòng ${n}`, th: (n) => `โรง ${n}`, ru: (n) => `Зал ${n}`, id: (n) => `Studio ${n}`,
};
/** "6" → 6관 / Screen 6; anything else is the feed's own name. */
export const hall = (raw: string, lang: Lang): string => (/^\d+$/.test(raw) ? HALL[lang](raw) : raw);

/** B1F → B1 (the kiosk's floor chip); 1F stays 1F; MAGIC → 매직아일랜드. */
export const floorChip = (floor: string, lang: Lang): string =>
  floor === 'MAGIC' ? (lang === 'ko' ? '매직아일랜드' : 'Magic Island') : /^B\d+F$/.test(floor) ? floor.slice(0, -1) : floor;
