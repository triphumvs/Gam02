import type { TriviaQuestion } from '../../types';
import { compileGroupOddOnes, compileMetricTable, compilePairTable } from './compiler';

// ============================================================================
// 11. เมืองไทยและวัฒนธรรม (thai_culture) — +96 ข้อ (รวมเดิม 26 -> ~122 ข้อ)
// ============================================================================
const TH_PROVINCE_REGIONS = compilePairTable({
  prefix: 'm-th-reg',
  category: 'thai_culture',
  choicePrompt: (s) => `จังหวัด "${s}" ตั้งอยู่ในภูมิภาคใดของประเทศไทย (ตามการแบ่ง 6 ภาคภูมิศาสตร์)?`,
  tfStatement: (s, a) => `จังหวัด${s} ตั้งอยู่ใน${a}ของประเทศไทย`,
  explain: (p) => `จังหวัด${p.subject} ตั้งอยู่ใน${p.answer}`,
  pairs: [
    { subject: 'เชียงใหม่', answer: 'ภาคเหนือ', difficulty: 'easy' },
    { subject: 'เชียงราย', answer: 'ภาคเหนือ', difficulty: 'easy' },
    { subject: 'น่าน', answer: 'ภาคเหนือ', difficulty: 'easy' },
    { subject: 'แม่ฮ่องสอน', answer: 'ภาคเหนือ', difficulty: 'easy' },
    { subject: 'ขอนแก่น', answer: 'ภาคตะวันออกเฉียงเหนือ (อีสาน)', difficulty: 'easy' },
    { subject: 'อุดรธานี', answer: 'ภาคตะวันออกเฉียงเหนือ (อีสาน)', difficulty: 'easy' },
    { subject: 'อุบลราชธานี', answer: 'ภาคตะวันออกเฉียงเหนือ (อีสาน)', difficulty: 'easy' },
    { subject: 'บุรีรัมย์', answer: 'ภาคตะวันออกเฉียงเหนือ (อีสาน)', difficulty: 'easy' },
    { subject: 'บึงกาฬ', answer: 'ภาคตะวันออกเฉียงเหนือ (อีสาน)', difficulty: 'medium' },
    { subject: 'ชลบุรี', answer: 'ภาคตะวันออก', difficulty: 'easy' },
    { subject: 'ระยอง', answer: 'ภาคตะวันออก', difficulty: 'easy' },
    { subject: 'ตราด', answer: 'ภาคตะวันออก', difficulty: 'medium' },
    { subject: 'กาญจนบุรี', answer: 'ภาคตะวันตก', difficulty: 'medium' },
    { subject: 'ประจวบคีรีขันธ์', answer: 'ภาคตะวันตก', difficulty: 'hard' },
    { subject: 'เพชรบุรี', answer: 'ภาคตะวันตก', difficulty: 'hard' },
    { subject: 'พระนครศรีอยุธยา', answer: 'ภาคกลาง', difficulty: 'easy' },
    { subject: 'สุโขทัย', answer: 'ภาคกลาง', difficulty: 'hard' },
    { subject: 'ภูเก็ต', answer: 'ภาคใต้', difficulty: 'easy' },
    { subject: 'สงขลา', answer: 'ภาคใต้', difficulty: 'easy' },
    { subject: 'นครศรีธรรมราช', answer: 'ภาคใต้', difficulty: 'easy' },
    { subject: 'สุราษฎร์ธานี', answer: 'ภาคใต้', difficulty: 'easy' },
    { subject: 'ตรัง', answer: 'ภาคใต้', difficulty: 'easy' },
  ],
});

const TH_LANDMARKS_CULTURE = compilePairTable({
  prefix: 'm-th-cul',
  category: 'thai_culture',
  choicePrompt: (s) => `สถานที่สำคัญหรือเอกลักษณ์ไทย "${s}" อยู่ที่จังหวัดใดหรือตรงกับข้อใด?`,
  tfStatement: (s, a) => `${s} อยู่ที่จังหวัดหรือตรงกับ "${a}"`,
  explain: (p) => `${p.subject}: ${p.answer}`,
  pairs: [
    { subject: 'วัดพระธาตุดอยสุเทพราชวรวิหาร', answer: 'เชียงใหม่', difficulty: 'easy' },
    { subject: 'วัดร่องขุ่น (วัดขาว)', answer: 'เชียงราย', difficulty: 'easy' },
    { subject: 'อุทยานประวัติศาสตร์พนมรุ้ง (ปราสาทหินพนมรุ้ง)', answer: 'บุรีรัมย์', difficulty: 'easy' },
    { subject: 'เกาะสมุย และเกาะพะงัน', answer: 'สุราษฎร์ธานี', difficulty: 'easy' },
    { subject: 'สะพานข้ามแม่น้ำแคว', answer: 'กาญจนบุรี', difficulty: 'easy' },
    { subject: 'อุทยานแห่งชาติภูกระดึง', answer: 'เลย', difficulty: 'easy' },
    { subject: 'เกาะช้าง และเกาะกูด', answer: 'ตราด', difficulty: 'easy' },
    { subject: 'หาดไร่เลย์ และเกาะพีพี', answer: 'กระบี่', difficulty: 'easy' },
    { subject: 'แหลมพรหมเทพ และหาดป่าตอง', answer: 'ภูเก็ต', difficulty: 'easy' },
    { subject: 'พระปฐมเจดีย์ (เจดีย์ขนาดใหญ่ที่สุดในไทย)', answer: 'นครปฐม', difficulty: 'easy' },
    { subject: 'อุทยานแห่งชาติเขาใหญ่ (ฝั่งด่านหลักและปากช่อง)', answer: 'นครราชสีมา', difficulty: 'easy' },
    { subject: 'ทะเลบัวแดง (หนองหานกุมภวาปี)', answer: 'อุดรธานี', difficulty: 'medium' },
    { subject: 'สามพันโบก (แกรนด์แคนยอนเมืองไทย)', answer: 'อุบลราชธานี', difficulty: 'medium' },
    { subject: 'ประเพณีผีตาโขน (อ.ด่านซ้าย)', answer: 'เลย', difficulty: 'easy' },
    { subject: 'ประเพณีแห่เทียนพรรษาขนาดใหญ่ระดับโลก', answer: 'อุบลราชธานี', difficulty: 'easy' },
    { subject: 'หมู่เกาะสิมิลัน และหมู่เกาะสุรินทร์', answer: 'พังงา', difficulty: 'medium' },
    { subject: 'เกาะหลีเป๊ะ (มัลดีฟส์เมืองไทย)', answer: 'สตูล', difficulty: 'medium' },
    { subject: 'ตลาดร่มหุบ (สถานีรถไฟแม่กลอง)', answer: 'สมุทรสงคราม', difficulty: 'easy' },
    { subject: 'วัดภูมินทร์ (ภาพจิตรกรรมปู่ม่านย่าม่าน กระซิบรัก)', answer: 'น่าน', difficulty: 'medium' },
    { subject: 'อุทยานประวัติศาสตร์ศรีสัชนาลัย', answer: 'สุโขทัย', difficulty: 'medium' },
    { subject: 'เขื่อนภูมิพล (เขื่อนคอนกรีตโค้งใหญ่สุดของไทย)', answer: 'ตาก', difficulty: 'medium' },
    { subject: 'เทศกาลกินเจเก่าแก่โด่งดังระดับโลกของไทย', answer: 'ภูเก็ต', difficulty: 'easy' },
  ],
});

const TH_ODD = compileGroupOddOnes({
  prefix: 'm-th-odd',
  category: 'thai_culture',
  prompt: (g) => `ข้อใด "ไม่เข้าพวก" กับกลุ่ม "${g}"?`,
  explain: (out, og, mg) => `"${out}" เป็น ${og} ไม่ใช่ ${mg}`,
  perGroup: 2,
  groups: [
    { groupName: 'อาหารพื้นเมืองภาคเหนือ', items: ['ข้าวซอย', 'ไส้อั่ว', 'น้ำพริกหนุ่ม', 'แกงฮังเล'], difficulty: 'easy' },
    { groupName: 'อาหารพื้นเมืองภาคอีสาน', items: ['ส้มตำปลาร้า', 'ลาบหมู', 'ก้อยเนื้อ', 'แกงอ่อม'], difficulty: 'easy' },
    { groupName: 'อาหารพื้นเมืองภาคใต้', items: ['แกงเหลือง (แกงส้มใต้)', 'คั่วกลิ้ง', 'ข้าวยำปักษ์ใต้', 'หมูฮ้อง'], difficulty: 'easy' },
    { groupName: 'เกาะในฝั่งทะเลอันดามัน', items: ['เกาะภูเก็ต', 'เกาะพีพี', 'เกาะสิมิลัน', 'เกาะหลีเป๊ะ'], difficulty: 'medium' },
  ],
});

// ============================================================================
// 12. ร่างกายและสุขภาพ (health_body) — +94 ข้อ (รวมเดิม 21 -> ~115 ข้อ)
// ============================================================================
const HB_ORGANS_SYSTEMS = compilePairTable({
  prefix: 'm-hb-org',
  category: 'health_body',
  choicePrompt: (s) => `อวัยวะหรือส่วนประกอบของร่างกายใดมีหน้าที่ "${s}"?`,
  tfStatement: (s, a) => `อวัยวะที่ทำหน้าที่ "${s}" คือ "${a}"`,
  explain: (p) => `${p.answer} ทำหน้าที่${p.subject}`,
  pairs: [
    { subject: 'กรองของเสียออกจากเลือดและสร้างปัสสาวะ', answer: 'ไต (Kidney)', difficulty: 'easy' },
    { subject: 'แลกเปลี่ยนก๊าซออกซิเจนและคาร์บอนไดออกไซด์ขณะหายใจ', answer: 'ปอด (Lungs)', difficulty: 'easy' },
    { subject: 'ผลิตน้ำดีและช่วยกำจัดสารพิษในกระแสเลือด', answer: 'ตับ (Liver)', difficulty: 'easy' },
    { subject: 'ผลิตฮอร์โมนอินซูลินเพื่อควบคุมระดับน้ำตาลในเลือด', answer: 'ตับอ่อน (Pancreas)', difficulty: 'medium' },
    { subject: 'ควบคุมการทรงตัวและการประสานงานของกล้ามเนื้อ', answer: 'สมองน้อย (Cerebellum)', difficulty: 'medium' },
    { subject: 'ลำเลียงเลือดที่มีออกซิเจนสูงออกจากหัวใจไปเลี้ยงร่างกาย', answer: 'หลอดเลือดแดง (Artery)', difficulty: 'easy' },
    { subject: 'ต่อสู้กับเชื้อโรคและสิ่งแปลกปลอมในระบบภูมิคุ้มกัน', answer: 'เม็ดเลือดขาว', difficulty: 'easy' },
    { subject: 'ช่วยให้เลือดแข็งตัวและหยุดไหลเมื่อเกิดบาดแผล', answer: 'เกล็ดเลือด (Platelets)', difficulty: 'easy' },
    { subject: 'ควบคุมปริมาณแสงที่ผ่านเข้าสู่ลูกตา', answer: 'ม่านตาและรูม่านตา', difficulty: 'easy' },
    { subject: 'รับภาพและเปลี่ยนแสงเป็นสัญญาณประสาทส่งสู่สมอง', answer: 'จอประสาทตา (Retina)', difficulty: 'medium' },
    { subject: 'หดและคลายตัวเพื่อช่วยในการหายใจเข้า-ออกใต้ปอด', answer: 'กะบังลม (Diaphragm)', difficulty: 'medium' },
    { subject: 'เชื่อมต่อกล้ามเนื้อเข้ากับกระดูก', answer: 'เส้นเอ็นกล้ามเนื้อ (Tendon)', difficulty: 'hard' },
    { subject: 'เชื่อมต่อกระดูกเข้ากับกระดูกตามข้อต่อ', answer: 'เอ็นยึดข้อ (Ligament)', difficulty: 'hard' },
    { subject: 'ผลิตฮอร์โมนควบคุมอัตราการเผาผลาญพลังงานของร่างกายบริเวณลำคอ', answer: 'ต่อมไทรอยด์ (Thyroid)', difficulty: 'medium' },
    { subject: 'ดูดซึมสารอาหารส่วนใหญ่เข้าสู่กระแสเลือด', answer: 'ลำไส้เล็ก', difficulty: 'easy' },
    { subject: 'เก็บสะสมและปรับความเข้มข้นของน้ำดีก่อนส่งไปย่อยไขมัน', answer: 'ถุงน้ำดี', difficulty: 'medium' },
    { subject: 'รับสัญญาณประสาทการได้ยินและการทรงตัวในหูชั้นใน', answer: 'คอเคลีย (Cochlea)', difficulty: 'hard' },
    { subject: 'สร้างเม็ดเลือดแดงและเม็ดเลือดขาวใหม่ให้ร่างกาย', answer: 'ไขกระดูก (Bone Marrow)', difficulty: 'medium' },
    { subject: 'ป้องกันอาหารไม่ให้ตกลงสู่หลอดลมขณะกลืน', answer: 'ฝาปิดกล่องเสียง (Epiglottis)', difficulty: 'hard' },
    { subject: 'ผลิตเม็ดสีเมลานินที่กำหนดสีผิวและสีผม', answer: 'เซลล์เมลาโนไซต์', difficulty: 'hard' },
  ],
});

const HB_NUTRIENTS_HEALTH = compilePairTable({
  prefix: 'm-hb-nut',
  category: 'health_body',
  choicePrompt: (s) => `สารอาหารหรือความรู้สุขภาพข้อใดตรงกับ "${s}"?`,
  tfStatement: (s, a) => `${s} คือ "${a}"`,
  explain: (p) => `${p.subject}: ${p.answer}`,
  pairs: [
    { subject: 'วิตามินที่ช่วยบำรุงสายตาและการมองเห็นในที่มืด (พบมากในแครอต)', answer: 'วิตามิน A', difficulty: 'easy' },
    { subject: 'แร่ธาตุสำคัญในการสร้างเม็ดเลือดแดงและป้องกันภาวะโลหิตจาง', answer: 'ธาตุเหล็ก (Iron)', difficulty: 'easy' },
    { subject: 'แร่ธาตุหลักที่จำเป็นต่อความแข็งแรงของกระดูกและฟัน', answer: 'แคลเซียม (Calcium)', difficulty: 'easy' },
    { subject: 'แร่ธาตุในเกลือสมุทรที่ช่วยป้องกันโรคคอพอก', answer: 'ไอโอดีน (Iodine)', difficulty: 'easy' },
    { subject: 'สารอาหารหลักที่ช่วยซ่อมแซมส่วนที่สึกหรอและสร้างกล้ามเนื้อ', answer: 'โปรตีน (Protein)', difficulty: 'easy' },
    { subject: 'กรดไขมันดีที่พบมากในปลาทะเลน้ำลึกอย่างแซลมอนและทูน่า', answer: 'โอเมก้า-3 (Omega-3)', difficulty: 'easy' },
    { subject: 'จุลินทรีย์ชนิดดีในโยเกิร์ตและกิมจิที่ช่วยปรับสมดุลลำไส้', answer: 'โพรไบโอติกส์ (Probiotics)', difficulty: 'easy' },
    { subject: 'ดัชนีมาตรฐานที่ใช้ประเมินความสมดุลระหว่างน้ำหนักตัวกับส่วนสูง', answer: 'ค่า BMI (Body Mass Index)', difficulty: 'easy' },
    { subject: 'วิตามินที่มีบทบาทสำคัญในการแข็งตัวของเลือด', answer: 'วิตามิน K', difficulty: 'hard' },
    { subject: 'วิตามินกลุ่มที่จำเป็นต่อระบบประสาทและการสร้างเม็ดเลือด (มักขาดในผู้ไม่กินเนื้อสัตว์)', answer: 'วิตามิน B12', difficulty: 'medium' },
    { subject: 'ช่วงการนอนหลับที่ลูกตากรอกไปมาเร็วและมักเกิดความฝันชัดเจน', answer: 'ระยะ REM Sleep', difficulty: 'medium' },
    { subject: 'การขาดวิตามิน B1 อย่างรุนแรงทำให้เกิดโรคใด', answer: 'โรคเหน็บชา (Beriberi)', difficulty: 'medium' },
    { subject: 'ฮอร์โมนที่ร่างกายหลั่งเมื่อออกกำลังกายช่วยลดความเจ็บปวดและทำให้รู้สึกดี', answer: 'เอนดอร์ฟิน (Endorphin)', difficulty: 'easy' },
    { subject: 'ฮอร์โมนความเครียดหลักที่หลั่งจากต่อมหมวกไต', answer: 'คอร์ติซอล (Cortisol)', difficulty: 'medium' },
    { subject: 'หน่วยวัดความดันโลหิตมาตรฐานทางการแพทย์', answer: 'มิลลิเมตรปรอท (mmHg)', difficulty: 'medium' },
    { subject: 'อวัยวะหรือเนื้อเยื่อที่แข็งที่สุดในร่างกายมนุษย์', answer: 'สารเคลือบฟัน (Enamel)', difficulty: 'medium' },
    { subject: 'ภาวะความดันโลหิตปกติมาตรฐานในผู้ใหญ่วัยหนุ่มสาวอยู่ที่ประมาณเท่าไร', answer: 'ต่ำกว่า 120/80 mmHg', difficulty: 'easy' },
    { subject: 'กล้ามเนื้อที่ทำงานหนักต่อเนื่องไม่หยุดพักตลอดชีวิตตั้งแต่ก่อนเกิด', answer: 'กล้ามเนื้อหัวใจ', difficulty: 'easy' },
  ],
});

const HB_METRICS = compileMetricTable({
  prefix: 'm-hb-met',
  category: 'health_body',
  estimatePrompt: (e) => `ตัวเลขสุขภาพมาตรฐานของ "${e.label}" อยู่ที่ประมาณเท่าไร?`,
  includeOrder: false,
  entries: [
    { idKey: 'sleep', label: 'ชั่วโมงการนอนหลับที่แพทย์แนะนำสำหรับผู้ใหญ่ต่อคืน', value: 8, unit: 'ชั่วโมง', difficulty: 'easy', min: 3, max: 14, step: 1, tolerance: 1, detail: 'ผู้ใหญ่ควรนอนหลับอย่างมีคุณภาพ 7–9 ชั่วโมงต่อคืน (เฉลี่ย 8 ชม.)' },
    { idKey: 'bpm', label: 'อัตราการเต้นหัวใจขณะพักเฉลี่ยของคนปกติ (ครั้งต่อนาที)', value: 72, unit: 'ครั้ง/นาที', difficulty: 'easy', min: 35, max: 130, step: 1, tolerance: 10, detail: 'อัตราการเต้นหัวใจขณะพักปกติอยู่ในช่วง 60–100 ครั้ง/นาที (เฉลี่ย ~72)' },
    { idKey: 'ribs', label: 'จำนวนกระดูกซี่โครงทั้งหมดในร่างกายมนุษย์ (รวมซ้ายและขวา)', value: 24, unit: 'ชิ้น', difficulty: 'medium', min: 10, max: 40, step: 2, tolerance: 2, detail: 'มนุษย์มีกระดูกซี่โครง 12 คู่ รวม 24 ชิ้นเท่ากันทั้งชายและหญิง' },
    { idKey: 'bloodl', label: 'ปริมาณเลือดทั้งหมดในร่างกายผู้ใหญ่โดยเฉลี่ย (ลิตร)', value: 5, unit: 'ลิตร', difficulty: 'medium', min: 1, max: 12, step: 1, tolerance: 1, detail: 'ผู้ใหญ่มีเลือดในร่างกายเฉลี่ยประมาณ 4.5–5.5 ลิตร' },
    { idKey: 'spine', label: 'จำนวนกระดูกสันหลังส่วนคอ (Cervical Vertebrae) ของมนุษย์ (เท่ากับยีราฟ!)', value: 7, unit: 'ชิ้น', difficulty: 'hard', min: 3, max: 20, step: 1, tolerance: 1, detail: 'สัตว์เลี้ยงลูกด้วยนมเกือบทุกชนิดรวมทั้งมนุษย์และยีราฟมีกระดูกคอ 7 ชิ้นเท่ากัน' },
    { idKey: 'calday', label: 'พลังงานแคลอรีมาตรฐานที่ใช้อ้างอิงบนฉลากโภชนาการผู้ใหญ่ต่อวัน', value: 2000, unit: 'kcal', difficulty: 'easy', min: 800, max: 4000, step: 100, tolerance: 200, detail: 'ฉลากโภชนาการสากลและไทยใช้เกณฑ์อ้างอิงที่ 2,000 กิโลแคลอรีต่อวัน' },
    { idKey: 'babyteeth', label: 'จำนวนฟันน้ำนมทั้งหมดของเด็กเล็ก', value: 20, unit: 'ซี่', difficulty: 'easy', min: 8, max: 36, step: 2, tolerance: 2, detail: 'เด็กเล็กมีฟันน้ำนม 20 ซี่ ก่อนค่อยๆ เปลี่ยนเป็นฟันแท้ 32 ซี่' },
    { idKey: 'brainpct', label: 'สัดส่วนพลังงานออกซิเจนและแคลอรีที่สมองใช้เทียบกับทั้งร่างกาย', value: 20, unit: '%', difficulty: 'hard', min: 5, max: 60, step: 1, tolerance: 4, detail: 'สมองหนักเพียง ~2% ของตัว แต่ใช้พลังงานถึงประมาณ 20% ของทั้งร่างกาย!' },
  ],
});

const HB_ODD = compileGroupOddOnes({
  prefix: 'm-hb-odd',
  category: 'health_body',
  prompt: (g) => `ข้อใด "ไม่ใช่" ${g}?`,
  explain: (out, og, mg) => `"${out}" เป็น ${og} ไม่ใช่ ${mg}`,
  perGroup: 2,
  groups: [
    { groupName: 'อวัยวะในระบบทางเดินอาหาร', items: ['กระเพาะอาหาร', 'ลำไส้เล็ก', 'ลำไส้ใหญ่', 'หลอดอาหาร'], difficulty: 'easy' },
    { groupName: 'อวัยวะในระบบทางเดินหายใจ', items: ['จมูก', 'หลอดลม', 'ปอด', 'ถุงลมปอด'], difficulty: 'easy' },
    { groupName: 'หมู่เลือดในระบบ ABO', items: ['หมู่ A', 'หมู่ B', 'หมู่ AB', 'หมู่ O'], difficulty: 'easy' },
  ],
});

// ============================================================================
// 13. ธุรกิจ การเงิน และแบรนด์ดัง (business_money) — +96 ข้อ (รวมเดิม 21 -> ~117 ข้อ)
// ============================================================================
const BM_BRAND_ORIGINS = compilePairTable({
  prefix: 'm-bm-ori',
  category: 'business_money',
  choicePrompt: (s) => `แบรนด์ระดับโลก "${s}" มีประเทศต้นกำเนิดอยู่ที่ใด?`,
  tfStatement: (s, a) => `แบรนด์ "${s}" มีต้นกำเนิดจากประเทศ${a}`,
  explain: (p) => `${p.subject} ก่อตั้งในประเทศ${p.answer}`,
  pairs: [
    { subject: 'LEGO (ตัวต่อพลาสติก)', answer: 'เดนมาร์ก', difficulty: 'medium' },
    { subject: 'Spotify (สตรีมมิงเพลง)', answer: 'สวีเดน', difficulty: 'medium' },
    { subject: 'Uniqlo (แฟชั่นไลฟ์สไตล์)', answer: 'ญี่ปุ่น', difficulty: 'easy' },
    { subject: 'Sony และ Nintendo', answer: 'ญี่ปุ่น', difficulty: 'easy' },
    { subject: 'Samsung และ LG', answer: 'เกาหลีใต้', difficulty: 'easy' },
    { subject: 'Zara (กลุ่ม Inditex)', answer: 'สเปน', difficulty: 'medium' },
    { subject: 'Louis Vuitton และ Chanel', answer: 'ฝรั่งเศส', difficulty: 'easy' },
    { subject: 'Gucci และ Prada', answer: 'อิตาลี', difficulty: 'easy' },
    { subject: 'Rolex และ Nestlé', answer: 'สวิตเซอร์แลนด์', difficulty: 'easy' },
    { subject: 'Adidas และ Puma', answer: 'เยอรมนี', difficulty: 'easy' },
    { subject: 'Red Bull (ต้นกำเนิดสูตรกระทิงแดง)', answer: 'ไทยและออสเตรีย', difficulty: 'medium' },
    { subject: 'Dyson (เครื่องดูดฝุ่นและไดร์เป่าผม)', answer: 'สหราชอาณาจักร', difficulty: 'medium' },
    { subject: 'Alibaba และ Xiaomi', answer: 'จีน', difficulty: 'easy' },
    { subject: 'TSMC (ผู้ผลิตชิปอันดับ 1 ของโลก)', answer: 'ไต้หวัน', difficulty: 'medium' },
    { subject: 'ASUS และ Acer', answer: 'ไต้หวัน', difficulty: 'medium' },
    { subject: 'ASML (ผู้ผลิตเครื่องพิมพ์ชิป EUV)', answer: 'เนเธอร์แลนด์', difficulty: 'hard' },
    { subject: 'Nokia', answer: 'ฟินแลนด์', difficulty: 'medium' },
    { subject: 'McDonald’s และ Coca-Cola', answer: 'สหรัฐอเมริกา', difficulty: 'easy' },
    { subject: 'Shopee (กลุ่ม Sea Limited)', answer: 'สิงคโปร์', difficulty: 'medium' },
    { subject: 'Grab (ซูเปอร์แอปเรียกรถ/ส่งอาหาร)', answer: 'มาเลเซีย / สิงคโปร์', difficulty: 'medium' },
  ],
});

const BM_FINANCE_TERMS = compilePairTable({
  prefix: 'm-bm-fin',
  category: 'business_money',
  choicePrompt: (s) => `ศัพท์ธุรกิจและการเงิน "${s}" หมายถึงอะไร?`,
  tfStatement: (s, a) => `ในโลกธุรกิจและการเงิน "${s}" หมายถึง "${a}"`,
  explain: (p) => `${p.subject}: ${p.answer}`,
  pairs: [
    { subject: 'GDP (Gross Domestic Product)', answer: 'ผลิตภัณฑ์มวลรวมในประเทศ (มูลค่าเศรษฐกิจรวม)', difficulty: 'easy' },
    { subject: 'ROI (Return on Investment)', answer: 'อัตราผลตอบแทนจากการลงทุน', difficulty: 'easy' },
    { subject: 'B2B (Business-to-Business)', answer: 'การทำธุรกิจขายสินค้า/บริการระหว่างองค์กรกับองค์กร', difficulty: 'easy' },
    { subject: 'B2C (Business-to-Consumer)', answer: 'การขายสินค้า/บริการตรงถึงผู้บริโภครายย่อย', difficulty: 'easy' },
    { subject: 'CEO (Chief Executive Officer)', answer: 'ประธานเจ้าหน้าที่บริหารสูงสุดของบริษัท', difficulty: 'easy' },
    { subject: 'CFO (Chief Financial Officer)', answer: 'ประธานเจ้าหน้าที่ฝ่ายการเงิน', difficulty: 'easy' },
    { subject: 'เงินปันผล (Dividend)', answer: 'ส่วนแบ่งกำไรที่บริษัทจ่ายคืนให้แก่ผู้ถือหุ้น', difficulty: 'easy' },
    { subject: 'ดอกเบี้ยทบต้น (Compound Interest)', answer: 'ดอกเบี้ยที่คิดจากทั้งเงินต้นและดอกเบี้ยสะสมเดิม', difficulty: 'easy' },
    { subject: 'ETF (Exchange-Traded Fund)', answer: 'กองทุนรวมดัชนีที่ซื้อขายได้เหมือนหุ้นบนกระดาน', difficulty: 'medium' },
    { subject: 'P/E Ratio', answer: 'อัตราส่วนราคาหุ้นต่อกำไรสุทธิต่อหุ้น', difficulty: 'hard' },
    { subject: 'พันธบัตรรัฐบาล (Government Bond)', answer: 'ตราสารหนี้ที่รัฐบาลออกเพื่อระดมทุน มีความเสี่ยงต่ำ', difficulty: 'medium' },
    { subject: 'ดัชนี S&P 500', answer: 'ดัชนีหุ้น 500 บริษัทขนาดใหญ่ชั้นนำของสหรัฐอเมริกา', difficulty: 'medium' },
    { subject: 'สกุลเงินปอนด์สเตอร์ลิง (GBP)', answer: 'สกุลเงินอย่างเป็นทางการของสหราชอาณาจักร', difficulty: 'easy' },
    { subject: 'สกุลเงินวอน (KRW)', answer: 'สกุลเงินอย่างเป็นทางการของเกาหลีใต้', difficulty: 'easy' },
    { subject: 'สกุลเงินรูปี (INR)', answer: 'สกุลเงินอย่างเป็นทางการของประเทศอินเดีย', difficulty: 'easy' },
    { subject: 'สกุลเงินหยวน / เหรินหมินปี้ (CNY)', answer: 'สกุลเงินอย่างเป็นทางการของประเทศจีน', difficulty: 'easy' },
    { subject: 'สกุลเงินดอง (VND)', answer: 'สกุลเงินอย่างเป็นทางการของประเทศเวียดนาม', difficulty: 'easy' },
    { subject: 'สกุลเงินริงกิต (MYR)', answer: 'สกุลเงินอย่างเป็นทางการของประเทศมาเลเซีย', difficulty: 'easy' },
    { subject: 'KPI (Key Performance Indicator)', answer: 'ดัชนีชี้วัดความสำเร็จของงานตามเป้าหมาย', difficulty: 'easy' },
    { subject: 'OEM (Original Equipment Manufacturer)', answer: 'โรงงานรับจ้างผลิตสินค้าตามแบบและแบรนด์ของลูกค้า', difficulty: 'medium' },
  ],
});

const BM_METRICS = compileMetricTable({
  prefix: 'm-bm-met',
  category: 'business_money',
  estimatePrompt: (e) => `ตัวเลขธุรกิจและการเงินของ "${e.label}" คือเท่าไร?`,
  includeOrder: false,
  entries: [
    { idKey: 'sp500', label: 'จำนวนบริษัทขนาดใหญ่สหรัฐฯ ที่อยู่ในดัชนี S&P 500', value: 500, unit: 'บริษัท', difficulty: 'easy', min: 100, max: 1000, step: 25, tolerance: 25, detail: 'S&P 500 ติดตามผลประกอบการของบริษัทมหาชนใหญ่ที่สุดราว 500 แห่งในสหรัฐฯ' },
    { idKey: 'set50', label: 'จำนวนหุ้นขนาดใหญ่สภาพคล่องสูงในดัชนี SET50 ของไทย', value: 50, unit: 'บริษัท', difficulty: 'easy', min: 10, max: 150, step: 5, tolerance: 5, detail: 'ดัชนี SET50 คัดเลือกหุ้นไทยขนาดใหญ่ที่สุด 50 อันดับแรก' },
    { idKey: 'btc21', label: 'เพดานจำนวนเหรียญ Bitcoin สูงสุดที่สามารถขุดได้ทั้งหมด (ล้าน BTC)', value: 21, unit: 'ล้านเหรียญ', difficulty: 'medium', min: 5, max: 100, step: 1, tolerance: 2, detail: 'โปรโตคอล Bitcoin กำหนดจำนวนเหรียญสูงสุดไว้ไม่เกิน 21 ล้านเหรียญ' },
    { idKey: 'apple76', label: 'ปี ค.ศ. ที่สตีฟ จ็อบส์ และ สตีฟ วอซเนียก ก่อตั้งบริษัท Apple', value: 1976, unit: 'ค.ศ.', difficulty: 'medium', min: 1960, max: 1995, step: 1, tolerance: 2, detail: 'Apple Computer ก่อตั้งเมื่อวันที่ 1 เมษายน ค.ศ. 1976' },
    { idKey: 'ms75', label: 'ปี ค.ศ. ที่บิล เกตส์ และ พอล อัลเลน ก่อตั้งบริษัท Microsoft', value: 1975, unit: 'ค.ศ.', difficulty: 'medium', min: 1960, max: 1995, step: 1, tolerance: 2, detail: 'Microsoft ก่อตั้งเมื่อวันที่ 4 เมษายน ค.ศ. 1975' },
    { idKey: 'tesla03', label: 'ปี ค.ศ. ที่บริษัทผลิตรถไฟฟ้า Tesla ก่อตั้งขึ้น', value: 2003, unit: 'ค.ศ.', difficulty: 'hard', min: 1990, max: 2018, step: 1, tolerance: 2, detail: 'Tesla Motors ก่อตั้งในปี ค.ศ. 2003 ก่อนที่อีลอน มัสก์จะเข้าร่วมลงทุนในปี 2004' },
  ],
});

const BM_ODD = compileGroupOddOnes({
  prefix: 'm-bm-odd',
  category: 'business_money',
  prompt: (g) => `ข้อใด "ไม่ใช่" ${g}?`,
  explain: (out, og, mg) => `"${out}" เป็น ${og} ไม่ใช่ ${mg}`,
  perGroup: 2,
  groups: [
    { groupName: 'กลุ่มบริษัทเทคโนโลยียักษ์ใหญ่สหรัฐฯ', items: ['Apple', 'Microsoft', 'Alphabet (Google)', 'NVIDIA'], difficulty: 'easy' },
    { groupName: 'แบรนด์แฟชั่นหรูจากยุโรป', items: ['Louis Vuitton', 'Chanel', 'Gucci', 'Hermès'], difficulty: 'easy' },
    { groupName: 'เครือข่ายบัตรชำระเงินระดับโลก', items: ['Visa', 'Mastercard', 'American Express', 'JCB'], difficulty: 'medium' },
  ],
});

// ============================================================================
// 14. ศิลปะ หนังสือ และสถาปัตยกรรม (art_literature) — +94 ข้อ (รวมเดิม 21 -> ~115 ข้อ)
// ============================================================================
const AL_MASTERPIECES = compilePairTable({
  prefix: 'm-al-art',
  category: 'art_literature',
  choicePrompt: (s) => `ผลงานศิลปะระดับโลก "${s}" เป็นฝีมือของศิลปินท่านใด?`,
  tfStatement: (s, a) => `ผลงานศิลปะ "${s}" สร้างสรรค์โดย ${a}`,
  explain: (p) => `${p.subject} เป็นผลงานของ ${p.answer}`,
  pairs: [
    { subject: 'ภาพวาด The Last Supper (อาหารค่ำมื้อสุดท้าย)', answer: 'เลโอนาร์โด ดา วินชี', difficulty: 'easy' },
    { subject: 'ประติมากรรมหินอ่อน David และเพดานโบสถ์ซิสทีน', answer: 'ไมเคิลแองเจโล (Michelangelo)', difficulty: 'easy' },
    { subject: 'ภาพวาด The Scream (เสียงกรีดร้อง)', answer: 'เอดเวิร์ด มุงก์ (Edvard Munch)', difficulty: 'easy' },
    { subject: 'ภาพวาด Guernica (เกอร์นิกา)', answer: 'ปาโบล ปิกัสโซ (Pablo Picasso)', difficulty: 'medium' },
    { subject: 'ภาพวาดนาฬิกาละลาย The Persistence of Memory', answer: 'ซัลวาดอร์ ดาลี (Salvador Dalí)', difficulty: 'medium' },
    { subject: 'ภาพวาด Girl with a Pearl Earring (หญิงสาวกับต่างหูมุก)', answer: 'โยฮันเนิส เฟอร์เมร์ (Vermeer)', difficulty: 'medium' },
    { subject: 'ภาพวาดสระบัว Water Lilies (แนวดื่มด่ำแสงเงา)', answer: 'โคลด โมเนต์ (Claude Monet)', difficulty: 'medium' },
    { subject: 'ภาพวาด The Birth of Venus (กำเนิดวีนัส)', answer: 'ซานโดร บอตติเชลลี', difficulty: 'hard' },
    { subject: 'งานศิลปะกระป๋องซุป Campbell’s และมาริลีน มอนโร ป็อปอาร์ต', answer: 'แอนดี วอร์ฮอล (Andy Warhol)', difficulty: 'medium' },
    { subject: 'งานศิลปะจุดลายโพลกาดอตและฟักทองลายจุด', answer: 'ยาโยอิ คุซามะ (Yayoi Kusama)', difficulty: 'easy' },
    { subject: 'ภาพสตรีตอาร์ตพ่นสเปรย์เด็กหญิงกับลูกโป่งสีแดง (Girl with Balloon)', answer: 'แบงก์ซี (Banksy)', difficulty: 'easy' },
    { subject: 'ภาพวาดดอกทานตะวัน (Sunflowers)', answer: 'วินเซนต์ แวน โก๊ะ', difficulty: 'easy' },
    { subject: 'ประติมากรรมสำริด The Thinker (คนครุ่นคิด)', answer: 'โอกุสต์ โรแดง (Auguste Rodin)', difficulty: 'hard' },
    { subject: 'ภาพเหมือนตนเองคิ้วหนาที่เป็นเอกลักษณ์ของศิลปินหญิงเม็กซิกัน', answer: 'ฟรีดา คาห์โล (Frida Kahlo)', difficulty: 'medium' },
    { subject: 'บ้านดำ (พิพิธภัณฑ์บ้านดำ จ.เชียงราย)', answer: 'ถวัลย์ ดัชนี', difficulty: 'medium' },
    { subject: 'ภาพวาด The Night Watch (การเฝ้ายามราตรี)', answer: 'แรมบรันต์ (Rembrandt)', difficulty: 'hard' },
  ],
});

const AL_BOOKS = compilePairTable({
  prefix: 'm-al-bk',
  category: 'art_literature',
  choicePrompt: (s) => `หนังสือหรือวรรณกรรมชื่อดัง "${s}" ประพันธ์โดยนักเขียนท่านใด?`,
  tfStatement: (s, a) => `หนังสือเรื่อง "${s}" เขียนโดย ${a}`,
  explain: (p) => `"${p.subject}" เป็นผลงานประพันธ์ของ ${p.answer}`,
  pairs: [
    { subject: 'The Lord of the Rings และ The Hobbit', answer: 'เจ. อาร์. อาร์. โทลคีน (J.R.R. Tolkien)', difficulty: 'easy' },
    { subject: 'Harry Potter (แฮร์รี พอตเตอร์)', answer: 'เจ. เค. โรว์ลิง (J.K. Rowling)', difficulty: 'easy' },
    { subject: 'A Song of Ice and Fire (Game of Thrones)', answer: 'จอร์จ อาร์. อาร์. มาร์ติน', difficulty: 'easy' },
    { subject: 'Sherlock Holmes (เชอร์ล็อก โฮล์มส์)', answer: 'อาเธอร์ โคนัน ดอยล์', difficulty: 'easy' },
    { subject: 'Murder on the Orient Express (นักสืบปัวโรต์)', answer: 'อกาธา คริสตี (Agatha Christie)', difficulty: 'medium' },
    { subject: 'Pride and Prejudice (สาวทรงเสน่ห์)', answer: 'เจน ออสเตน (Jane Austen)', difficulty: 'medium' },
    { subject: 'Frankenstein (แฟรงเกนสไตน์)', answer: 'แมรี เชลลีย์ (Mary Shelley)', difficulty: 'medium' },
    { subject: 'Animal Farm (แอนิมอล ฟาร์ม)', answer: 'จอร์จ ออร์เวลล์ (George Orwell)', difficulty: 'easy' },
    { subject: 'The Great Gatsby', answer: 'เอฟ. สกอตต์ ฟิตซ์เจอรัลด์', difficulty: 'hard' },
    { subject: 'Sapiens: ประวัติย่อมนุษยชาติ', answer: 'ยูวัล โนอาห์ แฮรารี (Yuval Noah Harari)', difficulty: 'easy' },
    { subject: 'Atomic Habits (เพราะชีวิตดีได้กว่าที่เป็น)', answer: 'เจมส์ เคลียร์ (James Clear)', difficulty: 'easy' },
    { subject: 'Rich Dad Poor Dad (พ่อรวยสอนลูก)', answer: 'โรเบิร์ต คิโยซากิ', difficulty: 'easy' },
    { subject: 'The Art of War (ตำราพิชัยสงคราม)', answer: 'ซุนวู (Sun Tzu)', difficulty: 'easy' },
    { subject: 'สามก๊ก (Romance of the Three Kingdoms)', answer: 'หลอก้วนจง', difficulty: 'medium' },
    { subject: 'คู่กรรม (โกโบริกับอังศุมาลิน)', answer: 'ทมยันตี', difficulty: 'easy' },
    { subject: 'สี่แผ่นดิน', answer: 'ม.ร.ว.คึกฤทธิ์ ปราโมช', difficulty: 'medium' },
    { subject: 'ความสุขของกะทิ (รางวัลซีไรต์)', answer: 'งามพรรณ เวชชาชีวะ', difficulty: 'medium' },
    { subject: 'The Chronicles of Narnia (นาร์เนีย)', answer: 'ซี. เอส. ลูอิส (C.S. Lewis)', difficulty: 'medium' },
    { subject: 'Dune (ดูน ภาคต้นฉบับนิยายไซไฟ)', answer: 'แฟรงก์ เฮอร์เบิร์ต (Frank Herbert)', difficulty: 'hard' },
    { subject: 'Alice’s Adventures in Wonderland', answer: 'ลูอิส แคร์รอลล์ (Lewis Carroll)', difficulty: 'medium' },
  ],
});

const AL_ARCH = compilePairTable({
  prefix: 'm-al-arc',
  category: 'art_literature',
  choicePrompt: (s) => `สถาปัตยกรรมหรือสิ่งก่อสร้างระดับโลก "${s}" ตั้งอยู่ที่ใด?`,
  tfStatement: (s, a) => `สถาปัตยกรรม "${s}" ตั้งอยู่ที่${a}`,
  explain: (p) => `${p.subject} ตั้งอยู่ที่${p.answer}`,
  pairs: [
    { subject: 'วิหารพาร์เธนอน (Parthenon)', answer: 'กรุงเอเธนส์ (กรีซ)', difficulty: 'easy' },
    { subject: 'มหาวิหารน็อทร์-ดาม (Notre-Dame)', answer: 'กรุงปารีส (ฝรั่งเศส)', difficulty: 'easy' },
    { subject: 'พระราชวังแวร์ซาย (Palace of Versailles)', answer: 'ฝรั่งเศส', difficulty: 'easy' },
    { subject: 'มหาวิหารเซนต์ปีเตอร์ (St. Peter’s Basilica)', answer: 'นครรัฐวาติกัน', difficulty: 'medium' },
    { subject: 'วิหารฮาเกียโซเฟีย (Hagia Sophia)', answer: 'อิสตันบูล (ตุรกี)', difficulty: 'medium' },
    { subject: 'พระราชวังต้องห้าม (Forbidden City)', answer: 'กรุงปักกิ่ง (จีน)', difficulty: 'easy' },
    { subject: 'พระราชวังอาลัมบรา (Alhambra)', answer: 'กรานาดา (สเปน)', difficulty: 'hard' },
    { subject: 'ปราสาทฮิเมจิ (ปราสาทนกกระสาขาว)', answer: 'เฮียวโงะ (ญี่ปุ่น)', difficulty: 'medium' },
  ],
});

const AL_ODD = compileGroupOddOnes({
  prefix: 'm-al-odd',
  category: 'art_literature',
  prompt: (g) => `ข้อใด "ไม่ใช่" ${g}?`,
  explain: (out, og, mg) => `"${out}" เป็น ${og} ไม่ใช่ ${mg}`,
  perGroup: 2,
  groups: [
    { groupName: 'ศิลปินเอกยุคเรอเนซองส์อิตาลี', items: ['เลโอนาร์โด ดา วินชี', 'ไมเคิลแองเจโล', 'ราฟาเอล', 'โดนาเตลโล'], difficulty: 'medium' },
    { groupName: 'เครื่องดนตรีประเภทเครื่องสาย (Strings)', items: ['ไวโอลิน', 'เชลโล', 'วิโอลา', 'ดับเบิลเบส'], difficulty: 'easy' },
    { groupName: 'แนวสถาปัตยกรรมยุโรป', items: ['โกธิค (Gothic)', 'บาโรก (Baroque)', 'นีโอคลาสสิก', 'อาร์ตเดโค'], difficulty: 'hard' },
  ],
});

// ============================================================================
// 15. ตำนาน เทพปกรณัม และความเชื่อ (myth_religion) — +96 ข้อ (รวมเดิม 21 -> ~117 ข้อ)
// ============================================================================
const MR_GODS = compilePairTable({
  prefix: 'm-mr-god',
  category: 'myth_religion',
  choicePrompt: (s) => `เทพเจ้าหรือเทพีในตำนาน "${s}" เป็นเทพแห่งสิ่งใด?`,
  tfStatement: (s, a) => `เทพ "${s}" เป็นเทพแห่ง${a}`,
  explain: (p) => `${p.subject} คือเทพแห่ง${p.answer}`,
  pairs: [
    { subject: 'อาธีนา (Athena — กรีก)', answer: 'ปัญญาและยุทธศาสตร์การรบ', difficulty: 'easy' },
    { subject: 'อโฟรไดท์ (Aphrodite — กรีก)', answer: 'ความรักและความงาม', difficulty: 'easy' },
    { subject: 'แอรีส (Ares — กรีก)', answer: 'สงครามและความดุดัน', difficulty: 'easy' },
    { subject: 'ฮาเดส (Hades — กรีก)', answer: 'ยมโลกและวิญญาณผู้ล่วงลับ', difficulty: 'easy' },
    { subject: 'อพอลโล (Apollo — กรีก)', answer: 'ดวงอาทิตย์ ดนตรี และการพยากรณ์', difficulty: 'easy' },
    { subject: 'อาร์เทมิส (Artemis — กรีก)', answer: 'ดวงจันทร์และการล่าสัตว์', difficulty: 'medium' },
    { subject: 'เฮอร์มีส (Hermes — กรีก)', answer: 'การสื่อสาร การเดินทาง และการค้า', difficulty: 'medium' },
    { subject: 'เฮฟเฟสตัส (Hephaestus — กรีก)', answer: 'ไฟและการตีเหล็กช่างฝีมือ', difficulty: 'hard' },
    { subject: 'ไดโอนีซัส (Dionysus — กรีก)', answer: 'ไวน์และการเฉลิมฉลอง', difficulty: 'medium' },
    { subject: 'ดีมิเทอร์ (Demeter — กรีก)', answer: 'เกษตรกรรมและความอุดมสมบูรณ์', difficulty: 'hard' },
    { subject: 'โอดิน (Odin — นอร์ส)', answer: 'ปัญญา เวทมนตร์ และราชาแห่งแอสการ์ด', difficulty: 'easy' },
    { subject: 'เฟรย่า (Freya — นอร์ส)', answer: 'ความรัก ความงาม และวาลคิรี', difficulty: 'medium' },
    { subject: 'โลกิ (Loki — นอร์ส)', answer: 'กลอุบาย การจำแลงกาย และความปั่นป่วน', difficulty: 'easy' },
    { subject: 'รา (Ra — อียิปต์)', answer: 'ดวงอาทิตย์ผู้ยิ่งใหญ่แห่งอียิปต์', difficulty: 'easy' },
    { subject: 'ฮอรัส (Horus — อียิปต์)', answer: 'ท้องฟ้าและผู้พิทักษ์ฟาโรห์ (เศียรเหยี่ยว)', difficulty: 'medium' },
    { subject: 'ไอซิส (Isis — อียิปต์)', answer: 'เวทมนตร์ การรักษา และความเป็นแม่', difficulty: 'medium' },
    { subject: 'พระพิฆเนศ (ฮินดู)', answer: 'ความสำเร็จ ปัญญา และศิลปวิทยาการ', difficulty: 'easy' },
    { subject: 'พระศิวะ (ฮินดู)', answer: 'การทำลายล้างสิ่งเก่าเพื่อสร้างสรรค์ใหม่', difficulty: 'easy' },
    { subject: 'พระวิษณุ / พระนารายณ์ (ฮินดู)', answer: 'ผู้พิทักษ์รักษาจักรวาลและปราบอธรรม', difficulty: 'easy' },
    { subject: 'พระพรหม (ฮินดู)', answer: 'ผู้สร้างโลกและจักรวาล (4 พักตร์)', difficulty: 'easy' },
    { subject: 'พระแม่ลักษมี (ฮินดู)', answer: 'โชคลาภ ความมั่งคั่ง และความอุดมสมบูรณ์', difficulty: 'easy' },
    { subject: 'พระแม่สุรัสวดี (ฮินดู)', answer: 'ความรู้ ดนตรี และอักษรศาสตร์', difficulty: 'medium' },
    { subject: 'เทพีอินาริ (Inari — ญี่ปุ่น)', answer: 'ข้าว ความอุดมสมบูรณ์ และสุนัขจิ้งจอกผู้ส่งสาร', difficulty: 'medium' },
    { subject: 'เทพเจ้ากวนอู (จีน)', answer: 'ความซื่อสัตย์ ความกล้าหาญ และโชคลาภการค้า', difficulty: 'easy' },
  ],
});

const MR_CREATURES = compilePairTable({
  prefix: 'm-mr-cre',
  category: 'myth_religion',
  choicePrompt: (s) => `สัตว์ในตำนานหรือสิ่งวิเศษ "${s}" ตรงกับลักษณะหรือเรื่องเล่าใด?`,
  tfStatement: (s, a) => `ในตำนาน "${s}" คือ "${a}"`,
  explain: (p) => `${p.subject}: ${p.answer}`,
  pairs: [
    { subject: 'ฟีนิกซ์ (Phoenix)', answer: 'นกไฟอมตะที่ฟื้นคืนชีพจากเถ้าถ่านของตนเอง', difficulty: 'easy' },
    { subject: 'มิโนทอร์ (Minotaur)', answer: 'อสูรหัวกระทิงร่างมนุษย์ผู้เฝ้าเขาวงกตแห่งเกาะครีต', difficulty: 'easy' },
    { subject: 'เซอร์เบอรัส (Cerberus)', answer: 'สุนัขยักษ์สามหัวผู้เฝ้าประตูยมโลกของฮาเดส', difficulty: 'easy' },
    { subject: 'เซนทอร์ (Centaur)', answer: 'สิ่งมีชีวิตครึ่งคนครึ่งม้าในตำนานกรีก', difficulty: 'easy' },
    { subject: 'กริฟฟิน (Griffin)', answer: 'สัตว์ในตำนานที่มีหัวกับปีกเป็นอินทรีและลำตัวเป็นสิงโต', difficulty: 'easy' },
    { subject: 'คราเคน (Kraken)', answer: 'อสูรหมึกยักษ์แห่งท้องทะเลลึกในตำนานนอร์ดิก', difficulty: 'easy' },
    { subject: 'สฟิงซ์ (Sphinx)', answer: 'อสูรร่างสิงโตหน้ามนุษย์ผู้ตั้งปริศนาคำทายหน้าเมืองธีบส์', difficulty: 'easy' },
    { subject: 'ไซเรน (Siren)', answer: 'ภูตสาวเสียงไพเราะที่ล่อลวงกะลาสีเรือให้ชนโขดหิน', difficulty: 'medium' },
    { subject: 'แร็กนาร็อก (Ragnarök)', answer: 'มหาสงครามวันสิ้นโลกของทวยเทพในตำนานนอร์ส', difficulty: 'easy' },
    { subject: 'วัลฮัลลา (Valhalla)', answer: 'วิหารแห่งนักรบผู้กล้าหาญในสวรรค์ของโอดิน', difficulty: 'easy' },
    { subject: 'พญานาค (Naga)', answer: 'งูใหญ่มีหงอนผู้พิทักษ์สายน้ำและศาสนาในคติเอเชียตะวันออกเฉียงใต้', difficulty: 'easy' },
    { subject: 'พญาครุฑ (Garuda)', answer: 'ราชาแห่งปักษา พาหนะของพระนารายณ์และตราแผ่นดินไทย', difficulty: 'easy' },
    { subject: 'กัปปะ (Kappa — ญี่ปุ่น)', answer: 'พรายน้ำกระดองเต่าที่มีจานน้ำอยู่บนหัวและชอบกินแตงกวา', difficulty: 'easy' },
    { subject: 'คิวบิ / จิ้งจอกเก้าหาง (Kitsune)', answer: 'ปีศาจจิ้งจอกทรงพลังที่จำแลงกายได้ในตำนานเอเชียตะวันออก', difficulty: 'easy' },
    { subject: 'ไฮดรา (Hydra)', answer: 'อสรพิษหลายหัวที่เมื่อตัด 1 หัวจะงอกเพิ่มขึ้นมาใหม่ 2 หัว', difficulty: 'medium' },
    { subject: 'ดาบเอกซ์แคลิเบอร์ (Excalibur)', answer: 'ดาบศักดิ์สิทธิ์ในตำนานกษัตริย์อาเธอร์แห่งบริเตน', difficulty: 'easy' },
    { subject: 'ม้าไม้เมืองทรอย (Trojan Horse)', answer: 'กลอุบายม้าไม้ยักษ์ที่ชาวกรีกใช้บุกเข้าตีกรุงทรอยสำเร็จ', difficulty: 'easy' },
    { subject: 'ส้นเท้าอคิลลิส (Achilles’ Heel)', answer: 'จุดอ่อนเพียงจุดเดียวของยอดนักรบกรีกผู้คงกระพัน', difficulty: 'easy' },
    { subject: 'ทศกัณฐ์ (รามเกียรติ์)', answer: 'พญายักษ์สิบเศียรยี่สิบกรเจ้ากรุงลงกา', difficulty: 'easy' },
    { subject: 'มัจฉานุ (รามเกียรติ์)', answer: 'บุตรของหนุมานกับนางสุพรรณมัจฉา มีกายเป็นลิงแต่หางเป็นปลา', difficulty: 'medium' },
  ],
});

const MR_ODD = compileGroupOddOnes({
  prefix: 'm-mr-odd',
  category: 'myth_religion',
  prompt: (g) => `ข้อใด "ไม่ได้อยู่ในกลุ่ม" ${g}?`,
  explain: (out, og, mg) => `"${out}" อยู่ใน ${og} ไม่ใช่ ${mg}`,
  perGroup: 2,
  groups: [
    { groupName: 'เทพเจ้าในตำนานกรีก', items: ['ซุส', 'โพไซดอน', 'ฮาเดส', 'อพอลโล', 'อาธีนา'], difficulty: 'easy' },
    { groupName: 'เทพเจ้าในตำนานนอร์ส', items: ['โอดิน', 'ธอร์', 'โลกิ', 'เฟรย่า', 'เฮมดัลล์'], difficulty: 'easy' },
    { groupName: 'เทพเจ้าในตำนานอียิปต์โบราณ', items: ['รา', 'อนูบิส', 'ฮอรัส', 'ไอซิส', 'โอไซริส'], difficulty: 'easy' },
    { groupName: 'สัตว์หิมพานต์และตำนานไทย', items: ['กินรี', 'พญาครุฑ', 'พญานาค', 'ราชสีห์'], difficulty: 'easy' },
  ],
});

export const MEGA_PACK_3_QUESTIONS: TriviaQuestion[] = [
  ...TH_PROVINCE_REGIONS,
  ...TH_LANDMARKS_CULTURE,
  ...TH_ODD,
  ...HB_ORGANS_SYSTEMS,
  ...HB_NUTRIENTS_HEALTH,
  ...HB_METRICS,
  ...HB_ODD,
  ...BM_BRAND_ORIGINS,
  ...BM_FINANCE_TERMS,
  ...BM_METRICS,
  ...BM_ODD,
  ...AL_MASTERPIECES,
  ...AL_BOOKS,
  ...AL_ARCH,
  ...AL_ODD,
  ...MR_GODS,
  ...MR_CREATURES,
  ...MR_ODD,
];
