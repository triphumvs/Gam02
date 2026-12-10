import type { TriviaQuestion } from '../../types';
import { compileGroupOddOnes, compileMetricTable, compilePairTable } from './compiler';

// ============================================================================
// 6. หนัง ซีรีส์ และดนตรี (entertainment) — +90 ข้อ (รวมเดิม 32 -> ~122 ข้อ)
// ============================================================================
const ENT_DIRECTORS_MOVIES = compilePairTable({
  prefix: 'm-ent-mov',
  category: 'entertainment',
  choicePrompt: (s) => `ภาพยนตร์หรือซีรีส์เรื่อง "${s}" มีผู้กำกับหรือผู้สร้างคือใคร/ค่ายใด?`,
  tfStatement: (s, a) => `ผลงานเรื่อง "${s}" กำกับหรือสร้างโดย ${a}`,
  explain: (p) => `${p.subject} เป็นผลงานของ ${p.answer}`,
  pairs: [
    { subject: 'Inception และ Oppenheimer', answer: 'คริสโตเฟอร์ โนแลน (Christopher Nolan)', difficulty: 'easy' },
    { subject: 'Jurassic Park และ E.T.', answer: 'สตีเวน สปีลเบิร์ก (Steven Spielberg)', difficulty: 'easy' },
    { subject: 'Avatar และ Titanic', answer: 'เจมส์ คาเมรอน (James Cameron)', difficulty: 'easy' },
    { subject: 'Parasite (ชนชั้นปรสิต)', answer: 'บง จุน-โฮ (Bong Joon-ho)', difficulty: 'easy' },
    { subject: 'Spirited Away และ My Neighbor Totoro', answer: 'ฮายาโอะ มิยาซากิ (Studio Ghibli)', difficulty: 'easy' },
    { subject: 'Pulp Fiction และ Kill Bill', answer: 'เควนติน แทแรนติโน', difficulty: 'medium' },
    { subject: 'The Lord of the Rings ไตรภาค', answer: 'ปีเตอร์ แจ็กสัน', difficulty: 'medium' },
    { subject: 'Dune ภาค 1–2', answer: 'เดอนี วีลเนิฟว์ (Denis Villeneuve)', difficulty: 'medium' },
    { subject: 'Toy Story และ Inside Out', answer: 'Pixar Animation Studios', difficulty: 'easy' },
    { subject: 'Frozen และ The Lion King', answer: 'Walt Disney Animation', difficulty: 'easy' },
    { subject: 'Spider-Man: Into the Spider-Verse', answer: 'Sony Pictures Animation', difficulty: 'medium' },
    { subject: 'พี่มาก..พระโขนง และ ฉลาดเกมส์โกง', answer: 'GTH / GDH', difficulty: 'easy' },
    { subject: 'สัปเหร่อ (จักรวาลไทบ้าน)', answer: 'ต้องเต ธิติ ศรีนวล', difficulty: 'easy' },
    { subject: 'หลานม่า (How to Make Millions Before Grandma Dies)', answer: 'พัฒน์ บุญนิธิพัฒน์ (GDH)', difficulty: 'medium' },
    { subject: 'Squid Game (สควิดเกม เล่นลุ้นตาย)', answer: 'ฮวัง ดง-ฮยอก (Netflix)', difficulty: 'easy' },
    { subject: 'Stranger Things', answer: 'สองพี่น้องดัฟเฟอร์ (Duffer Brothers)', difficulty: 'medium' },
    { subject: 'Game of Thrones (ซีรีส์ต้นฉบับ)', answer: 'HBO', difficulty: 'easy' },
    { subject: 'Star Wars ภาคแรก (1977)', answer: 'จอร์จ ลูคัส (George Lucas)', difficulty: 'easy' },
    { subject: 'The Godfather', answer: 'ฟรานซิส ฟอร์ด คอปโปลา', difficulty: 'hard' },
    { subject: 'Your Name (หลับตาฝัน ถึงชื่อเธอ) และ Suzume', answer: 'มาโกโตะ ชินไค', difficulty: 'easy' },
  ],
});

const ENT_MUSIC = compilePairTable({
  prefix: 'm-ent-mus',
  category: 'entertainment',
  choicePrompt: (s) => `เพลงฮิตระดับตำนาน "${s}" เป็นผลงานของศิลปินหรือวงใด?`,
  tfStatement: (s, a) => `เพลง "${s}" ขับร้องโดย ${a}`,
  explain: (p) => `เพลง "${p.subject}" เป็นผลงานของ ${p.answer}`,
  pairs: [
    { subject: 'Bohemian Rhapsody', answer: 'Queen', difficulty: 'easy' },
    { subject: 'Billie Jean และ Thriller', answer: 'Michael Jackson', difficulty: 'easy' },
    { subject: 'Shape of You และ Perfect', answer: 'Ed Sheeran', difficulty: 'easy' },
    { subject: 'Shake It Off และ Cruel Summer', answer: 'Taylor Swift', difficulty: 'easy' },
    { subject: 'Blinding Lights', answer: 'The Weeknd', difficulty: 'easy' },
    { subject: 'Rolling in the Deep และ Someone Like You', answer: 'Adele', difficulty: 'easy' },
    { subject: 'Uptown Funk และ Just the Way You Are', answer: 'Bruno Mars', difficulty: 'easy' },
    { subject: 'Dynamite และ Butter', answer: 'BTS', difficulty: 'easy' },
    { subject: 'DDU-DU DDU-DU และ How You Like That', answer: 'BLACKPINK', difficulty: 'easy' },
    { subject: 'APT. (ร่วมร้องกับ Bruno Mars)', answer: 'ROSÉ (โรเซ่)', difficulty: 'easy' },
    { subject: 'LALISA และ Rockstar', answer: 'LISA (ลิซ่า)', difficulty: 'easy' },
    { subject: 'Let It Be และ Hey Jude', answer: 'The Beatles', difficulty: 'easy' },
    { subject: 'Hotel California', answer: 'Eagles', difficulty: 'medium' },
    { subject: 'Smells Like Teen Spirit', answer: 'Nirvana', difficulty: 'medium' },
    { subject: 'Yellow และ Viva La Vida', answer: 'Coldplay', difficulty: 'easy' },
    { subject: 'แสงสุดท้าย และ เรือเล็กควรออกจากฝั่ง', answer: 'Bodyslam', difficulty: 'easy' },
    { subject: 'คุกเข่า และ ลมเปลี่ยนทิศ', answer: 'Cocktail / Big Ass', difficulty: 'medium' },
    { subject: 'ทรงอย่างแบด (Bad Boy)', answer: 'Paper Planes', difficulty: 'easy' },
    { subject: 'โต๊ะริม และ พิง', answer: 'นนท์ ธนนท์ (NONT TANONT)', difficulty: 'easy' },
    { subject: 'ซมซาน และ ใจสั่งมา', answer: 'Loso (เสก โลโซ)', difficulty: 'easy' },
  ],
});

const ENT_YEARS = compileMetricTable({
  prefix: 'm-ent-yr',
  category: 'entertainment',
  estimatePrompt: (e) => `ภาพยนตร์เรื่อง "${e.label}" เข้าฉายครั้งแรกในปี ค.ศ. ใด?`,
  includeOrder: true,
  orderPromptAsc: 'เรียงปีที่เข้าฉายของภาพยนตร์ดังจาก "เก่าสุด" ไป "ใหม่สุด"',
  orderDescending: false,
  entries: [
    { idKey: 'sw77', label: 'Star Wars: A New Hope', value: 1977, unit: 'ค.ศ.', difficulty: 'medium', min: 1965, max: 2000, step: 1, tolerance: 2, detail: 'Star Wars ภาคแรกเข้าฉายปี 1977' },
    { idKey: 'jp93', label: 'Jurassic Park ภาคแรก', value: 1993, unit: 'ค.ศ.', difficulty: 'medium', min: 1980, max: 2010, step: 1, tolerance: 2, detail: 'Jurassic Park เข้าฉายปี 1993' },
    { idKey: 'hp01', label: 'Harry Potter ภาค 1 (ศิลาอาถรรพ์)', value: 2001, unit: 'ค.ศ.', difficulty: 'easy', min: 1990, max: 2015, step: 1, tolerance: 2, detail: 'Harry Potter ภาคแรกเข้าฉายปี 2001' },
    { idKey: 'av09', label: 'Avatar ภาคแรก', value: 2009, unit: 'ค.ศ.', difficulty: 'easy', min: 1998, max: 2022, step: 1, tolerance: 2, detail: 'Avatar เข้าฉายปี 2009' },
    { idKey: 'froz13', label: 'Frozen (ผจญภัยแดนคำสาปราชินีหิมะ)', value: 2013, unit: 'ค.ศ.', difficulty: 'easy', min: 2003, max: 2024, step: 1, tolerance: 2, detail: 'Frozen เข้าฉายปี 2013' },
    { idKey: 'end19', label: 'Avengers: Endgame', value: 2019, unit: 'ค.ศ.', difficulty: 'easy', min: 2010, max: 2025, step: 1, tolerance: 1, detail: 'Avengers: Endgame เข้าฉายปี 2019' },
    { idKey: 'para19', label: 'Parasite (ชนชั้นปรสิต)', value: 2019, unit: 'ค.ศ.', difficulty: 'medium', min: 2010, max: 2025, step: 1, tolerance: 1, detail: 'Parasite เข้าฉายปี 2019 และคว้าออสการ์ปี 2020' },
    { idKey: 'opp23', label: 'Oppenheimer', value: 2023, unit: 'ค.ศ.', difficulty: 'easy', min: 2015, max: 2026, step: 1, tolerance: 1, detail: 'Oppenheimer เข้าฉายปี 2023' },
  ],
});

// ============================================================================
// 7. เกมและอนิเมะ (games_anime) — +90 ข้อ (รวมเดิม 29 -> ~119 ข้อ)
// ============================================================================
const GA_ANIME = compilePairTable({
  prefix: 'm-ga-ani',
  category: 'games_anime',
  choicePrompt: (s) => `ตัวละครหลัก "${s}" มาจากอนิเมะหรือมังงะเรื่องใด?`,
  tfStatement: (s, a) => `ตัวละคร "${s}" เป็นตัวละครจากเรื่อง ${a}`,
  explain: (p) => `${p.subject} มาจากเรื่อง ${p.answer}`,
  pairs: [
    { subject: 'มังกี้ ดี. ลูฟี่ และ โซโล', answer: 'One Piece', difficulty: 'easy' },
    { subject: 'อุซึมากิ นารูโตะ และ ซาสึเกะ', answer: 'Naruto', difficulty: 'easy' },
    { subject: 'ซุน โกคู และ เบจิต้า', answer: 'Dragon Ball', difficulty: 'easy' },
    { subject: 'คามาโดะ ทันจิโร่ และ เนซึโกะ', answer: 'Demon Slayer (ดาบพิฆาตอสูร)', difficulty: 'easy' },
    { subject: 'โกโจ ซาโตรุ และ อิตาโดริ ยูจิ', answer: 'Jujutsu Kaisen (มหาเวทย์ผนึกมาร)', difficulty: 'easy' },
    { subject: 'เอเรน เยเกอร์ และ รีไวล์', answer: 'Attack on Titan (ผ่าพิภพไททัน)', difficulty: 'easy' },
    { subject: 'เอโดงาวะ โคนัน (คุโด้ ชินอิจิ)', answer: 'ยอดนักสืบจิ๋วโคนัน', difficulty: 'easy' },
    { subject: 'อาเนีย ฟอร์เจอร์ (Anya Forger)', answer: 'SPY x FAMILY', difficulty: 'easy' },
    { subject: 'ยางามิ ไลท์ และ แอล (L)', answer: 'Death Note', difficulty: 'easy' },
    { subject: 'เดกุ (มิโดริยะ อิซึคุ) และ ออลไมท์', answer: 'My Hero Academia', difficulty: 'easy' },
    { subject: 'กอร์น ฟรีคส์ และ คิรัวร์ โซลดิ๊ก', answer: 'Hunter x Hunter', difficulty: 'medium' },
    { subject: 'เอ็ดเวิร์ด เอลริค (นักเล่นแร่แปรธาตุเหล็กไหล)', answer: 'Fullmetal Alchemist', difficulty: 'medium' },
    { subject: 'คุโรซากิ อิจิโกะ', answer: 'Bleach (เทพมรณะ)', difficulty: 'medium' },
    { subject: 'ไซตามะ (ฮีโร่หมัดเดียวจอด)', answer: 'One-Punch Man', difficulty: 'easy' },
    { subject: 'เด็นจิ และ โปจิตะ', answer: 'Chainsaw Man', difficulty: 'medium' },
    { subject: 'ฟรีเรน (เอลฟ์จอมเวทพันปี)', answer: 'Frieren: Beyond Journey’s End', difficulty: 'medium' },
    { subject: 'ฮินาตะ โชโย และ คาเงยามะ โทบิโอะ', answer: 'Haikyuu!! (ไฮคิว!!)', difficulty: 'medium' },
    { subject: 'ซากุรางิ ฮานามิจิ', answer: 'Slam Dunk', difficulty: 'medium' },
    { subject: 'คิริโตะ และ อาสึนะ', answer: 'Sword Art Online', difficulty: 'medium' },
    { subject: 'โจทาโร่ คูโจ และ ดีโอ (DIO)', answer: 'JoJo’s Bizarre Adventure', difficulty: 'medium' },
    { subject: 'ซุบารุ นัตสึกิ และ เรม', answer: 'Re:Zero', difficulty: 'hard' },
    { subject: 'ลูลูช แลมเพอร์รูจ', answer: 'Code Geass', difficulty: 'hard' },
  ],
});

const GA_GAMES = compilePairTable({
  prefix: 'm-ga-gam',
  category: 'games_anime',
  choicePrompt: (s) => `เกมชื่อดัง "${s}" พัฒนาหรือจัดจำหน่ายโดยค่ายเกมใด?`,
  tfStatement: (s, a) => `เกม "${s}" พัฒนาโดยค่าย ${a}`,
  explain: (p) => `${p.subject} พัฒนาโดย ${p.answer}`,
  pairs: [
    { subject: 'League of Legends และ Valorant', answer: 'Riot Games', difficulty: 'easy' },
    { subject: 'Dota 2 และ Counter-Strike 2', answer: 'Valve', difficulty: 'easy' },
    { subject: 'Grand Theft Auto V และ Red Dead Redemption 2', answer: 'Rockstar Games', difficulty: 'easy' },
    { subject: 'Elden Ring และ Dark Souls', answer: 'FromSoftware', difficulty: 'easy' },
    { subject: 'Genshin Impact และ Honkai: Star Rail', answer: 'HoYoverse (miHoYo)', difficulty: 'easy' },
    { subject: 'Fortnite', answer: 'Epic Games', difficulty: 'easy' },
    { subject: 'Minecraft', answer: 'Mojang Studios (Microsoft)', difficulty: 'easy' },
    { subject: 'The Legend of Zelda: Tears of the Kingdom', answer: 'Nintendo', difficulty: 'easy' },
    { subject: 'Resident Evil และ Monster Hunter', answer: 'Capcom', difficulty: 'easy' },
    { subject: 'Final Fantasy และ Dragon Quest', answer: 'Square Enix', difficulty: 'easy' },
    { subject: 'The Witcher 3 และ Cyberpunk 2077', answer: 'CD Projekt Red', difficulty: 'medium' },
    { subject: 'Baldur’s Gate 3', answer: 'Larian Studios', difficulty: 'medium' },
    { subject: 'God of War (2018 / Ragnarök)', answer: 'Santa Monica Studio (Sony)', difficulty: 'medium' },
    { subject: 'The Last of Us และ Uncharted', answer: 'Naughty Dog', difficulty: 'medium' },
    { subject: 'Overwatch และ World of Warcraft', answer: 'Blizzard Entertainment', difficulty: 'easy' },
    { subject: 'RoV (Arena of Valor) เวอร์ชันพัฒนาหลัก', answer: 'TiMi Studio Group (Tencent)', difficulty: 'medium' },
    { subject: 'Stardew Valley', answer: 'ConcernedApe (Eric Barone)', difficulty: 'hard' },
    { subject: 'Persona 5 และ Metaphor: ReFantazio', answer: 'Atlus', difficulty: 'hard' },
    { subject: 'Sonic the Hedgehog และ Like a Dragon (Yakuza)', answer: 'SEGA', difficulty: 'medium' },
    { subject: 'Tekken 8', answer: 'Bandai Namco', difficulty: 'medium' },
  ],
});

const GA_ODD = compileGroupOddOnes({
  prefix: 'm-ga-odd',
  category: 'games_anime',
  prompt: (g) => `ข้อใด "ไม่เข้าพวก" กับกลุ่ม "${g}"?`,
  explain: (out, og, mg) => `"${out}" เป็น ${og} ไม่ใช่ ${mg}`,
  perGroup: 2,
  groups: [
    { groupName: 'เกมแนว MOBA (ตีป้อม 5v5)', items: ['RoV', 'League of Legends', 'Dota 2', 'Mobile Legends'], difficulty: 'easy' },
    { groupName: 'เกมแนว FPS ยิงมุมมองบุคคลที่หนึ่ง', items: ['Valorant', 'Counter-Strike 2', 'Apex Legends', 'Call of Duty'], difficulty: 'easy' },
    { groupName: 'อนิเมะแนวกีฬา', items: ['Haikyuu!!', 'Slam Dunk', 'Blue Lock', 'Kuroko no Basket'], difficulty: 'easy' },
  ],
});

// ============================================================================
// 8. ประวัติศาสตร์และโลก (history_geo) — +80 ข้อ (รวมเดิม 48 -> ~128 ข้อ)
// ============================================================================
const HG_EVENTS = compilePairTable({
  prefix: 'm-hg-ev',
  category: 'history_geo',
  choicePrompt: (s) => `ในประวัติศาสตร์โลก "${s}" เกี่ยวข้องกับบุคคลหรืออาณาจักรใด?`,
  tfStatement: (s, a) => `ในประวัติศาสตร์ "${s}" คือ "${a}"`,
  explain: (p) => `${p.subject}: ${p.answer}`,
  pairs: [
    { subject: 'จักรพรรดิผู้รวมแผ่นดินจีนเป็นหนึ่งเดียวและสร้างกองทัพทหารดินเผา', answer: 'จิ๋นซีฮ่องเต้', difficulty: 'easy' },
    { subject: 'ผู้นำจักรวรรดิมองโกลผู้พิชิตดินแดนกว้างใหญ่ที่สุดในประวัติศาสตร์', answer: 'เจงกิส ข่าน', difficulty: 'easy' },
    { subject: 'แม่ทัพและจักรพรรดิฝรั่งเศสผู้แพ้ในยุทธการวอเตอร์ลู', answer: 'นโปเลียน โบนาปาร์ต', difficulty: 'easy' },
    { subject: 'ประธานาธิบดีสหรัฐอเมริกาคนแรก', answer: 'จอร์จ วอชิงตัน', difficulty: 'easy' },
    { subject: 'ประธานาธิบดีสหรัฐฯ ผู้ประกาศเลิกทาสในสมัยสงครามกลางเมือง', answer: 'อับราฮัม ลินคอล์น', difficulty: 'easy' },
    { subject: 'มหาบุรุษผู้นำการเรียกร้องเอกราชอินเดียด้วยหลักอหิงสา', answer: 'มหาตมะ คานธี', difficulty: 'easy' },
    { subject: 'ผู้นำการต่อต้านการแบ่งแยกสีผิวและอดีตประธานาธิบดีแอฟริกาใต้', answer: 'เนลสัน แมนเดลา', difficulty: 'easy' },
    { subject: 'นักเดินเรือชาวอิตาลีที่แล่นเรือถึงทวีปอเมริกาในปี ค.ศ. 1492', answer: 'คริสโตเฟอร์ โคลัมบัส', difficulty: 'easy' },
    { subject: 'นักเดินเรือผู้นำคณะสำรวจเดินเรือรอบโลกสำเร็จครั้งแรก', answer: 'เฟอร์ดินานด์ มาเจลลัน', difficulty: 'medium' },
    { subject: 'ผู้ประดิษฐ์แท่นพิมพ์แบบเรียงตัวอักษรในยุโรปยุคกลาง', answer: 'โยฮันเนส กูเทนเบิร์ก', difficulty: 'medium' },
    { subject: 'อาณาจักรโบราณในอเมริกาใต้ผู้สร้างนครมาชูปิกชู', answer: 'อาณาจักรอินคา', difficulty: 'easy' },
    { subject: 'อารยธรรมโบราณในเมโสโปเตเมียผู้คิดค้นอักษรลิ่ม (Cuneiform)', answer: 'ชาวสุเมเรียน', difficulty: 'hard' },
    { subject: 'อารยธรรมโบราณในเม็กซิโกผู้สร้างพีระมิดชิเชนอิตซาและปฏิทินแม่นยำ', answer: 'อารยธรรมมายา', difficulty: 'medium' },
    { subject: 'ราชินีองค์สุดท้ายแห่งราชวงศ์ปโตเลมีของอียิปต์โบราณ', answer: 'พระนางคลีโอพัตราที่ 7', difficulty: 'easy' },
    { subject: 'กษัตริย์นักรบแห่งมาซิโดเนียผู้พิชิตเปอร์เซียและขยายดินแดนถึงอินเดีย', answer: 'พระเจ้าอเล็กซานเดอร์มหาราช', difficulty: 'medium' },
    { subject: 'นายกรัฐมนตรีอังกฤษในช่วงสงครามโลกครั้งที่ 2', answer: 'วินสตัน เชอร์ชิลล์', difficulty: 'medium' },
    { subject: 'สุภาพสตรีผู้บุกเบิกวิชาการพยาบาลสมัยใหม่ ("สุภาพสตรีแห่งดวงประทีป")', answer: 'ฟลอเรนซ์ ไนติงเกล', difficulty: 'medium' },
    { subject: 'นักวิทยาศาสตร์หญิงคนแรกที่ได้รางวัลโนเบล 2 สาขา (ฟิสิกส์และเคมี)', answer: 'มารี กูรี (Marie Curie)', difficulty: 'easy' },
    { subject: 'เส้นทางการค้าโบราณที่เชื่อมจีนกับยุโรปผ่านเอเชียกลาง', answer: 'เส้นทางสายไหม (Silk Road)', difficulty: 'easy' },
    { subject: 'กำแพงที่ถูกทุบทำลายในวันที่ 9 พฤศจิกายน 1989 เป็นสัญลักษณ์สิ้นสุดสงครามเย็น', answer: 'กำแพงเบอร์ลิน', difficulty: 'easy' },
  ],
});

const HG_YEARS = compileMetricTable({
  prefix: 'm-hg-yr',
  category: 'history_geo',
  estimatePrompt: (e) => `เหตุการณ์ประวัติศาสตร์ "${e.label}" เกิดขึ้นในปี ค.ศ. ใด?`,
  includeOrder: true,
  orderPromptAsc: 'เรียงลำดับเหตุการณ์ประวัติศาสตร์โลกจาก "เก่าสุด" ไป "ใหม่สุด"',
  orderDescending: false,
  entries: [
    { idKey: 'columbus', label: 'โคลัมบัสเดินทางถึงทวีปอเมริกา', value: 1492, unit: 'ค.ศ.', difficulty: 'medium', min: 1400, max: 1600, step: 1, tolerance: 10, detail: 'คริสโตเฟอร์ โคลัมบัส เดินทางถึงแคริบเบียนปี 1492' },
    { idKey: 'usind', label: 'สหรัฐอเมริกาประกาศอิสรภาพ', value: 1776, unit: 'ค.ศ.', difficulty: 'medium', min: 1700, max: 1850, step: 1, tolerance: 8, detail: 'ประกาศอิสรภาพวันที่ 4 กรกฎาคม ค.ศ. 1776' },
    { idKey: 'frenchrev', label: 'การปฏิวัติฝรั่งเศส (ทลายคุกบาสตีย์)', value: 1789, unit: 'ค.ศ.', difficulty: 'hard', min: 1720, max: 1860, step: 1, tolerance: 8, detail: 'การปฏิวัติฝรั่งเศสเริ่มขึ้นปี 1789' },
    { idKey: 'ww1', label: 'สงครามโลกครั้งที่ 1 เริ่มต้นขึ้น', value: 1914, unit: 'ค.ศ.', difficulty: 'easy', min: 1890, max: 1950, step: 1, tolerance: 3, detail: 'สงครามโลกครั้งที่ 1 เกิดขึ้นช่วง ค.ศ. 1914–1918' },
    { idKey: 'ww2start', label: 'สงครามโลกครั้งที่ 2 เริ่มต้นขึ้น', value: 1939, unit: 'ค.ศ.', difficulty: 'easy', min: 1915, max: 1965, step: 1, tolerance: 3, detail: 'สงครามโลกครั้งที่ 2 เกิดขึ้นช่วง ค.ศ. 1939–1945' },
    { idKey: 'ww2end', label: 'สงครามโลกครั้งที่ 2 สิ้นสุดลงและก่อตั้ง UN', value: 1945, unit: 'ค.ศ.', difficulty: 'easy', min: 1920, max: 1975, step: 1, tolerance: 3, detail: 'สิ้นสุดสงครามโลกครั้งที่ 2 ในปี ค.ศ. 1945' },
    { idKey: 'berlin89', label: 'การทลายกำแพงเบอร์ลิน', value: 1989, unit: 'ค.ศ.', difficulty: 'medium', min: 1965, max: 2010, step: 1, tolerance: 3, detail: 'กำแพงเบอร์ลินล่มสลายในเดือนพฤศจิกายน ค.ศ. 1989' },
    { idKey: 'hk97', label: 'สหราชอาณาจักรส่งมอบเกาะฮ่องกงคืนแก่จีน', value: 1997, unit: 'ค.ศ.', difficulty: 'medium', min: 1975, max: 2015, step: 1, tolerance: 2, detail: 'ฮ่องกงกลับคืนสู่จีนเมื่อวันที่ 1 กรกฎาคม ค.ศ. 1997' },
  ],
});

const HG_RIVERS_MOUNTAINS = compilePairTable({
  prefix: 'm-hg-geo',
  category: 'history_geo',
  choicePrompt: (s) => `ภูมิศาสตร์สำคัญ "${s}" ตั้งอยู่ในทวีปใด?`,
  tfStatement: (s, a) => `${s} ตั้งอยู่ใน${a}`,
  explain: (p) => `${p.subject} ตั้งอยู่ใน${p.answer}`,
  pairs: [
    { subject: 'ทะเลทรายซาฮารา', answer: 'ทวีปแอฟริกา', difficulty: 'easy' },
    { subject: 'ป่าฝนแอมะซอน', answer: 'ทวีปอเมริกาใต้', difficulty: 'easy' },
    { subject: 'เทือกเขาหิมาลัย', answer: 'ทวีปเอเชีย', difficulty: 'easy' },
    { subject: 'เทือกเขาแอลป์ (Alps)', answer: 'ทวีปยุโรป', difficulty: 'easy' },
    { subject: 'เทือกเขาร็อกกี (Rocky Mountains)', answer: 'ทวีปอเมริกาเหนือ', difficulty: 'medium' },
    { subject: 'แม่น้ำดานูบ (Danube)', answer: 'ทวีปยุโรป', difficulty: 'medium' },
    { subject: 'แม่น้ำมิสซิสซิปปี', answer: 'ทวีปอเมริกาเหนือ', difficulty: 'easy' },
    { subject: 'ทะเลทรายโกบี (Gobi Desert)', answer: 'ทวีปเอเชีย', difficulty: 'medium' },
    { subject: 'ภูเขาไฟคิลิมันจาโร', answer: 'ทวีปแอฟริกา', difficulty: 'medium' },
    { subject: 'เกรตแบร์ริเออร์รีฟ (Great Barrier Reef)', answer: 'ทวีปออสเตรเลีย/โอเชียเนีย', difficulty: 'easy' },
    { subject: 'แม่น้ำคองโก', answer: 'ทวีปแอฟริกา', difficulty: 'medium' },
    { subject: 'แม่น้ำไรน์ (Rhine)', answer: 'ทวีปยุโรป', difficulty: 'hard' },
    { subject: 'ที่ราบสูงทิเบต ("หลังคาโลก")', answer: 'ทวีปเอเชีย', difficulty: 'easy' },
    { subject: 'ทะเลทรายอาตากามา (แห้งแล้งที่สุดในโลก)', answer: 'ทวีปอเมริกาใต้', difficulty: 'hard' },
    { subject: 'เทือกเขาคอเคซัส', answer: 'ทวีปยุโรป/เอเชีย', difficulty: 'hard' },
  ],
});

// ============================================================================
// 9. กีฬาและโอลิมปิก (sports) — +92 ข้อ (รวมเดิม 25 -> ~117 ข้อ)
// ============================================================================
const SPT_LEGENDS = compilePairTable({
  prefix: 'm-sp-leg',
  category: 'sports',
  choicePrompt: (s) => `นักกีฬาระดับตำนาน "${s}" มีชื่อเสียงในกีฬาประเภทใด?`,
  tfStatement: (s, a) => `นักกีฬา "${s}" เป็นยอดฝีมือในกีฬา${a}`,
  explain: (p) => `${p.subject} เป็นนักกีฬา${p.answer}ระดับโลก`,
  pairs: [
    { subject: 'ลิโอเนล เมสซี (Lionel Messi)', answer: 'ฟุตบอล', difficulty: 'easy' },
    { subject: 'คริสเตียโน โรนัลโด (Cristiano Ronaldo)', answer: 'ฟุตบอล', difficulty: 'easy' },
    { subject: 'ไมเคิล จอร์แดน และ เลอบรอน เจมส์', answer: 'บาสเกตบอล', difficulty: 'easy' },
    { subject: 'ยูเซน โบลต์ (Usain Bolt)', answer: 'กรีฑา (วิ่งระยะสั้น)', difficulty: 'easy' },
    { subject: 'ไมเคิล เฟลป์ส (Michael Phelps)', answer: 'ว่ายน้ำ', difficulty: 'easy' },
    { subject: 'โรเจอร์ เฟเดอเรอร์ และ ราฟาเอล นาดาล', answer: 'เทนนิส', difficulty: 'easy' },
    { subject: 'โนวัค ยอโควิช (Novak Djokovic)', answer: 'เทนนิส', difficulty: 'easy' },
    { subject: 'ไทเกอร์ วูดส์ (Tiger Woods)', answer: 'กอล์ฟ', difficulty: 'easy' },
    { subject: 'ลูอิส แฮมิลตัน และ แม็กซ์ เวอร์สแตปเพน', answer: 'รถสูตรหนึ่ง (Formula 1)', difficulty: 'easy' },
    { subject: 'มูฮัมหมัด อาลี และ แมนนี ปาเกียว', answer: 'มวยสากล', difficulty: 'easy' },
    { subject: 'บัวขาว บัญชาเมฆ และ รถถัง จิตรเมืองนนท์', answer: 'มวยไทย', difficulty: 'easy' },
    { subject: 'น้องเทนนิส พาณิภัค วงศ์พัฒนกิจ', answer: 'เทควันโด', difficulty: 'easy' },
    { subject: 'วิว กุลวุฒิ วิทิตศานต์ และ เมย์ รัชนก', answer: 'แบดมินตัน', difficulty: 'easy' },
    { subject: 'โปรจีน อาฒยา ฐิติกุล และ โปรเม เอรียา', answer: 'กอล์ฟ', difficulty: 'easy' },
    { subject: 'โชเฮ โอทานิ (Shohei Ohtani)', answer: 'เบสบอล', difficulty: 'medium' },
    { subject: 'ซีโมน ไบลส์ (Simone Biles)', answer: 'ยิมนาสติก', difficulty: 'medium' },
    { subject: 'รอนนี โอซัลลิแวน (Ronnie O’Sullivan)', answer: 'สนุกเกอร์', difficulty: 'medium' },
    { subject: 'มาร์ก มาร์เกซ และ วาเลนติโน รอสซี', answer: 'แข่งรถจักรยานยนต์ (MotoGP)', difficulty: 'medium' },
    { subject: 'ชนาธิป สรงกระสินธ์ และ ปิยะพงษ์ ผิวอ่อน', answer: 'ฟุตบอล', difficulty: 'easy' },
    { subject: 'ปลื้มจิตร์ ถินขาว และ ชัชชุอร โมกศรี', answer: 'วอลเลย์บอล', difficulty: 'easy' },
    { subject: 'แม็กนัส คาร์ลเซน (Magnus Carlsen)', answer: 'หมากรุกสากล', difficulty: 'medium' },
    { subject: 'อาร์ม็อง ดูพลานติส (Mondo Duplantis)', answer: 'กรีฑา (กระโดดค้ำถ่อ)', difficulty: 'hard' },
  ],
});

const SPT_RULES = compilePairTable({
  prefix: 'm-sp-rul',
  category: 'sports',
  choicePrompt: (s) => `ในกติกาและศัพท์กีฬา "${s}" ตรงกับข้อใด?`,
  tfStatement: (s, a) => `ในวงการกีฬา "${s}" หมายถึง "${a}"`,
  explain: (p) => `${p.subject}: ${p.answer}`,
  pairs: [
    { subject: 'จำนวนผู้เล่นฟุตบอลตัวจริงในสนามต่อ 1 ทีม', answer: '11 คน', difficulty: 'easy', distractors: ['9 คน', '10 คน', '12 คน'] },
    { subject: 'จำนวนผู้เล่นบาสเกตบอลในสนามต่อ 1 ทีม', answer: '5 คน', difficulty: 'easy', distractors: ['6 คน', '7 คน', '4 คน'] },
    { subject: 'จำนวนผู้เล่นวอลเลย์บอลในสนามต่อ 1 ทีม', answer: '6 คน', difficulty: 'easy', distractors: ['5 คน', '7 คน', '8 คน'] },
    { subject: 'คะแนนสูงสุดของการโยนโบว์ลิ่งเพอร์เฟกต์เกม (12 สไตรก์ติด)', answer: '300 คะแนน', difficulty: 'medium', distractors: ['200 คะแนน', '250 คะแนน', '360 คะแนน'] },
    { subject: 'การยิงประตู 3 ลูกโดยผู้เล่นคนเดียวในฟุตบอล 1 นัด', answer: 'แฮตทริก (Hat-trick)', difficulty: 'easy', distractors: ['ออฟไซด์ (Offside)', 'ฟรีคิก (Free kick)', 'โอเวอร์เฮดคิก'] },
    { subject: 'คะแนน 0 ในกีฬาเทนนิสเรียกเป็นภาษาอังกฤษว่าอะไร', answer: 'Love (เลิฟ)', difficulty: 'medium', distractors: ['Deuce (ดิวซ์)', 'Ace (เอซ)', 'Fault (ฟอลต์)'] },
    { subject: 'การตีลูกกอล์ฟลงหลุมในช็อตเดียวจากแท่นทีออฟ', answer: 'Hole-in-One', difficulty: 'easy', distractors: ['Birdie (เบอร์ดี้)', 'Eagle (อีเกิล)', 'Bogey (โบกี้)'] },
    { subject: 'ประเทศที่คว้าแชมป์ฟุตบอลโลกชายมากที่สุด (5 สมัย)', answer: 'บราซิล', difficulty: 'easy', distractors: ['เยอรมนี', 'อิตาลี', 'อาร์เจนตินา'] },
    { subject: 'สโมสรฟุตบอลที่คว้าแชมป์ UEFA Champions League มากที่สุด', answer: 'เรอัล มาดริด', difficulty: 'easy', distractors: ['เอซี มิลาน', 'ลิเวอร์พูล', 'บาเยิร์น มิวนิก'] },
    { subject: 'สีห่วงโอลิมปิกทั้ง 5 ห่วง (แทน 5 ทวีป)', answer: 'น้ำเงิน เหลือง ดำ เขียว แดง', difficulty: 'medium', distractors: ['น้ำเงิน ส้ม ดำ เขียว แดง', 'ม่วง เหลือง ดำ เขียว แดง', 'น้ำเงิน เหลือง ขาว เขียว แดง'] },
    { subject: 'แต้มชนะต่อ 1 เกมในแบดมินตันมาตรฐาน (กรณีไม่ดิวซ์)', answer: '21 แต้ม', difficulty: 'easy', distractors: ['15 แต้ม', '25 แต้ม', '11 แต้ม'] },
    { subject: 'แต้มชนะต่อ 1 เซตในวอลเลย์บอล (เซต 1–4 กรณีไม่ดิวซ์)', answer: '25 แต้ม', difficulty: 'easy', distractors: ['21 แต้ม', '15 แต้ม', '30 แต้ม'] },
    { subject: 'เมืองเจ้าภาพกีฬาโอลิมปิกฤดูร้อน 2024', answer: 'ปารีส (ฝรั่งเศส)', difficulty: 'easy', distractors: ['ลอนดอน (อังกฤษ)', 'โตเกียว (ญี่ปุ่น)', 'โรม (อิตาลี)'] },
    { subject: 'เมืองเจ้าภาพกีฬาโอลิมปิกฤดูร้อน 2028', answer: 'ลอสแอนเจลิส (สหรัฐฯ)', difficulty: 'medium', distractors: ['บริสเบน (ออสเตรเลีย)', 'นิวยอร์ก (สหรัฐฯ)', 'โทรอนโต (แคนาดา)'] },
    { subject: 'กีฬาโอลิมปิกฤดูร้อนจัดขึ้นทุกๆ กี่ปี', answer: 'ทุก 4 ปี', difficulty: 'easy', distractors: ['ทุก 2 ปี', 'ทุก 3 ปี', 'ทุก 5 ปี'] },
    { subject: 'การแข่งขันจักรยานทางไกลที่มีชื่อเสียงที่สุดในโลกของฝรั่งเศส', answer: 'ตูร์เดอฟรองซ์ (Tour de France)', difficulty: 'medium', distractors: ['จิโร ดิตาเลีย', 'บูเอลตา อา เอสปันญา', 'ปารีส-รูเบซ์'] },
    { subject: 'ตำแหน่งตัวรับอิสระในวอลเลย์บอลที่ใส่เสื้อต่างสีกับเพื่อนร่วมทีม', answer: 'ลิเบอโร (Libero)', difficulty: 'medium', distractors: ['เซตเตอร์ (Setter)', 'มิเดิลบล็อกเกอร์', 'สไปเกอร์ (Spiker)'] },
    { subject: 'การโยนลูกบาสเกตบอลลงห่วงจากนอกเส้นโค้งไกลได้กี่คะแนน', answer: '3 คะแนน', difficulty: 'easy', distractors: ['2 คะแนน', '4 คะแนน', '1 คะแนน'] },
  ],
});

const SPT_EST = compileMetricTable({
  prefix: 'm-sp-est',
  category: 'sports',
  estimatePrompt: (e) => `สถิติกีฬา "${e.label}" มีตัวเลขอยู่ที่เท่าไร?`,
  includeOrder: false,
  entries: [
    { idKey: 'golf18', label: 'จำนวนหลุมมาตรฐานในการออกรอบกอล์ฟ 1 รอบ', value: 18, unit: 'หลุม', difficulty: 'easy', min: 6, max: 36, step: 1, tolerance: 1, detail: 'สนามกอล์ฟมาตรฐานมี 18 หลุม' },
    { idKey: 'phelps23', label: 'จำนวนเหรียญทองโอลิมปิกตลอดอาชีพของ ไมเคิล เฟลป์ส', value: 23, unit: 'เหรียญทอง', difficulty: 'hard', min: 8, max: 40, step: 1, tolerance: 3, detail: 'ไมเคิล เฟลป์ส คว้า 23 เหรียญทอง (รวม 28 เหรียญ) สูงสุดในประวัติศาสตร์โอลิมปิก' },
    { idKey: 'nba48', label: 'เวลาแข่งขันปกติของบาสเกตบอล NBA (4 ควอเตอร์รวมกัน)', value: 48, unit: 'นาที', difficulty: 'medium', min: 24, max: 80, step: 2, tolerance: 4, detail: 'NBA แข่ง 4 ควอเตอร์ ควอเตอร์ละ 12 นาที รวม 48 นาที' },
    { idKey: 'snooker147', label: 'แต้มสูงสุดในการเข้าเบรกครั้งเดียวของสนุกเกอร์ (Maximum Break)', value: 147, unit: 'แต้ม', difficulty: 'medium', min: 80, max: 200, step: 1, tolerance: 8, detail: 'แดง 15 ลูกคู่ดำ 15 ครั้ง + สีครบ 6 ลูก = 147 แต้ม' },
    { idKey: 'wc32', label: 'จำนวนทีมชาติที่เข้าแข่งรอบสุดท้ายฟุตบอลโลก 2026 (รูปแบบใหม่)', value: 48, unit: 'ทีม', difficulty: 'hard', min: 16, max: 64, step: 2, tolerance: 4, detail: 'ฟุตบอลโลก 2026 ขยายจาก 32 ทีมเป็น 48 ทีมครั้งแรก' },
    { idKey: 'muay5', label: 'จำนวนยกมาตรฐานของมวยไทยเวทีมาตรฐาน (เช่น ราชดำเนิน/ลุมพินี)', value: 5, unit: 'ยก', difficulty: 'easy', min: 2, max: 12, step: 1, tolerance: 1, detail: 'มวยไทยเวทีมาตรฐานชกกัน 5 ยก ยกละ 3 นาที' },
  ],
});

const SPT_ODD = compileGroupOddOnes({
  prefix: 'm-sp-odd',
  category: 'sports',
  prompt: (g) => `ข้อใด "ไม่ใช่" ${g}?`,
  explain: (out, og, mg) => `"${out}" เป็น ${og} ไม่ใช่ ${mg}`,
  perGroup: 2,
  groups: [
    { groupName: 'สโมสรฟุตบอลพรีเมียร์ลีกอังกฤษ', items: ['ลิเวอร์พูล', 'แมนเชสเตอร์ ยูไนเต็ด', 'อาร์เซนอล', 'เชลซี'], difficulty: 'easy' },
    { groupName: 'ศิลปะการต่อสู้', items: ['มวยไทย', 'เทควันโด', 'ยูโด', 'คาราเต้'], difficulty: 'easy' },
    { groupName: 'กีฬาทางน้ำ', items: ['ว่ายน้ำ', 'กระโดดน้ำ', 'โปโลน้ำ', 'พายเรือแคนู'], difficulty: 'easy' },
  ],
});

// ============================================================================
// 10. สัตว์โลกและธรรมชาติ (nature) — +90 ข้อ (รวมเดิม 31 -> ~121 ข้อ)
// ============================================================================
const NAT_ANIMALS = compilePairTable({
  prefix: 'm-nat-ani',
  category: 'nature',
  choicePrompt: (s) => `สัตว์หรือพืชในธรรมชาติข้อใดตรงกับลักษณะ "${s}"?`,
  tfStatement: (s, a) => `สิ่งมีชีวิตที่มีลักษณะ "${s}" คือ "${a}"`,
  explain: (p) => `${p.subject}: ${p.answer}`,
  pairs: [
    { subject: 'สัตว์บกที่มีความสูงที่สุดในโลก (คอยาวกว่า 2 เมตร)', answer: 'ยีราฟ', difficulty: 'easy' },
    { subject: 'สัตว์บกที่มีขนาดใหญ่และหนักที่สุดในโลก', answer: 'ช้างแอฟริกา', difficulty: 'easy' },
    { subject: 'สัตว์เลี้ยงลูกด้วยนมชนิดเดียวที่บินได้อย่างแท้จริง', answer: 'ค้างคาว', difficulty: 'easy' },
    { subject: 'สัตว์เลี้ยงลูกด้วยนมในออสเตรเลียที่ออกลูกเป็นไข่และมีปากคล้ายเป็ด', answer: 'ตุ่นปากเป็ด (Platypus)', difficulty: 'easy' },
    { subject: 'สัตว์ทะเลที่มี 3 หัวใจและเลือดสีน้ำเงิน', answer: 'หมึกยักษ์ (Octopus)', difficulty: 'medium' },
    { subject: 'สัตว์ที่มีกระเป๋าหน้าท้องและกินใบยูคาลิปตัสเป็นอาหารหลัก', answer: 'โคอาลา', difficulty: 'easy' },
    { subject: 'สัตว์ที่มีลักษณะคล้ายหนูตัวใหญ่ที่สุดในโลกและเป็นมิตรกับทุกสัตว์', answer: 'คาปิบารา', difficulty: 'easy' },
    { subject: 'นกที่มีขนาดใหญ่ที่สุดในโลกและวิ่งได้เร็วถึง 70 กม./ชม.', answer: 'นกกระจอกเทศ', difficulty: 'easy' },
    { subject: 'นกที่มีขนาดเล็กที่สุดในโลกและสามารถบินถอยหลังได้', answer: 'นกฮัมมิงเบิร์ด', difficulty: 'medium' },
    { subject: 'สัตว์เลื้อยคลานที่เปลี่ยนสีผิวได้และกลอกตาแยกกันสองข้างได้', answer: 'กิ้งก่าคาเมเลียน', difficulty: 'easy' },
    { subject: 'กิ้งก่าขนาดใหญ่ที่สุดในโลกที่อาศัยอยู่ในอินโดนีเซีย', answer: 'มังกรโคโมโด', difficulty: 'medium' },
    { subject: 'สัตว์ทะเลที่ "ตัวผู้" เป็นฝ่ายอุ้มท้องและคลอดลูก', answer: 'ม้าน้ำ (Seahorse)', difficulty: 'medium' },
    { subject: 'สัตว์ที่เคลื่อนไหวช้าที่สุดชนิดหนึ่งบนต้นไม้ในป่าอเมริกากลาง/ใต้', answer: 'สลอธ (Sloth)', difficulty: 'easy' },
    { subject: 'ปลาที่มีขนาดใหญ่ที่สุดในโลกแต่กินแพลงก์ตอนเป็นอาหาร', answer: 'ฉลามวาฬ (Whale Shark)', difficulty: 'easy' },
    { subject: 'สัตว์นักล่าขนาดใหญ่ที่สุดในตระกูลแมว', answer: 'เสือโคร่งไซบีเรีย', difficulty: 'medium' },
    { subject: 'แมลงที่สามารถยกน้ำหนักได้มากกว่าตัวมันเองหลายสิบเท่าและอยู่เป็นสังคม', answer: 'มด', difficulty: 'easy' },
    { subject: 'สัตว์ที่มีอายุยืนยาวที่สุดชนิดหนึ่งของโลก (บางตัวเกิน 150–190 ปี)', answer: 'เต่ายักษ์กาลาปาโกส/เซเชลส์', difficulty: 'medium' },
    { subject: 'สัตว์ประจำชาติของจีนที่กินไผ่เป็นอาหารหลักวันละหลายสิบกิโลกรัม', answer: 'แพนด้ายักษ์', difficulty: 'easy' },
    { subject: 'หมีสีขาวผู้ล่าแห่งขั้วโลกเหนือที่มีผิวหนังใต้ขนเป็นสีดำ', answer: 'หมีขั้วโลก', difficulty: 'easy' },
    { subject: 'สัตว์ครึ่งบกครึ่งน้ำที่เริ่มชีวิตเป็นลูกอ๊อดหายใจด้วยเหงือก', answer: 'กบ', difficulty: 'easy' },
    { subject: 'พืชกินแมลงที่มีใบคล้ายกรรไกรหุบจับแมลงเมื่อถูกสัมผัส', answer: 'ต้นกาบหอยแครง', difficulty: 'medium' },
    { subject: 'ดอกไม้ที่มีขนาดใหญ่ที่สุดในโลก (เส้นผ่านศูนย์กลางได้เกือบ 1 เมตร)', answer: 'ดอกบัวผุด (Rafflesia)', difficulty: 'medium' },
    { subject: 'ต้นไม้ที่สูงที่สุดในโลกในแคลิฟอร์เนีย (สูงกว่า 115 เมตร)', answer: 'ต้นเรดวูด (Coast Redwood)', difficulty: 'hard' },
    { subject: 'ก๊าซที่พืชดูดซับเข้าไปใช้ในการสังเคราะห์ด้วยแสง', answer: 'คาร์บอนไดออกไซด์ (CO₂)', difficulty: 'easy' },
  ],
});

const NAT_HABITATS = compilePairTable({
  prefix: 'm-nat-hab',
  category: 'nature',
  choicePrompt: (s) => `สัตว์ป่าเฉพาะถิ่น "${s}" พบตามธรรมชาติในภูมิภาคหรือประเทศใด?`,
  tfStatement: (s, a) => `สัตว์เฉพาะถิ่น "${s}" พบตามธรรมชาติใน${a}`,
  explain: (p) => `${p.subject} มีถิ่นกำเนิดตามธรรมชาติใน${p.answer}`,
  pairs: [
    { subject: 'จิงโจ้และวอมแบต', answer: 'ออสเตรเลีย', difficulty: 'easy' },
    { subject: 'ลีเมอร์หางปล้อง (Ring-tailed Lemur)', answer: 'เกาะมาดากัสการ์', difficulty: 'medium' },
    { subject: 'นกกีวี (Kiwi)', answer: 'นิวซีแลนด์', difficulty: 'easy' },
    { subject: 'ลามะและอัลปากา', answer: 'เทือกเขาแอนดีส (อเมริกาใต้)', difficulty: 'easy' },
    { subject: 'สิงโตและม้าลายในทุ่งสะวันนา', answer: 'ทวีปแอฟริกา', difficulty: 'easy' },
    { subject: 'ลิงอุรังอุตังป่า', answer: 'เกาะบอร์เนียวและสุมาตรา', difficulty: 'medium' },
    { subject: 'เสือดาวหิมะ (Snow Leopard)', answer: 'เทือกเขาสูงเอเชียกลางและหิมาลัย', difficulty: 'hard' },
    { subject: 'ควอกก้า (Quokka — สัตว์ที่ยิ้มตลอดเวลา)', answer: 'ออสเตรเลียตะวันตก', difficulty: 'medium' },
    { subject: 'เสือจากัวร์ (Jaguar)', answer: 'ป่าฝนอเมริกากลางและอเมริกาใต้', difficulty: 'medium' },
    { subject: 'กวางเรนเดียร์ (Reindeer / Caribou)', answer: 'เขตอาร์กติกทางตอนเหนือ', difficulty: 'easy' },
    { subject: 'อิกัวน่าทะเล (Marine Iguana)', answer: 'หมู่เกาะกาลาปาโกส', difficulty: 'hard' },
    { subject: 'พะยูน (Dugong) ในทะเลอันดามันของไทย', answer: 'น่านน้ำเขตร้อนอินโด-แปซิฟิก', difficulty: 'medium' },
  ],
});

const NAT_METRICS = compileMetricTable({
  prefix: 'm-nat-met',
  category: 'nature',
  estimatePrompt: (e) => `สถิติธรรมชาติของ "${e.label}" อยู่ที่ประมาณเท่าไร?`,
  includeOrder: true,
  orderPromptDesc: 'เรียงระยะเวลาตั้งท้องของสัตว์เลี้ยงลูกด้วยนมจาก "นานที่สุด" ไป "สั้นที่สุด"',
  entries: [
    { idKey: 'eleph', label: 'ระยะเวลาตั้งท้องของช้างแอฟริกา (นานที่สุดในสัตว์บก)', value: 22, unit: 'เดือน', difficulty: 'medium', min: 6, max: 36, step: 1, tolerance: 2, detail: 'ช้างตั้งท้องนานถึงประมาณ 22 เดือน!' },
    { idKey: 'giraf', label: 'ระยะเวลาตั้งท้องของยีราฟ', value: 15, unit: 'เดือน', difficulty: 'hard', min: 5, max: 25, step: 1, tolerance: 2, detail: 'ยีราฟตั้งท้องนานราว 15 เดือน' },
    { idKey: 'human', label: 'ระยะเวลาตั้งครรภ์ปกติของมนุษย์', value: 9, unit: 'เดือน', difficulty: 'easy', min: 3, max: 16, step: 1, tolerance: 1, detail: 'มนุษย์ตั้งครรภ์ประมาณ 9 เดือน (40 สัปดาห์)' },
    { idKey: 'dog', label: 'ระยะเวลาตั้งท้องของสุนัขและแมว', value: 2, unit: 'เดือน', difficulty: 'easy', min: 1, max: 8, step: 1, tolerance: 1, detail: 'สุนัขและแมวตั้งท้องประมาณ 2 เดือน (~63 วัน)' },
    { idKey: 'spider', label: 'จำนวนขาของแมงมุมทั่วไป', value: 8, unit: 'ขา', difficulty: 'easy', min: 2, max: 16, step: 2, tolerance: 1, detail: 'แมงมุมเป็นสัตว์พวกแมง มี 8 ขา (แมลงมี 6 ขา)' },
    { idKey: 'bee', label: 'จำนวนขาของผึ้งและแมลงทั่วไป', value: 6, unit: 'ขา', difficulty: 'easy', min: 2, max: 14, step: 2, tolerance: 1, detail: 'แมลงทุกชนิดมีขา 3 คู่ รวม 6 ขา' },
  ],
});

const NAT_ODD = compileGroupOddOnes({
  prefix: 'm-nat-odd',
  category: 'nature',
  prompt: (g) => `ข้อใด "ไม่ใช่" ${g}?`,
  explain: (out, og, mg) => `"${out}" เป็น ${og} ไม่ใช่ ${mg}`,
  perGroup: 2,
  groups: [
    { groupName: 'สัตว์เลี้ยงลูกด้วยนมในทะเล', items: ['วาฬสีน้ำเงิน', 'โลมาปากขวด', 'พะยูน', 'แมวน้ำ'], difficulty: 'easy' },
    { groupName: 'สัตว์มีพิษในธรรมชาติ', items: ['งูจงอาง', 'แมงป่อง', 'แมงกะพรุนกล่อง', 'กบลูกศรพิษ'], difficulty: 'easy' },
    { groupName: 'พืชตระกูลส้ม (Citrus)', items: ['ส้มเขียวหวาน', 'มะนาว', 'ส้มโอ', 'เกรปฟรุต'], difficulty: 'easy' },
  ],
});

export const MEGA_PACK_2_QUESTIONS: TriviaQuestion[] = [
  ...ENT_DIRECTORS_MOVIES,
  ...ENT_MUSIC,
  ...ENT_YEARS,
  ...GA_ANIME,
  ...GA_GAMES,
  ...GA_ODD,
  ...HG_EVENTS,
  ...HG_YEARS,
  ...HG_RIVERS_MOUNTAINS,
  ...SPT_LEGENDS,
  ...SPT_RULES,
  ...SPT_EST,
  ...SPT_ODD,
  ...NAT_ANIMALS,
  ...NAT_HABITATS,
  ...NAT_METRICS,
  ...NAT_ODD,
];
