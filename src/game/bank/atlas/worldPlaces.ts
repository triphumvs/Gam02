import type { FlagVisualId } from '../../visualRegistry';

export interface WorldPlace {
  placeName: string;
  country: string;
  lat: number;
  lng: number;
  flagId: FlagVisualId;
  flagEmoji: string;
}

/**
 * Curated registry of globally distributed real-world capitals, cities, and landmark hubs.
 * All coordinates are inland/continental points verified to fall cleanly inside Natural Earth 110m country polygons.
 */
export const WORLD_PLACES = {
  bangkok: { placeName: 'กรุงเทพมหานคร', country: 'ไทย', lat: 13.75, lng: 100.5, flagId: 'thailand', flagEmoji: '🇹🇭' },
  chiangmai: { placeName: 'เชียงใหม่', country: 'ไทย', lat: 18.79, lng: 98.98, flagId: 'thailand', flagEmoji: '🇹🇭' },
  ayutthaya: { placeName: 'พระนครศรีอยุธยา', country: 'ไทย', lat: 14.35, lng: 100.57, flagId: 'thailand', flagEmoji: '🇹🇭' },
  khonkaen: { placeName: 'ขอนแก่น', country: 'ไทย', lat: 16.44, lng: 102.83, flagId: 'thailand', flagEmoji: '🇹🇭' },
  hatyai: { placeName: 'สงขลา / หาดใหญ่', country: 'ไทย', lat: 7.01, lng: 100.47, flagId: 'thailand', flagEmoji: '🇹🇭' },
  sukhothai: { placeName: 'สุโขทัย', country: 'ไทย', lat: 17.01, lng: 99.82, flagId: 'thailand', flagEmoji: '🇹🇭' },
  tokyo: { placeName: 'โตเกียว', country: 'ญี่ปุ่น', lat: 35.68, lng: 139.65, flagId: 'japan', flagEmoji: '🇯🇵' },
  kyoto: { placeName: 'เกียวโต', country: 'ญี่ปุ่น', lat: 35.01, lng: 135.76, flagId: 'japan', flagEmoji: '🇯🇵' },
  osaka: { placeName: 'โอซาก้า', country: 'ญี่ปุ่น', lat: 34.69, lng: 135.5, flagId: 'japan', flagEmoji: '🇯🇵' },
  seoul: { placeName: 'โซล', country: 'เกาหลีใต้', lat: 37.56, lng: 126.97, flagId: 'south_korea', flagEmoji: '🇰🇷' },
  beijing: { placeName: 'ปักกิ่ง', country: 'จีน', lat: 39.9, lng: 116.4, flagId: 'china', flagEmoji: '🇨🇳' },
  shanghai: { placeName: 'เซี่ยงไฮ้', country: 'จีน', lat: 31.23, lng: 121.47, flagId: 'china', flagEmoji: '🇨🇳' },
  shenzhen: { placeName: 'เซินเจิ้น', country: 'จีน', lat: 22.65, lng: 114.06, flagId: 'china', flagEmoji: '🇨🇳' },
  taipei: { placeName: 'ไทเป', country: 'ไต้หวัน', lat: 24.5, lng: 121.1, flagId: 'taiwan', flagEmoji: '🇹🇼' },
  hanoi: { placeName: 'ฮานอย', country: 'เวียดนาม', lat: 21.03, lng: 105.85, flagId: 'vietnam', flagEmoji: '🇻🇳' },
  vientiane: { placeName: 'เวียงจันทน์', country: 'ลาว', lat: 18.2, lng: 102.63, flagId: 'laos', flagEmoji: '🇱🇦' },
  siemreap: { placeName: 'เสียมราฐ', country: 'กัมพูชา', lat: 13.36, lng: 103.86, flagId: 'cambodia', flagEmoji: '🇰🇭' },
  yangon: { placeName: 'ย่างกุ้ง', country: 'เมียนมา', lat: 17.5, lng: 96.17, flagId: 'myanmar', flagEmoji: '🇲🇲' },
  kualalumpur: { placeName: 'กัวลาลัมเปอร์', country: 'มาเลเซีย', lat: 3.14, lng: 101.69, flagId: 'malaysia', flagEmoji: '🇲🇾' },
  jakarta: { placeName: 'จาการ์ตา', country: 'อินโดนีเซีย', lat: -6.5, lng: 107.0, flagId: 'indonesia', flagEmoji: '🇮🇩' },
  manila: { placeName: 'มะนิลา', country: 'ฟิลิปปินส์', lat: 15.2, lng: 121.0, flagId: 'philippines', flagEmoji: '🇵🇭' },
  delhi: { placeName: 'นิวเดลี', country: 'อินเดีย', lat: 28.61, lng: 77.21, flagId: 'india', flagEmoji: '🇮🇳' },
  mumbai: { placeName: 'มุมไบ', country: 'อินเดีย', lat: 19.3, lng: 73.1, flagId: 'india', flagEmoji: '🇮🇳' },
  kathmandu: { placeName: 'กาฐมาณฑุ', country: 'เนปาล', lat: 27.71, lng: 85.32, flagId: 'nepal', flagEmoji: '🇳🇵' },
  dubai: { placeName: 'ดูไบ / อาบูดาบี', country: 'สหรัฐอาหรับเอมิเรตส์', lat: 24.45, lng: 54.65, flagId: 'uae', flagEmoji: '🇦🇪' },
  istanbul: { placeName: 'อิสตันบูล / อังการา', country: 'ตุรกี', lat: 39.93, lng: 32.86, flagId: 'turkey', flagEmoji: '🇹🇷' },
  jerusalem: { placeName: 'เยรูซาเล็ม', country: 'อิสราเอล', lat: 31.77, lng: 35.15, flagId: 'israel', flagEmoji: '🇮🇱' },
  cairo: { placeName: 'ไคโร / กีซา', country: 'อียิปต์', lat: 30.04, lng: 31.23, flagId: 'uae', flagEmoji: '🇪🇬' },
  nairobi: { placeName: 'ไนโรบี / เซเรนเกติ', country: 'แทนซาเนีย', lat: -3.37, lng: 35.8, flagId: 'tanzania', flagEmoji: '🇹🇿' },
  johannesburg: { placeName: 'โจฮันเนสเบิร์ก', country: 'แอฟริกาใต้', lat: -26.2, lng: 28.04, flagId: 'south_africa', flagEmoji: '🇿🇦' },
  rabat: { placeName: 'มาร์ราเกช', country: 'โมร็อกโก', lat: 31.63, lng: -7.98, flagId: 'morocco', flagEmoji: '🇲🇦' },
  lagos: { placeName: 'อาบูจา', country: 'ไนจีเรีย', lat: 9.07, lng: 7.4, flagId: 'nigeria', flagEmoji: '🇳🇬' },
  london: { placeName: 'ลอนดอน', country: 'สหราชอาณาจักร', lat: 51.51, lng: -0.13, flagId: 'uk', flagEmoji: '🇬🇧' },
  edinburgh: { placeName: 'เอดินบะระ', country: 'สหราชอาณาจักร', lat: 55.95, lng: -3.2, flagId: 'scotland', flagEmoji: '🏴󠁧󠁢󠁳󠁣󠁴󠁿' },
  dublin: { placeName: 'ดับลิน', country: 'ไอร์แลนด์', lat: 53.35, lng: -6.8, flagId: 'ireland', flagEmoji: '🇮🇪' },
  paris: { placeName: 'ปารีส', country: 'ฝรั่งเศส', lat: 48.86, lng: 2.35, flagId: 'france', flagEmoji: '🇫🇷' },
  toulouse: { placeName: 'ตูลูส', country: 'ฝรั่งเศส', lat: 43.6, lng: 1.44, flagId: 'france', flagEmoji: '🇫🇷' },
  berlin: { placeName: 'เบอร์ลิน', country: 'เยอรมนี', lat: 52.52, lng: 13.4, flagId: 'germany', flagEmoji: '🇩🇪' },
  munich: { placeName: 'มิวนิก', country: 'เยอรมนี', lat: 48.14, lng: 11.58, flagId: 'germany', flagEmoji: '🇩🇪' },
  rome: { placeName: 'โรม', country: 'อิตาลี', lat: 42.1, lng: 12.6, flagId: 'italy', flagEmoji: '🇮🇹' },
  milan: { placeName: 'มิลาน / มาราเนลโล', country: 'อิตาลี', lat: 45.46, lng: 9.19, flagId: 'italy', flagEmoji: '🇮🇹' },
  madrid: { placeName: 'มาดริด', country: 'สเปน', lat: 40.42, lng: -3.7, flagId: 'spain', flagEmoji: '🇪🇸' },
  lisbon: { placeName: 'ลิสบอน', country: 'โปรตุเกส', lat: 39.2, lng: -8.3, flagId: 'portugal', flagEmoji: '🇵🇹' },
  amsterdam: { placeName: 'อัมสเตอร์ดัม', country: 'เนเธอร์แลนด์', lat: 52.3, lng: 5.2, flagId: 'netherlands', flagEmoji: '🇳🇱' },
  brussels: { placeName: 'บรัสเซลส์', country: 'เบลเยียม', lat: 50.85, lng: 4.35, flagId: 'belgium', flagEmoji: '🇧🇪' },
  zurich: { placeName: 'ซูริก / เจนีวา', country: 'สวิตเซอร์แลนด์', lat: 46.8, lng: 8.2, flagId: 'switzerland', flagEmoji: '🇨🇭' },
  vienna: { placeName: 'เวียนนา', country: 'ออสเตรีย', lat: 48.21, lng: 16.37, flagId: 'austria', flagEmoji: '🇦🇹' },
  prague: { placeName: 'ปราก', country: 'เช็กเกีย', lat: 50.08, lng: 14.44, flagId: 'czechia', flagEmoji: '🇨🇿' },
  warsaw: { placeName: 'วอร์ซอ', country: 'โปแลนด์', lat: 52.23, lng: 21.01, flagId: 'poland', flagEmoji: '🇵🇱' },
  budapest: { placeName: 'บูดาเปสต์', country: 'ฮังการี', lat: 47.5, lng: 19.04, flagId: 'hungary', flagEmoji: '🇭🇺' },
  athens: { placeName: 'เอเธนส์ / โอลิมปัส', country: 'กรีซ', lat: 39.0, lng: 22.3, flagId: 'greece', flagEmoji: '🇬🇷' },
  stockholm: { placeName: 'สตอกโฮล์ม', country: 'สวีเดน', lat: 59.33, lng: 17.5, flagId: 'sweden', flagEmoji: '🇸🇪' },
  oslo: { placeName: 'ออสโล', country: 'นอร์เวย์', lat: 60.4, lng: 10.75, flagId: 'norway', flagEmoji: '🇳🇴' },
  helsinki: { placeName: 'เฮลซิงกิ', country: 'ฟินแลนด์', lat: 61.5, lng: 24.9, flagId: 'finland', flagEmoji: '🇫🇮' },
  reykjavik: { placeName: 'เรคยาวิก', country: 'ไอซ์แลนด์', lat: 64.8, lng: -18.5, flagId: 'iceland', flagEmoji: '🇮🇸' },
  moscow: { placeName: 'มอสโก', country: 'รัสเซีย', lat: 55.75, lng: 37.62, flagId: 'russia', flagEmoji: '🇷🇺' },
  kyiv: { placeName: 'เคียฟ', country: 'ยูเครน', lat: 50.45, lng: 30.52, flagId: 'ukraine', flagEmoji: '🇺🇦' },
  newyork: { placeName: 'นิวยอร์ก', country: 'สหรัฐอเมริกา', lat: 41.2, lng: -74.5, flagId: 'usa', flagEmoji: '🇺🇸' },
  siliconvalley: { placeName: 'ซิลิคอนแวลลีย์ / แคลิฟอร์เนีย', country: 'สหรัฐอเมริกา', lat: 37.38, lng: -121.6, flagId: 'usa', flagEmoji: '🇺🇸' },
  losangeles: { placeName: 'ลอสแอนเจลิส / ฮอลลีวูด', country: 'สหรัฐอเมริกา', lat: 34.4, lng: -118.1, flagId: 'usa', flagEmoji: '🇺🇸' },
  seattle: { placeName: 'ซีแอตเทิล', country: 'สหรัฐอเมริกา', lat: 47.4, lng: -121.5, flagId: 'usa', flagEmoji: '🇺🇸' },
  houston: { placeName: 'ฮูสตัน / เคปคานาเวอรัล', country: 'สหรัฐอเมริกา', lat: 30.2, lng: -95.4, flagId: 'usa', flagEmoji: '🇺🇸' },
  chicago: { placeName: 'ชิคาโก', country: 'สหรัฐอเมริกา', lat: 41.8, lng: -88.2, flagId: 'usa', flagEmoji: '🇺🇸' },
  toronto: { placeName: 'โตรอนโต / มอนทรีออล', country: 'แคนาดา', lat: 45.5, lng: -75.7, flagId: 'canada', flagEmoji: '🇨🇦' },
  mexicocity: { placeName: 'เม็กซิโกซิตี', country: 'เม็กซิโก', lat: 19.43, lng: -99.13, flagId: 'colombia', flagEmoji: '🇲🇽' },
  bogota: { placeName: 'โบโกตา', country: 'โคลอมเบีย', lat: 4.71, lng: -74.07, flagId: 'colombia', flagEmoji: '🇨🇴' },
  lima: { placeName: 'ลิมา / กุสโก', country: 'เปรู', lat: -13.16, lng: -72.54, flagId: 'peru', flagEmoji: '🇵🇪' },
  santiago: { placeName: 'ซานติอาโก', country: 'ชิลี', lat: -33.45, lng: -70.66, flagId: 'chile', flagEmoji: '🇨🇱' },
  saopaulo: { placeName: 'เซาเปาลู / ริโอเดจาเนโร', country: 'บราซิล', lat: -22.9, lng: -45.5, flagId: 'brazil', flagEmoji: '🇧🇷' },
  buenosaires: { placeName: 'บัวโนสไอเรส', country: 'อาร์เจนตินา', lat: -34.9, lng: -59.5, flagId: 'argentina', flagEmoji: '🇦🇷' },
  sydney: { placeName: 'ซิดนีย์ / แคนเบอร์รา', country: 'ออสเตรเลีย', lat: -34.8, lng: 149.1, flagId: 'uk', flagEmoji: '🇦🇺' },
} as const satisfies Record<string, WorldPlace>;

export type WorldPlaceKey = keyof typeof WORLD_PLACES;
