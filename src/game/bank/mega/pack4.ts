import type { TriviaQuestion } from '../../types';
import { compileGroupOddOnes, compileMetricTable, compilePairTable } from './compiler';

// ============================================================================
// 16. ตรรกะ คณิตศาสตร์ และเชาว์ปัญญา (logic_math) — +96 ข้อ (รวมเดิม 21 -> ~117 ข้อ)
// ============================================================================
const LM_PUZZLES = compilePairTable({
  prefix: 'm-lm-puz',
  category: 'logic_math',
  choicePrompt: (s) => `คำนวณหรือแก้ปริศนา: ${s}`,
  tfStatement: (s, a) => `คำตอบของ "${s}" คือ ${a}`,
  explain: (p) => `${p.subject} = ${p.answer}${p.detail ? ` (${p.detail})` : ''}`,
  pairs: [
    { subject: 'ค่าของ 12 × 12 เท่ากับเท่าไร?', answer: '144', difficulty: 'easy', detail: '12 กำลังสอง = 144' },
    { subject: 'ค่าของ 15 × 15 เท่ากับเท่าไร?', answer: '225', difficulty: 'easy', detail: '15 กำลังสอง = 225' },
    { subject: 'ค่าของ 2 ยกกำลัง 5 (2⁵) เท่ากับเท่าไร?', answer: '32', difficulty: 'easy', detail: '2×2×2×2×2 = 32' },
    { subject: 'ค่าของ 2 ยกกำลัง 8 (2⁸) เท่ากับเท่าไร?', answer: '256', difficulty: 'medium', detail: '1 ไบต์เก็บค่าได้ 256 รูปแบบ' },
    { subject: 'ค่าของ 2 ยกกำลัง 10 (2¹⁰) เท่ากับเท่าไร?', answer: '1,024', difficulty: 'medium', detail: 'พื้นฐาน 1 กิโลไบต์ฐานสอง' },
    { subject: 'รากที่สอง (√) ของ 169 คือเลขใด?', answer: '13', difficulty: 'easy', detail: '13 × 13 = 169' },
    { subject: 'รากที่สอง (√) ของ 289 คือเลขใด?', answer: '17', difficulty: 'medium', detail: '17 × 17 = 289' },
    { subject: 'ค่าของ 20% ของ 250 เท่ากับเท่าไร?', answer: '50', difficulty: 'easy', detail: '0.20 × 250 = 50' },
    { subject: 'ค่าของ 15% ของ 400 เท่ากับเท่าไร?', answer: '60', difficulty: 'easy', detail: '0.15 × 400 = 60' },
    { subject: 'ค่าของ 3/4 คิดเป็นกี่เปอร์เซ็นต์ (%)?', answer: '75%', difficulty: 'easy', detail: '3 ÷ 4 = 0.75 = 75%', distractors: ['65%', '80%', '70%'] },
    { subject: 'ค่าของ 1/8 คิดเป็นกี่เปอร์เซ็นต์ (%)?', answer: '12.5%', difficulty: 'medium', detail: '1 ÷ 8 = 0.125 = 12.5%', distractors: ['15%', '10%', '22.5%'] },
    { subject: 'ค่าของ 4! (4 แฟกทอเรียล = 4×3×2×1) เท่ากับเท่าไร?', answer: '24', difficulty: 'medium', detail: '4×3×2×1 = 24' },
    { subject: 'ค่าของ 5! (5 แฟกทอเรียล = 5×4×3×2×1) เท่ากับเท่าไร?', answer: '120', difficulty: 'medium', detail: '5×4×3×2×1 = 120' },
    { subject: 'ค่าของ 8 + 4 × 3 − 2 (ตามลำดับการคำนวณ) เท่ากับเท่าไร?', answer: '18', difficulty: 'easy', detail: '4×3 = 12 แล้ว 8+12−2 = 18' },
    { subject: 'ค่าของ (6 + 4) × 5 ÷ 2 เท่ากับเท่าไร?', answer: '25', difficulty: 'easy', detail: '10 × 5 ÷ 2 = 25' },
    { subject: 'ตัวเลขถัดไปในลำดับ 3, 6, 12, 24, 48, ... คือเลขใด?', answer: '96', difficulty: 'easy', detail: 'คูณ 2 ทุกขั้น' },
    { subject: 'ตัวเลขถัดไปในลำดับ 1, 4, 9, 16, 25, ... คือเลขใด?', answer: '36', difficulty: 'easy', detail: 'กำลังสองสมบูรณ์: 6² = 36' },
    { subject: 'ตัวเลขถัดไปในลำดับ 1, 8, 27, 64, ... คือเลขใด?', answer: '125', difficulty: 'medium', detail: 'กำลังสามสมบูรณ์: 5³ = 125' },
    { subject: 'ตัวเลขถัดไปในลำดับ 5, 11, 17, 23, 29, ... คือเลขใด?', answer: '35', difficulty: 'easy', detail: 'บวกเพิ่มทีละ 6' },
    { subject: 'ตัวเลขถัดไปในลำดับจำนวนเฉพาะ 2, 3, 5, 7, 11, 13, ... คือเลขใด?', answer: '17', difficulty: 'easy', detail: 'จำนวนเฉพาะถัดจาก 13 คือ 17' },
    { subject: 'ถ้า 3x + 7 = 22 แล้วค่าของ x เท่ากับเท่าไร?', answer: '5', difficulty: 'easy', detail: '3x = 15 → x = 5' },
    { subject: 'ถ้า 2x − 4 = 16 แล้วค่าของ x เท่ากับเท่าไร?', answer: '10', difficulty: 'easy', detail: '2x = 20 → x = 10' },
    { subject: 'มุมภายในรูปสี่เหลี่ยมทุกรูปรวมกันได้กี่องศา?', answer: '360 องศา', difficulty: 'easy', detail: 'แบ่งเป็น 2 สามเหลี่ยม = 180×2', distractors: ['180 องศา', '270 องศา', '540 องศา'] },
    { subject: 'มุมภายในรูปห้าเหลี่ยมรวมกันได้กี่องศา?', answer: '540 องศา', difficulty: 'hard', detail: '(5−2)×180 = 540 องศา', distractors: ['360 องศา', '450 องศา', '720 องศา'] },
    { subject: 'พื้นที่รูปสามเหลี่ยมที่มีฐาน 10 ซม. สูง 6 ซม. เท่ากับกี่ ตร.ซม.?', answer: '30 ตร.ซม.', difficulty: 'easy', detail: '½ × 10 × 6 = 30', distractors: ['60 ตร.ซม.', '16 ตร.ซม.', '45 ตร.ซม.'] },
    { subject: 'ความยาวด้านตรงข้ามมุมฉากของสามเหลี่ยมมุมฉากที่ด้านประกอบยาว 3 และ 4 คือเท่าไร?', answer: '5', difficulty: 'easy', detail: 'ทฤษฎีบทพีทาโกรัส: √(3²+4²) = 5' },
    { subject: 'ความยาวด้านตรงข้ามมุมฉากของสามเหลี่ยมมุมฉากที่ด้านประกอบยาว 5 และ 12 คือเท่าไร?', answer: '13', difficulty: 'hard', detail: '√(5²+12²) = √169 = 13' },
    { subject: 'เลขโรมัน "XXIX" มีค่าเท่ากับเลขอารบิกใด?', answer: '29', difficulty: 'medium', detail: 'XX=20, IX=9 → 29' },
    { subject: 'เลขโรมัน "XC" มีค่าเท่ากับเลขอารบิกใด?', answer: '90', difficulty: 'medium', detail: '100 − 10 = 90' },
    { subject: 'เลขฐานสอง "1111" มีค่าเท่ากับเท่าไรในระบบเลขฐานสิบ?', answer: '15', difficulty: 'hard', detail: '8 + 4 + 2 + 1 = 15' },
  ],
});

const LM_RIDDLES = compilePairTable({
  prefix: 'm-lm-rid',
  category: 'logic_math',
  choicePrompt: (s) => `เชาว์ปัญญาและตรรกะ: ${s}`,
  tfStatement: (s, a) => `คำตอบของปริศนา "${s}" คือ "${a}"`,
  explain: (p) => `${p.subject} → คำตอบคือ ${p.answer}${p.detail ? ` (${p.detail})` : ''}`,
  pairs: [
    { subject: 'นาฬิกาบอกเวลา 3:00 น. เข็มสั้นกับเข็มยาวทำมุมกันกี่องศา?', answer: '90 องศา', difficulty: 'easy', detail: 'มุมฉากพอดี', distractors: ['60 องศา', '120 องศา', '45 องศา'] },
    { subject: 'ถ้าวันนี้เป็นวันพุธ อีก 10 วันข้างหน้าจะเป็นวันอะไร?', answer: 'วันเสาร์', difficulty: 'easy', detail: '10 = 7 + 3 วัน → พุธ + 3 = เสาร์', distractors: ['วันศุกร์', 'วันอาทิตย์', 'วันพฤหัสบดี'] },
    { subject: 'เดือนกุมภาพันธ์ในปีอธิกสุรทิน (Leap Year) มีกี่วัน?', answer: '29 วัน', difficulty: 'easy', detail: 'มีทุกๆ 4 ปี เช่น 2024, 2028', distractors: ['28 วัน', '30 วัน', '31 วัน'] },
    { subject: 'พ่อของน้องส้มมีลูกสาว 3 คน: คนโตชื่อมด คนกลางชื่อแมว คนเล็กชื่ออะไร?', answer: 'น้องส้ม', difficulty: 'easy', detail: 'โจทย์บอกตั้งแต่แรกว่าพ่อของ "น้องส้ม"', distractors: ['น้องมินต์', 'น้องฝ้าย', 'น้องแพร'] },
    { subject: 'ถ้าโยนเหรียญยุติธรรม 2 เหรียญพร้อมกัน โอกาสที่จะออก "หัวทั้งคู่" คือเท่าไร?', answer: '1/4 (25%)', difficulty: 'medium', detail: 'ผลลัพธ์ที่เป็นไปได้ 4 แบบ: HH, HT, TH, TT', distractors: ['1/2 (50%)', '1/3 (33%)', '1/8 (12.5%)'] },
    { subject: 'รถวิ่งด้วยความเร็ว 80 กม./ชม. เป็นเวลา 2 ชั่วโมงครึ่ง จะได้ระยะทางกี่กิโลเมตร?', answer: '200 กม.', difficulty: 'easy', detail: '80 × 2.5 = 200 กม.', distractors: ['160 กม.', '180 กม.', '240 กม.'] },
    { subject: 'ถ้าสินค้าลดราคา 20% จากราคาป้าย 500 บาท ต้องจ่ายจริงกี่บาท?', answer: '400 บาท', difficulty: 'easy', detail: 'ลดไป 100 บาท เหลือ 400 บาท', distractors: ['420 บาท', '380 บาท', '450 บาท'] },
    { subject: 'ห.ร.ม. (ตัวหารร่วมมาก) ของ 12 และ 18 คือเลขใด?', answer: '6', difficulty: 'medium', detail: '6 เป็นจำนวนมากสุดที่หารทั้ง 12 และ 18 ลงตัว', distractors: ['3', '9', '12'] },
    { subject: 'ค.ร.น. (ตัวคูณร่วมน้อย) ของ 4 และ 6 คือเลขใด?', answer: '12', difficulty: 'medium', detail: '12 เป็นพหุคูณร่วมน้อยสุดของ 4 และ 6', distractors: ['8', '24', '18'] },
    { subject: 'ลูกเต๋า 6 หน้ามาตรฐาน ด้านตรงข้ามกัน 2 หน้าจะบวกกันได้เท่าไรเสมอ?', answer: '7', difficulty: 'medium', detail: '1 คู่ 6, 2 คู่ 5, 3 คู่ 4 รวมได้ 7 เสมอ', distractors: ['6', '8', '9'] },
    { subject: 'ค่าเฉลี่ย (Mean) ของชุดตัวเลข 10, 20, 30, 40 คือเท่าไร?', answer: '25', difficulty: 'easy', detail: '100 ÷ 4 = 25', distractors: ['20', '30', '35'] },
    { subject: 'มัธยฐาน (Median) ของชุดตัวเลข 3, 7, 9, 15, 40 คือเลขใด?', answer: '9', difficulty: 'medium', detail: 'ค่าที่อยู่ตรงกลางพอดีเมื่อเรียงลำดับแล้วคือ 9', distractors: ['7', '15', '14.8'] },
  ],
});

const LM_METRICS = compileMetricTable({
  prefix: 'm-lm-met',
  category: 'logic_math',
  estimatePrompt: (e) => `คำนวณไว: ${e.label}`,
  includeOrder: true,
  orderPromptAsc: 'เรียงลำดับค่าทางคณิตศาสตร์จาก "น้อยที่สุด" ไป "มากที่สุด"',
  orderDescending: false,
  entries: [
    { idKey: 'sq14', label: 'ค่าของ 14 × 14 (14 ยกกำลังสอง)', value: 196, unit: '', difficulty: 'medium', min: 100, max: 300, step: 2, tolerance: 8, detail: '14 × 14 = 196' },
    { idKey: 'cube6', label: 'ค่าของ 6 × 6 × 6 (6 ยกกำลังสาม)', value: 216, unit: '', difficulty: 'medium', min: 100, max: 350, step: 2, tolerance: 10, detail: '6³ = 216' },
    { idKey: 'fact6', label: 'ค่าของ 6! (6×5×4×3×2×1)', value: 720, unit: '', difficulty: 'hard', min: 200, max: 1200, step: 10, tolerance: 40, detail: '6! = 720' },
    { idKey: 'sec2h', label: 'จำนวนวินาทีในเวลา 2 ชั่วโมงเต็ม', value: 7200, unit: 'วินาที', difficulty: 'medium', min: 3000, max: 12000, step: 100, tolerance: 300, detail: '2 × 3,600 = 7,200 วินาที' },
    { idKey: 'deghex', label: 'ผลรวมมุมภายในของรูปหกเหลี่ยม (องศา)', value: 720, unit: 'องศา', difficulty: 'hard', min: 360, max: 1080, step: 10, tolerance: 30, detail: '(6−2) × 180 = 720 องศา' },
    { idKey: 'dayswk', label: 'จำนวนชั่วโมงทั้งหมดใน 1 สัปดาห์ (7 วัน)', value: 168, unit: 'ชั่วโมง', difficulty: 'easy', min: 80, max: 300, step: 2, tolerance: 6, detail: '7 × 24 = 168 ชั่วโมง' },
    { idKey: 'primes100', label: 'จำนวนเฉพาะ (Prime Numbers) ตั้งแต่ 1 ถึง 100 มีทั้งหมดกี่ตัว?', value: 25, unit: 'ตัว', difficulty: 'hard', min: 10, max: 50, step: 1, tolerance: 2, detail: 'มีจำนวนเฉพาะทั้งหมด 25 ตัวในช่วง 1–100 (เริ่มที่ 2 จบที่ 97)' },
    { idKey: 'pct35', label: 'ค่าของ 35% ของ 200', value: 70, unit: '', difficulty: 'easy', min: 20, max: 150, step: 1, tolerance: 3, detail: '0.35 × 200 = 70' },
  ],
});

const LM_ODD = compileGroupOddOnes({
  prefix: 'm-lm-odd',
  category: 'logic_math',
  prompt: (g) => `ตัวเลขหรือรูปทรงใด "ไม่เข้าพวก" กับกลุ่ม "${g}"?`,
  explain: (out, og, mg) => `"${out}" อยู่ในกลุ่ม ${og} ไม่ใช่ ${mg}`,
  perGroup: 2,
  groups: [
    { groupName: 'จำนวนกำลังสองสมบูรณ์ (Perfect Squares)', items: ['4', '9', '16', '25', '36'], difficulty: 'easy' },
    { groupName: 'จำนวนเฉพาะ (Prime Numbers)', items: ['13', '17', '23', '29', '31'], difficulty: 'medium' },
    { groupName: 'เลขที่หารด้วย 5 ลงตัว', items: ['15', '35', '50', '75'], difficulty: 'easy' },
  ],
});

// ============================================================================
// 17. ยานยนต์ การบิน และวิศวกรรม (vehicles_engineering) — +96 ข้อ (รวมเดิม 21 -> ~117 ข้อ)
// ============================================================================
const VE_CAR_BRANDS = compilePairTable({
  prefix: 'm-ve-car',
  category: 'vehicles_engineering',
  choicePrompt: (s) => `ค่ายรถยนต์หรือยานยนต์ "${s}" มีประเทศต้นกำเนิดอยู่ที่ใด?`,
  tfStatement: (s, a) => `แบรนด์ยานยนต์ "${s}" มีต้นกำเนิดจากประเทศ${a}`,
  explain: (p) => `${p.subject} มีต้นกำเนิดจากประเทศ${p.answer}`,
  pairs: [
    { subject: 'Porsche และ Audi', answer: 'เยอรมนี', difficulty: 'easy' },
    { subject: 'Volkswagen และ Mercedes-Benz', answer: 'เยอรมนี', difficulty: 'easy' },
    { subject: 'Lamborghini และ Ducati', answer: 'อิตาลี', difficulty: 'easy' },
    { subject: 'Alfa Romeo และ Maserati', answer: 'อิตาลี', difficulty: 'medium' },
    { subject: 'Subaru และ Nissan', answer: 'ญี่ปุ่น', difficulty: 'easy' },
    { subject: 'Suzuki และ Kawasaki', answer: 'ญี่ปุ่น', difficulty: 'easy' },
    { subject: 'Ford และ Chevrolet', answer: 'สหรัฐอเมริกา', difficulty: 'easy' },
    { subject: 'Tesla และ Harley-Davidson', answer: 'สหรัฐอเมริกา', difficulty: 'easy' },
    { subject: 'Kia และ Genesis', answer: 'เกาหลีใต้', difficulty: 'easy' },
    { subject: 'BYD และ Geely', answer: 'จีน', difficulty: 'easy' },
    { subject: 'Aston Martin และ Rolls-Royce', answer: 'สหราชอาณาจักร', difficulty: 'easy' },
    { subject: 'McLaren และ Bentley', answer: 'สหราชอาณาจักร', difficulty: 'medium' },
    { subject: 'Peugeot และ Renault', answer: 'ฝรั่งเศส', difficulty: 'easy' },
    { subject: 'Bugatti', answer: 'ฝรั่งเศส', difficulty: 'medium' },
    { subject: 'Koenigsegg และ Volvo', answer: 'สวีเดน', difficulty: 'hard' },
    { subject: 'Škoda (สโกด้า)', answer: 'เช็กเกีย', difficulty: 'hard' },
    { subject: 'Boeing (ผู้ผลิตเครื่องบินพาณิชย์)', answer: 'สหรัฐอเมริกา', difficulty: 'easy' },
    { subject: 'Airbus (ผู้ผลิตเครื่องบินพาณิชย์)', answer: 'สหภาพยุโรป (ฝรั่งเศส/เยอรมนี)', difficulty: 'medium' },
    { subject: 'Vespa (สกูตเตอร์คลาสสิก)', answer: 'อิตาลี', difficulty: 'easy' },
    { subject: 'Triumph (มอเตอร์ไซค์คลาสสิก)', answer: 'สหราชอาณาจักร', difficulty: 'medium' },
  ],
});

const VE_ENGINEERING = compilePairTable({
  prefix: 'm-ve-eng',
  category: 'vehicles_engineering',
  choicePrompt: (s) => `ในวงการวิศวกรรมและการคมนาคม "${s}" หมายถึงหรือคือสิ่งใด?`,
  tfStatement: (s, a) => `ในงานวิศวกรรม "${s}" คือ "${a}"`,
  explain: (p) => `${p.subject}: ${p.answer}`,
  pairs: [
    { subject: 'ระบบ ABS (Anti-lock Braking System) ในรถยนต์', answer: 'ระบบป้องกันล้อล็อกขณะเบรกกะทันหัน', difficulty: 'easy' },
    { subject: 'รถยนต์ไฮบริดแบบ HEV (Hybrid Electric Vehicle)', answer: 'รถที่ใช้ทั้งเครื่องยนต์น้ำมันและมอเตอร์ไฟฟ้าร่วมกัน', difficulty: 'easy' },
    { subject: 'หน่วย "แรงม้า" (Horsepower / HP) ในสเปกรถยนต์', answer: 'หน่วยวัดกำลังงานของเครื่องยนต์', difficulty: 'easy' },
    { subject: 'รหัสสนามบินนานาชาติสุวรรณภูมิ (IATA Code)', answer: 'BKK', difficulty: 'easy' },
    { subject: 'รหัสสนามบินนานาชาติดอนเมือง (IATA Code)', answer: 'DMK', difficulty: 'easy' },
    { subject: 'รหัสสนามบินนานาชาติภูเก็ต (IATA Code)', answer: 'HKT', difficulty: 'easy' },
    { subject: 'รหัสสนามบินนานาชาติเชียงใหม่ (IATA Code)', answer: 'CNX', difficulty: 'easy' },
    { subject: 'รหัสสนามบินนาริตะ โตเกียว (IATA Code)', answer: 'NRT', difficulty: 'medium' },
    { subject: 'รหัสสนามบินฮาเนดะ โตเกียว (IATA Code)', answer: 'HND', difficulty: 'medium' },
    { subject: 'รหัสสนามบินชางงี สิงคโปร์ (IATA Code)', answer: 'SIN', difficulty: 'easy' },
    { subject: 'รหัสสนามบินอินชอน เกาหลีใต้ (IATA Code)', answer: 'ICN', difficulty: 'medium' },
    { subject: 'รถไฟความเร็วสูงชื่อดังของประเทศฝรั่งเศส', answer: 'TGV', difficulty: 'medium' },
    { subject: 'รถไฟความเร็วสูงที่วิ่งลอดอุโมงค์ใต้ช่องแคบอังกฤษ (ลอนดอน–ปารีส)', answer: 'Eurostar', difficulty: 'easy' },
    { subject: 'โครงสร้างรูปทรงเรขาคณิตที่แข็งแรงและต้านการบิดเบี้ยวได้ดีที่สุดในงานสะพานโครงถัก', answer: 'รูปสามเหลี่ยม (Truss)', difficulty: 'medium' },
    { subject: 'จรวดนำกลับมาใช้ใหม่ได้ลำแรกที่ลงจอดแนวตั้งสำเร็จของ SpaceX', answer: 'Falcon 9', difficulty: 'easy' },
    { subject: 'ระบบนำร่องด้วยดาวเทียมของสหรัฐฯ ที่ใช้ในมือถือและรถยนต์ทั่วโลก', answer: 'GPS (Global Positioning System)', difficulty: 'easy' },
    { subject: 'หน่วยวัดความเร็วของเรือเดินสมุทรและเครื่องบิน (1 ไมล์ทะเล/ชม.)', answer: 'นอต (Knot)', difficulty: 'medium' },
    { subject: 'คลองขุดสำคัญในอียิปต์ที่เชื่อมทะเลเมดิเตอร์เรเนียนกับทะเลแดง', answer: 'คลองสุเอซ (Suez Canal)', difficulty: 'easy' },
    { subject: 'รถยนต์รุ่นแรกของโลกที่ผลิตจำนวนมากด้วยสายพานประกอบ (Assembly Line)', answer: 'Ford Model T', difficulty: 'hard' },
    { subject: 'สถานีอวกาศขนาดใหญ่ที่สุดที่มนุษย์สร้างขึ้นและโคจรรอบโลกอยู่ปัจจุบัน', answer: 'สถานีอวกาศนานาชาติ (ISS)', difficulty: 'easy' },
  ],
});

const VE_METRICS = compileMetricTable({
  prefix: 'm-ve-met',
  category: 'vehicles_engineering',
  estimatePrompt: (e) => `ตัวเลขด้านยานยนต์และการบินของ "${e.label}" คือเท่าไร?`,
  includeOrder: false,
  entries: [
    { idKey: 'f1teams', label: 'จำนวนรถแข่งที่ออกสตาร์ตบนกริด Formula 1 (10 ทีม × 2 คัน)', value: 20, unit: 'คัน', difficulty: 'easy', min: 10, max: 36, step: 2, tolerance: 2, detail: 'F1 ยุค 10 ทีมมีรถแข่งออกสตาร์ต 20 คัน' },
    { idKey: 'btsyr', label: 'ปี พ.ศ. ที่รถไฟฟ้า BTS เปิดให้บริการสายแรกในกรุงเทพฯ', value: 2542, unit: 'พ.ศ.', difficulty: 'medium', min: 2525, max: 2560, step: 1, tolerance: 3, detail: 'รถไฟฟ้า BTS เปิดให้บริการวันแรกเมื่อวันที่ 5 ธันวาคม พ.ศ. 2542 (ค.ศ. 1999)' },
    { idKey: 'suvarn', label: 'ปี พ.ศ. ที่ท่าอากาศยานสุวรรณภูมิเปิดใช้งานอย่างเป็นทางการ', value: 2549, unit: 'พ.ศ.', difficulty: 'medium', min: 2530, max: 2562, step: 1, tolerance: 3, detail: 'สนามบินสุวรรณภูมิเปิดใช้เชิงพาณิชย์วันที่ 28 กันยายน พ.ศ. 2549 (ค.ศ. 2006)' },
    { idKey: 'shink64', label: 'ปี ค.ศ. ที่รถไฟความเร็วสูงชินคันเซ็นสายแรกของญี่ปุ่นเปิดวิ่ง', value: 1964, unit: 'ค.ศ.', difficulty: 'hard', min: 1945, max: 1995, step: 1, tolerance: 4, detail: 'ชินคันเซ็นสายโทไคโดเปิดให้บริการในปี 1964 รับโอลิมปิกโตเกียว' },
    { idKey: 'mach1', label: 'ความเร็ว 1 มัค (Mach 1 — ความเร็วเสียงที่ระดับน้ำทะเล) ประมาณกี่ กม./ชม.', value: 1225, unit: 'กม./ชม.', difficulty: 'hard', min: 600, max: 2000, step: 25, tolerance: 100, detail: 'Mach 1 อยู่ที่ประมาณ 1,225–1,235 กม./ชม.' },
    { idKey: 'issalt', label: 'ระดับความสูงวงโคจรของสถานีอวกาศนานาชาติ (ISS) เหนือผิวโลก', value: 400, unit: 'กม.', difficulty: 'medium', min: 100, max: 1000, step: 20, tolerance: 50, detail: 'ISS โคจรอยู่ที่ระดับความสูงเฉลี่ยประมาณ 400 กิโลเมตรเหนือพื้นโลก' },
    { idKey: 'a380eng', label: 'จำนวนเครื่องยนต์เจ็ตของเครื่องบินยักษ์สองชั้น Airbus A380', value: 4, unit: 'เครื่องยนต์', difficulty: 'easy', min: 1, max: 8, step: 1, tolerance: 1, detail: 'Airbus A380 ใช้เครื่องยนต์เทอร์โบแฟน 4 เครื่องยนต์ (ข้างละ 2)' },
    { idKey: 'panama14', label: 'ปี ค.ศ. ที่คลองปานามาเปิดเดินเรืออย่างเป็นทางการ', value: 1914, unit: 'ค.ศ.', difficulty: 'hard', min: 1870, max: 1960, step: 1, tolerance: 6, detail: 'คลองปานามาเปิดเดินเรืออย่างเป็นทางการเมื่อวันที่ 15 สิงหาคม ค.ศ. 1914' },
  ],
});

const VE_ODD = compileGroupOddOnes({
  prefix: 'm-ve-odd',
  category: 'vehicles_engineering',
  prompt: (g) => `ข้อใด "ไม่ใช่" ${g}?`,
  explain: (out, og, mg) => `"${out}" เป็น ${og} ไม่ใช่ ${mg}`,
  perGroup: 2,
  groups: [
    { groupName: 'แบรนด์รถยนต์ญี่ปุ่น', items: ['Toyota', 'Honda', 'Nissan', 'Subaru'], difficulty: 'easy' },
    { groupName: 'แบรนด์รถซูเปอร์คาร์อิตาลี', items: ['Ferrari', 'Lamborghini', 'Maserati', 'Pagani'], difficulty: 'medium' },
    { groupName: 'ระบบขนส่งทางรางในกรุงเทพฯ', items: ['BTS สายสีเขียว', 'MRT สายสีน้ำเงิน', 'Airport Rail Link', 'สายสีแดง'], difficulty: 'easy' },
  ],
});

// ============================================================================
// 18. ภาษา คำศัพท์ และสำนวน (language_idioms) — +96 ข้อ (รวมเดิม 21 -> ~117 ข้อ)
// ============================================================================
const LI_THAI_IDIOMS = compilePairTable({
  prefix: 'm-li-id',
  category: 'language_idioms',
  choicePrompt: (s) => `สำนวนหรือสุภาษิตไทย "${s}" มีความหมายตรงกับข้อใด?`,
  tfStatement: (s, a) => `สำนวนไทย "${s}" หมายถึง "${a}"`,
  explain: (p) => `"${p.subject}" หมายถึง ${p.answer}`,
  pairs: [
    { subject: 'น้ำขึ้นให้รีบตัก', answer: 'มีโอกาสดีเข้ามาควรรีบฉวยไว้', difficulty: 'easy' },
    { subject: 'เข็นครกขึ้นภูเขา', answer: 'ทำงานที่ยากลำบากและต้องใช้ความพยายามอย่างมาก', difficulty: 'easy' },
    { subject: 'ไก่งามเพราะขน คนงามเพราะแต่ง', answer: 'ความสวยงามต้องอาศัยการปรุงแต่งดูแล', difficulty: 'easy' },
    { subject: 'เห็นช้างขี้ ขี้ตามช้าง', answer: 'ทำตามคนมีฐานะกว่าทั้งที่ตัวเองไม่มีกำลังพอ', difficulty: 'easy' },
    { subject: 'จับปลาสองมือ', answer: 'มุ่งหวังสองสิ่งพร้อมกันจนอาจพลาดทั้งคู่', difficulty: 'easy' },
    { subject: 'ปิดทองหลังพระ', answer: 'ทำความดีโดยไม่โอ้อวดหรือหวังผลตอบแทน', difficulty: 'easy' },
    { subject: 'ชักแม่น้ำทั้งห้า', answer: 'พูดจาหว่านล้อมอ้างเหตุผลมากมายเพื่อให้ได้สิ่งที่ต้องการ', difficulty: 'medium' },
    { subject: 'กบในกะลาครอบ', answer: 'ผู้ที่มีความรู้หรือประสบการณ์น้อยแต่คิดว่าตนรู้มาก', difficulty: 'easy' },
    { subject: 'ขุดบ่อล่อปลา', answer: 'ทำอุบายหลอกล่อเพื่อให้ผู้อื่นหลงเชื่อติดกับ', difficulty: 'medium' },
    { subject: 'ตัดหางปล่อยวัด', answer: 'ตัดขาดไม่เกี่ยวข้องดูแลหรือยุ่งเกี่ยวอีกต่อไป', difficulty: 'easy' },
    { subject: 'หนีเสือปะจระเข้', answer: 'หนีภัยอันตรายหนึ่งไปพบกับภัยอีกรูปแบบที่ร้ายแรงพอกัน', difficulty: 'easy' },
    { subject: 'รักวัวให้ผูก รักลูกให้ตี', answer: 'รักลูกควรอบรมสั่งสอนตักเตือนเมื่อทำผิด', difficulty: 'easy' },
    { subject: 'ช้าๆ ได้พร้าเล่มงาม', answer: 'ค่อยๆ ทำอย่างรอบคอบประณีตจะได้ผลงานที่ดี', difficulty: 'easy' },
    { subject: 'ปลาหมอตายเพราะปาก', answer: 'คนที่พูดพล่อยไม่ระวังจนนำภัยมาสู่ตนเอง', difficulty: 'easy' },
    { subject: 'วัวหายล้อมคอก', answer: 'เพิ่งมาป้องกันแก้ไขหลังจากเกิดความเสียหายไปแล้ว', difficulty: 'easy' },
    { subject: 'สีซอให้ควายฟัง', answer: 'สั่งสอนหรือแนะนำคนที่ไม่สนใจรับฟัง ย่อมเสียเวลาเปล่า', difficulty: 'easy' },
    { subject: 'ตีตนไปก่อนไข้', answer: 'วิตกกังวลล่วงหน้ากับเรื่องที่ยังไม่เกิดขึ้น', difficulty: 'medium' },
    { subject: 'ดินพอกหางหมู', answer: 'การปล่อยให้งานหรือหนี้สินคั่งค้างสะสมไว้จนมากเกินแก้', difficulty: 'easy' },
    { subject: 'น้ำลดตอผุด', answer: 'เมื่อหมดอำนาจ ความผิดที่เคยปิดบังไว้ก็ปรากฏออกมา', difficulty: 'medium' },
    { subject: 'หมาเห่าใบตองแห้ง', answer: 'คนเก่งแต่พูดโอ้อวดข่มขู่แต่ไม่กล้าทำจริง', difficulty: 'medium' },
    { subject: 'ทำนาบนหลังคน', answer: 'หาผลประโยชน์ใส่ตนโดยการเอารัดเอาเปรียบผู้อื่น', difficulty: 'medium' },
    { subject: 'เกลือจิ้มเกลือ', answer: 'ไม่ยอมเสียเปรียบกัน แก้เผ็ดคืนอย่างสาสม', difficulty: 'hard' },
  ],
});

const LI_WORLD_WORDS = compilePairTable({
  prefix: 'm-li-wd',
  category: 'language_idioms',
  choicePrompt: (s) => `คำศัพท์หรือสำนวนต่างประเทศ "${s}" มีความหมายหรือมาจากภาษาใด?`,
  tfStatement: (s, a) => `คำว่า "${s}" ตรงกับ "${a}"`,
  explain: (p) => `${p.subject} = ${p.answer}`,
  pairs: [
    { subject: 'Bonjour (ภาษาฝรั่งเศส)', answer: 'สวัสดี (ตอนกลางวัน)', difficulty: 'easy' },
    { subject: 'Gracias (ภาษาสเปน)', answer: 'ขอบคุณ', difficulty: 'easy' },
    { subject: 'Annyeonghaseyo (ภาษาเกาหลี)', answer: 'สวัสดี (สุภาพ)', difficulty: 'easy' },
    { subject: 'Kamsahamnida (ภาษาเกาหลี)', answer: 'ขอบคุณ (สุภาพ)', difficulty: 'easy' },
    { subject: 'Xie Xie / เซี่ยเซี่ย (ภาษาจีนกลาง)', answer: 'ขอบคุณ', difficulty: 'easy' },
    { subject: 'Guten Tag (ภาษาเยอรมัน)', answer: 'สวัสดี (ตอนกลางวัน)', difficulty: 'medium' },
    { subject: 'Ciao (ภาษาอิตาลี)', answer: 'สวัสดี / ลาก่อน (กันเอง)', difficulty: 'easy' },
    { subject: 'Aloha (ภาษาฮาวาย)', answer: 'สวัสดี / ลาก่อน / ความรัก', difficulty: 'easy' },
    { subject: 'Piece of cake (สำนวนอังกฤษ)', answer: 'เรื่องกล้วยๆ ง่ายมาก', difficulty: 'easy' },
    { subject: 'Once in a blue moon (สำนวนอังกฤษ)', answer: 'นานๆ ครั้ง เกิดขึ้นได้ยากมาก', difficulty: 'medium' },
    { subject: 'Bite the bullet (สำนวนอังกฤษ)', answer: 'กัดฟันยอมรับและเผชิญหน้ากับความยากลำบาก', difficulty: 'hard' },
    { subject: 'Under the weather (สำนวนอังกฤษ)', answer: 'รู้สึกไม่ค่อยสบาย ป่วยเล็กน้อย', difficulty: 'medium' },
    { subject: 'Spill the beans (สำนวนอังกฤษ)', answer: 'หลุดปากเผยความลับออกมา', difficulty: 'medium' },
    { subject: 'Ikigai (อิคิไก — ภาษาญี่ปุ่น)', answer: 'เหตุผลในการมีชีวิตอยู่และคุณค่าในแต่ละวัน', difficulty: 'medium' },
    { subject: 'Hygge (ฮุกกะ — ภาษาเดนมาร์ก)', answer: 'ความสุขเรียบง่ายอบอุ่นสบายใจในชีวิตประจำวัน', difficulty: 'hard' },
    { subject: 'Carpe Diem (ภาษาละติน)', answer: 'จงใช้เวลาในปัจจุบันให้คุ้มค่า (Seize the Day)', difficulty: 'hard' },
    { subject: 'สึนามิ (Tsunami) ยืมมาจากภาษาใด', answer: 'ภาษาญี่ปุ่น (คลื่นที่ท่าเรือ)', difficulty: 'easy' },
    { subject: 'คาราโอเกะ (Karaoke) ยืมมาจากภาษาใด', answer: 'ภาษาญี่ปุ่น (วงดนตรีว่างเปล่า)', difficulty: 'easy' },
    { subject: 'ซาฟารี (Safari) มีรากศัพท์มาจากภาษาใด', answer: 'ภาษาสวาฮีลี / อาหรับ (การเดินทาง)', difficulty: 'hard' },
    { subject: 'คำว่า "สตรอว์เบอร์รี" และ "ช็อกโกแลต" ใช้หลักการทับศัพท์จากภาษาใด', answer: 'ภาษาอังกฤษ', difficulty: 'easy' },
  ],
});

const LI_METRICS = compileMetricTable({
  prefix: 'm-li-met',
  category: 'language_idioms',
  estimatePrompt: (e) => `ตัวเลขความรู้ด้านภาษาของ "${e.label}" คือเท่าไร?`,
  includeOrder: false,
  entries: [
    { idKey: 'unlang', label: 'จำนวนภาษาราชการขององค์การสหประชาชาติ (UN)', value: 6, unit: 'ภาษา', difficulty: 'medium', min: 2, max: 15, step: 1, tolerance: 1, detail: 'UN มี 6 ภาษาราชการ: อังกฤษ ฝรั่งเศส สเปน จีน รัสเซีย และอาหรับ' },
    { idKey: 'thvow', label: 'จำนวนรูปสระพื้นฐานในภาษาไทย (ตามหลักสูตร 21 รูป / 32 เสียง)', value: 32, unit: 'เสียง', difficulty: 'medium', min: 10, max: 50, step: 1, tolerance: 3, detail: 'ภาษาไทยจำแนกสระออกเป็น 32 เสียง (สระเดี่ยว สั้น-ยาว และสระประสม)' },
    { idKey: 'engvow', label: 'จำนวนตัวอักษรสระหลักในภาษาอังกฤษ (A, E, I, O, U)', value: 5, unit: 'ตัว', difficulty: 'easy', min: 2, max: 12, step: 1, tolerance: 1, detail: 'สระหลักภาษาอังกฤษมี 5 ตัวคือ A, E, I, O, U' },
    { idKey: 'hiragana', label: 'จำนวนอักษรพื้นฐานชุดฮิรางานะ (Hiragana) ในภาษาญี่ปุ่นปัจจุบัน', value: 46, unit: 'ตัว', difficulty: 'hard', min: 20, max: 80, step: 1, tolerance: 4, detail: 'ฮิรางานะพื้นฐานในปัจจุบันมี 46 ตัวอักษร' },
    { idKey: 'hangul', label: 'จำนวนตัวอักษรพื้นฐาน (พยัญชนะ+สระเดี่ยว) ในอักษรฮันกึลเกาหลีปัจจุบัน', value: 24, unit: 'ตัว', difficulty: 'hard', min: 10, max: 50, step: 1, tolerance: 3, detail: 'ฮันกึลพื้นฐานประกอบด้วยพยัญชนะ 14 ตัว + สระ 10 ตัว = 24 ตัว' },
    { idKey: 'thmid', label: 'จำนวนพยัญชนะในกลุ่ม "อักษรกลาง" ของภาษาไทย (ไก่ จิก เด็ก ตาย...)', value: 9, unit: 'ตัว', difficulty: 'easy', min: 3, max: 20, step: 1, tolerance: 1, detail: 'อักษรกลางมี 9 ตัว: ก จ ด ต ฎ ฏ บ ป อ' },
  ],
});

const LI_ODD = compileGroupOddOnes({
  prefix: 'm-li-odd',
  category: 'language_idioms',
  prompt: (g) => `คำหรือภาษาใด "ไม่เข้าพวก" กับกลุ่ม "${g}"?`,
  explain: (out, og, mg) => `"${out}" เป็น ${og} ไม่ใช่ ${mg}`,
  perGroup: 2,
  groups: [
    { groupName: 'ภาษาในตระกูลโรมานซ์ (รากภาษาละติน)', items: ['ภาษาฝรั่งเศส', 'ภาษาสเปน', 'ภาษาอิตาลี', 'ภาษาโปรตุเกส'], difficulty: 'medium' },
    { groupName: 'คำราชาศัพท์หมวดร่างกาย', items: ['พระเศียร (ศีรษะ)', 'พระเนตร (ตา)', 'พระหัตถ์ (มือ)', 'พระบาท (เท้า)'], difficulty: 'easy' },
    { groupName: 'คำทับศัพท์จากภาษาญี่ปุ่น', items: ['โอมากาเสะ', 'สึนามิ', 'โอริกามิ', 'เซ็นเซ'], difficulty: 'easy' },
  ],
});

// ============================================================================
// 19. เทรนด์โลก โซเชียล และไวรัล (pop_internet) — +96 ข้อ (รวมเดิม 21 -> ~117 ข้อ)
// ============================================================================
const PI_SLANG_CULTURE = compilePairTable({
  prefix: 'm-pi-sl',
  category: 'pop_internet',
  choicePrompt: (s) => `ศัพท์โซเชียลหรือคำฮิตอินเทอร์เน็ต "${s}" มีความหมายว่าอะไร?`,
  tfStatement: (s, a) => `ศัพท์อินเทอร์เน็ต "${s}" หมายถึง "${a}"`,
  explain: (p) => `${p.subject}: ${p.answer}`,
  pairs: [
    { subject: 'GOAT (ในวงการกีฬา/ดนตรี/เน็ต)', answer: 'Greatest Of All Time (สุดยอดตลอดกาล)', difficulty: 'easy' },
    { subject: 'POV (บน TikTok / Reels)', answer: 'Point of View (มุมมองสายตาของตัวละคร)', difficulty: 'easy' },
    { subject: 'DM (ใน IG / X)', answer: 'Direct Message (ส่งข้อความส่วนตัว)', difficulty: 'easy' },
    { subject: 'TL;DR', answer: 'Too Long; Didn’t Read (สรุปสั้นๆ ให้ที)', difficulty: 'medium' },
    { subject: 'ASMR', answer: 'คลิปเสียงกระซิบ/เสียงเคี้ยว/เคาะที่ฟังแล้วผ่อนคลายฟินหู', difficulty: 'easy' },
    { subject: 'OOTD', answer: 'Outfit of the Day (ลุคการแต่งตัววันนี้)', difficulty: 'easy' },
    { subject: 'GRWM', answer: 'Get Ready With Me (มาแต่งหน้าแต่งตัวเตรียมออกไปข้างนอกด้วยกัน)', difficulty: 'easy' },
    { subject: 'Mukbang (ม็อกบัง)', answer: 'คอนเทนต์ไลฟ์หรือถ่ายวิดีโอกินอาหารโชว์จากเกาหลีใต้', difficulty: 'easy' },
    { subject: 'Spoiler (สปอยล์)', answer: 'การเปิดเผยเนื้อหาสำคัญหรือตอนจบของหนัง/ซีรีส์/เกมก่อนคนอื่นดู', difficulty: 'easy' },
    { subject: 'Clickbait (คลิกเบต)', answer: 'การพาดหัวชวนตื่นเต้นเกินจริงเพื่อล่อให้คนกดเข้าไปดู', difficulty: 'easy' },
    { subject: 'Ghosting (โกสติง)', answer: 'การหายเงียบตัดการติดต่อไปเฉยๆ โดยไม่บอกเหตุผล', difficulty: 'easy' },
    { subject: 'Red Flag (เรดแฟล็ก)', answer: 'สัญญาณเตือนอันตรายหรือพฤติกรรมไม่น่าไว้ใจในความสัมพันธ์', difficulty: 'easy' },
    { subject: 'Delulu (เดอลูลู)', answer: 'อาการเพ้อฝันมโนเข้าข้างตัวเองแบบขำๆ (มาจาก Delusional)', difficulty: 'medium' },
    { subject: 'NPC (ในมีมโซเชียล)', answer: 'คนที่ทำตามกระแสซ้ำๆ เหมือนตัวละครประกอบในเกม', difficulty: 'medium' },
    { subject: 'Rizz (ริซ)', answer: 'เสน่ห์ดึงดูดและทักษะการจีบที่เป็นธรรมชาติ (จาก Charisma)', difficulty: 'medium' },
    { subject: 'No Cap', answer: 'พูดจริงไม่ได้โกหก ไม่ได้โม้', difficulty: 'medium' },
    { subject: 'Viral (ไวรัล)', answer: 'คอนเทนต์ที่ถูกแชร์ต่ออย่างรวดเร็วแพร่กระจายไปทั่วโลกออนไลน์', difficulty: 'easy' },
    { subject: 'Shadowban', answer: 'การที่แพลตฟอร์มลดการมองเห็นโพสต์อย่างเงียบๆ โดยไม่แจ้งผู้ใช้', difficulty: 'hard' },
    { subject: 'Deepfake', answer: 'สื่อภาพหรือวิดีโอที่ AI ตัดต่อใบหน้าและเสียงให้เหมือนคนจริง', difficulty: 'easy' },
    { subject: 'Unboxing (อันบ็อกซิง)', answer: 'คอนเทนต์แกะกล่องรีวิวสินค้าใหม่แกะกล่อง', difficulty: 'easy' },
  ],
});

const PI_PLATFORMS_TRENDS = compilePairTable({
  prefix: 'm-pi-pl',
  category: 'pop_internet',
  choicePrompt: (s) => `แพลตฟอร์มหรือปรากฏการณ์ไวรัล "${s}" ตรงกับข้อใด?`,
  tfStatement: (s, a) => `${s} ตรงกับ "${a}"`,
  explain: (p) => `${p.subject}: ${p.answer}`,
  pairs: [
    { subject: 'แพลตฟอร์มไลฟ์สตรีมเกมยอดนิยมสีม่วงที่ Amazon เป็นเจ้าของ', answer: 'Twitch', difficulty: 'easy' },
    { subject: 'แอปสื่อสารเสียงและแชตชุมชนเกมเมอร์สัญลักษณ์คอนโทรลเลอร์สีน้ำเงิน-ม่วง', answer: 'Discord', difficulty: 'easy' },
    { subject: 'เว็บบอร์ดชุมชนออนไลน์ขนาดใหญ่ของโลกที่มีสัญลักษณ์หุ่นยนต์ Snoo สีส้ม', answer: 'Reddit', difficulty: 'easy' },
    { subject: 'เว็บบอร์ดชุมชนออนไลน์ยอดนิยมคู่คนไทยมานานกว่า 25 ปี', answer: 'Pantip.com', difficulty: 'easy' },
    { subject: 'ตุ๊กตาอาร์ตทอยสัตว์ประหลาดฟันแหลมหูกระต่ายจาก POP MART ที่ฮิตถล่มทลาย', answer: 'ลาบูบู้ (Labubu)', difficulty: 'easy' },
    { subject: 'แก้วเก็บความเย็นหูหิ้วขนาดใหญ่ที่กลายเป็นเทรนด์ไวรัลทั่วโลกบน TikTok', answer: 'Stanley Cup (Quencher)', difficulty: 'medium' },
    { subject: 'ชื่อแฟนด้อมอย่างเป็นทางการของวง BTS', answer: 'ARMY', difficulty: 'easy' },
    { subject: 'ชื่อแฟนด้อมอย่างเป็นทางการของ Taylor Swift', answer: 'Swifties', difficulty: 'easy' },
    { subject: 'ปรากฏการณ์ฉายหนังสองขั้วพร้อมกันปี 2023 (Barbie + Oppenheimer)', answer: 'Barbenheimer', difficulty: 'easy' },
    { subject: 'ชาเลนจ์ราดน้ำแข็งทั่วโลกปี 2014 เพื่อระดมทุนวิจัยโรคกล้ามเนื้ออ่อนแรง ALS', answer: 'Ice Bucket Challenge', difficulty: 'easy' },
    { subject: 'ภาพชุดเดรสที่เป็นไวรัลถกเถียงทั่วโลกในปี 2015 ว่าสีอะไรกันแน่', answer: 'น้ำเงิน-ดำ หรือ ขาว-ทอง', difficulty: 'easy' },
    { subject: 'แอปเรียนภาษาออนไลน์ที่มีมาสคอตนกฮูกสีเขียวจอมตามทวงบทเรียน', answer: 'Duolingo (Duo)', difficulty: 'easy' },
    { subject: 'แอปสตรีมมิงเพลงที่ออกสรุปสถิติการฟังเพลงปลายปีสุดฮิตชื่อ "Wrapped"', answer: 'Spotify', difficulty: 'easy' },
    { subject: 'เกมทายคำภาษาอังกฤษ 5 ตัวอักษรวันละ 1 คำที่ฮิตแชร์ตารางสีเขียว-เหลืองทั่วโลก', answer: 'Wordle', difficulty: 'easy' },
    { subject: 'แพลตฟอร์มแชร์รูปภาพและไอเดียตกแต่งที่ผู้ใช้กด "Pin" เก็บใส่บอร์ด', answer: 'Pinterest', difficulty: 'easy' },
    { subject: 'แพลตฟอร์มโซเชียลสำหรับเครือข่ายการทำงานและสมัครงานมืออาชีพ', answer: 'LinkedIn', difficulty: 'easy' },
    { subject: 'แชตบอต AI ที่ทำสถิติผู้ใช้แตะ 100 ล้านคนเร็วที่สุดในประวัติศาสตร์ต้นปี 2023', answer: 'ChatGPT', difficulty: 'easy' },
    { subject: 'วง T-Pop เกิร์ลกรุ๊ปไทยเจ้าของเพลงฮิต "วัดปะหล่ะ?" และ "Test Me"', answer: '4EVE', difficulty: 'easy' },
    { subject: 'วง T-Pop บอยแบนด์ไทย 12 หนุ่มจากรายการ 789SURVIVAL', answer: 'BUS (Because of You I Shine)', difficulty: 'easy' },
    { subject: 'ช็อกโกแลตสอดไส้พิสตาชิโอกับเส้นคูนาฟากรอบที่กลายเป็นไวรัลทั่วโลกปี 2024', answer: 'ช็อกโกแลตดูไบ (Dubai Chocolate)', difficulty: 'easy' },
  ],
});

const PI_METRICS = compileMetricTable({
  prefix: 'm-pi-met',
  category: 'pop_internet',
  estimatePrompt: (e) => `สถิติโลกอินเทอร์เน็ตและโซเชียลของ "${e.label}" คือเท่าไร?`,
  includeOrder: false,
  entries: [
    { idKey: 'tweet140', label: 'จำนวนตัวอักษรสูงสุดดั้งเดิมต่อ 1 ทวีตของ Twitter ยุคแรก (ก่อนขยายเป็น 280)', value: 140, unit: 'ตัวอักษร', difficulty: 'medium', min: 50, max: 350, step: 5, tolerance: 15, detail: 'Twitter ยุคแรกจำกัด 140 ตัวอักษรให้พอดีกับข้อความ SMS ก่อนขยายเป็น 280 ตัวอักษรในปี 2017' },
    { idKey: 'ig2010', label: 'ปี ค.ศ. ที่แอป Instagram เปิดตัวครั้งแรกบน iOS', value: 2010, unit: 'ค.ศ.', difficulty: 'easy', min: 2002, max: 2018, step: 1, tolerance: 1, detail: 'Instagram เปิดตัวเมื่อเดือนตุลาคม ค.ศ. 2010' },
    { idKey: 'tw2006', label: 'ปี ค.ศ. ที่แพลตฟอร์ม Twitter (ปัจจุบันคือ X) เปิดตัวครั้งแรก', value: 2006, unit: 'ค.ศ.', difficulty: 'medium', min: 1998, max: 2015, step: 1, tolerance: 2, detail: 'แจ็ก ดอร์ซีย์ โพสต์ทวีตแรกในเดือนมีนาคม ค.ศ. 2006' },
    { idKey: 'spotify08', label: 'ปี ค.ศ. ที่บริการสตรีมมิงเพลง Spotify เปิดให้บริการครั้งแรกในสวีเดน', value: 2008, unit: 'ค.ศ.', difficulty: 'hard', min: 2000, max: 2018, step: 1, tolerance: 2, detail: 'Spotify เปิดตัวอย่างเป็นทางการในเดือนตุลาคม ค.ศ. 2008' },
    { idKey: 'discord15', label: 'ปี ค.ศ. ที่แอปแชตเกมเมอร์ Discord เปิดตัวครั้งแรก', value: 2015, unit: 'ค.ศ.', difficulty: 'hard', min: 2006, max: 2022, step: 1, tolerance: 2, detail: 'Discord เปิดตัวในเดือนพฤษภาคม ค.ศ. 2015' },
    { idKey: 'chatgpt22', label: 'ปี ค.ศ. ที่ OpenAI เปิดตัว ChatGPT สู่สาธารณะเป็นครั้งแรก', value: 2022, unit: 'ค.ศ.', difficulty: 'easy', min: 2015, max: 2025, step: 1, tolerance: 1, detail: 'ChatGPT เปิดตัวเมื่อวันที่ 30 พฤศจิกายน ค.ศ. 2022' },
    { idKey: 'yt100k', label: 'จำนวนผู้ติดตาม YouTube ขั้นต่ำเพื่อรับโล่เงิน (Silver Play Button) หน่วยพันคน', value: 100, unit: 'พันคน', difficulty: 'easy', min: 10, max: 500, step: 10, tolerance: 10, detail: 'โล่เงิน = 100,000 (100 พัน) ผู้ติดตาม, โล่ทอง = 1 ล้าน, โล่เพชร = 10 ล้าน' },
    { idKey: 'yt1m', label: 'จำนวนผู้ติดตาม YouTube ขั้นต่ำเพื่อรับโล่เพชร (Diamond Play Button) หน่วยล้านคน', value: 10, unit: 'ล้านคน', difficulty: 'easy', min: 1, max: 30, step: 1, tolerance: 1, detail: 'ช่องที่มีผู้ติดตามครบ 10 ล้านคนจะได้รับโล่เพชรจาก YouTube' },
  ],
});

const PI_ODD = compileGroupOddOnes({
  prefix: 'm-pi-odd',
  category: 'pop_internet',
  prompt: (g) => `ข้อใด "ไม่ใช่" ${g}?`,
  explain: (out, og, mg) => `"${out}" เป็น ${og} ไม่ใช่ ${mg}`,
  perGroup: 2,
  groups: [
    { groupName: 'แอปสตรีมมิงเพลงยอดนิยม', items: ['Spotify', 'Apple Music', 'YouTube Music', 'TIDAL'], difficulty: 'easy' },
    { groupName: 'แอปสตรีมมิงภาพยนตร์และซีรีส์', items: ['Netflix', 'Disney+', 'Prime Video', 'Max (HBO)'], difficulty: 'easy' },
    { groupName: 'แอปส่งข้อความแชตยอดนิยม', items: ['LINE', 'WhatsApp', 'Telegram', 'Messenger'], difficulty: 'easy' },
  ],
});

export const MEGA_PACK_4_QUESTIONS: TriviaQuestion[] = [
  ...LM_PUZZLES,
  ...LM_RIDDLES,
  ...LM_METRICS,
  ...LM_ODD,
  ...VE_CAR_BRANDS,
  ...VE_ENGINEERING,
  ...VE_METRICS,
  ...VE_ODD,
  ...LI_THAI_IDIOMS,
  ...LI_WORLD_WORDS,
  ...LI_METRICS,
  ...LI_ODD,
  ...PI_SLANG_CULTURE,
  ...PI_PLATFORMS_TRENDS,
  ...PI_METRICS,
  ...PI_ODD,
];
