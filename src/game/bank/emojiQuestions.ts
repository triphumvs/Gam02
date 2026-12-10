import type { EmojiTriviaQuestion, QuestionCategoryId, QuestionDifficulty } from '../types';

type RawEmoji = [
  id: string,
  category: QuestionCategoryId,
  difficulty: QuestionDifficulty,
  clueHint: string,
  emojiClue: string,
  choices: [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
  explanation: string,
];

const RAW_EMOJI: RawEmoji[] = [
  // Movies & Entertainment
  ['emo-01', 'entertainment', 'easy', 'ภาพยนตร์ดัง', '🦁 👑 🌅', ['Madagascar', 'The Lion King', 'Zootopia', 'The Jungle Book'], 1, 'สิงโต + มงกุฎ + พระอาทิตย์ขึ้น = The Lion King!'],
  ['emo-02', 'entertainment', 'easy', 'ภาพยนตร์ดัง', '🚢 🧊 🎻 💔', ['Pirates of the Caribbean', 'Titanic', 'Life of Pi', 'Jaws'], 1, 'เรือ + ภูเขาน้ำแข็ง + ไวโอลิน + อกหัก = Titanic (1997)'],
  ['emo-03', 'entertainment', 'easy', 'ภาพยนตร์ดัง', '⚡ 👓 🦉 🪄', ['Doctor Strange', 'Harry Potter', 'Percy Jackson', 'The Lord of the Rings'], 1, 'รอยแผลสายฟ้า + แว่นตา + นกฮูก + ไม้กายสิทธิ์ = Harry Potter'],
  ['emo-04', 'entertainment', 'easy', 'ภาพยนตร์ดัง', '🕷️ 🧑 🕸️ 🏙️', ['Ant-Man', 'Batman', 'Spider-Man', 'Venom'], 2, 'แมงมุม + ใยแมงมุม + ตึกนิวยอร์ก = Spider-Man'],
  ['emo-05', 'entertainment', 'easy', 'ภาพยนตร์ดัง', '❄️ 👸 ⛄ 🧤', ['Frozen', 'Tangled', 'Brave', 'Cinderella'], 0, 'เกล็ดหิมะ + เจ้าหญิง + โอลาฟ + ถุงมือ = Frozen'],
  ['emo-06', 'entertainment', 'medium', 'ภาพยนตร์ดัง', '🦖 🦕 🚙 🏝️', ['King Kong', 'Jurassic Park', 'Avatar', 'Godzilla'], 1, 'ไดโนเสาร์ + รถจี๊ป + เกาะ = Jurassic Park'],
  ['emo-07', 'entertainment', 'medium', 'ภาพยนตร์ดัง', '🎈 🏠 👴 🐶', ['Inside Out', 'Toy Story', 'Up (ปู่ซ่าบ้าพลัง)', 'Soul'], 2, 'ลูกโป่ง + บ้าน + คุณปู่คาร์ล + น้องหมาดั๊ก = Up'],
  ['emo-08', 'entertainment', 'medium', 'ภาพยนตร์ดัง', '🐀 👨‍🍳 🍲 🇫🇷', ['Ratatouille', 'Kung Fu Panda', 'The Chef', 'Finding Nemo'], 0, 'หนูเรมี + เชฟ + ซุป + ฝรั่งเศส = Ratatouille'],
  ['emo-09', 'entertainment', 'hard', 'ภาพยนตร์ดัง', '🚀 🕳️ ⏳ 📚', ['The Martian', 'Gravity', 'Interstellar', 'Star Wars'], 2, 'จรวด + หลุมดำ + เวลา + ชั้นหนังสือเทสเซอแร็กต์ = Interstellar'],
  ['emo-10', 'entertainment', 'hard', 'ภาพยนตร์ดัง', '🦑 🟢 🔺 ☂️', ['Alice in Borderland', 'Squid Game', 'Battle Royale', 'The Hunger Games'], 1, 'ปลาหมึก + ชุดเขียว + การ์ดสามเหลี่ยม + ขนมน้ำตาลร่ม = Squid Game'],

  // Games & Anime
  ['emo-11', 'games_anime', 'easy', 'อนิเมะดัง', '👒 🏴‍☠️ ⛵ 🍖', ['Naruto', 'One Piece', 'Bleach', 'Fairy Tail'], 1, 'หมวกฟาง + โจรสลัด + เรือ + เนื้อติดกระดูก = One Piece'],
  ['emo-12', 'games_anime', 'easy', 'อนิเมะดัง', '🐱 🤖 🚪 🥞', ['Pokémon', 'Doraemon', 'Shin-chan', 'Hello Kitty'], 1, 'แมวหุ่นยนต์ + ประตูไปที่ไหนก็ได้ + โดรายากิ = โดราเอมอน'],
  ['emo-13', 'games_anime', 'easy', 'อนิเมะดัง', '🍜 🦊 🍥 🥷', ['Naruto', 'Demon Slayer', 'Jujutsu Kaisen', 'Dragon Ball'], 0, 'ราเมง + จิ้งจอกเก้าหาง + นารูโตะมากิ + นินจา = Naruto'],
  ['emo-14', 'games_anime', 'medium', 'อนิเมะดัง', '📓 ✍️ 🍎 😈', ['Chainsaw Man', 'Death Note', 'Tokyo Ghoul', 'Code Geass'], 1, 'สมุดบันทึก + เขียนชื่อ + แอปเปิล + ยมทูต = Death Note'],
  ['emo-15', 'games_anime', 'medium', 'อนิเมะดัง', '🧱 ⚔️ 👹 🧣', ['Attack on Titan', 'Vinland Saga', 'Fullmetal Alchemist', 'Berserk'], 0, 'กำแพง + ดาบ + ยักษ์ไททัน + ผ้าพันคอสีแดง = Attack on Titan'],
  ['emo-16', 'games_anime', 'medium', 'เกมยอดฮิต', '⛏️ 🧱 💎 🟩', ['Roblox', 'Minecraft', 'Terraria', 'Fortnite'], 1, 'อีเต้อ + บล็อก + เพชร + ครีปเปอร์เขียว = Minecraft'],
  ['emo-17', 'games_anime', 'hard', 'เกมยอดฮิต', '👨‍🚀 🔪 🚨 🛸', ['Starfield', 'Among Us', 'Halo', 'No Man’s Sky'], 1, 'นักบินอวกาศ + Impostor + ปุ่มฉุกเฉิน + ยาน = Among Us'],

  // Food & Thai Culture
  ['emo-18', 'food_travel', 'easy', 'อาหารไทย', '🍲 🦐 🌶️ 🍋', ['แกงเขียวหวาน', 'ต้มยำกุ้ง', 'ผัดไทย', 'ส้มตำ'], 1, 'หม้อซุป + กุ้ง + พริก + มะนาว = ต้มยำกุ้ง!'],
  ['emo-19', 'food_travel', 'easy', 'ของหวานไทย', '🥭 🍚 🥥 ✨', ['บัวลอยไข่หวาน', 'ข้าวเหนียวมะม่วง', 'ทับทิมกรอบ', 'ลอดช่อง'], 1, 'มะม่วง + ข้าวเหนียว + กะทิ = ข้าวเหนียวมะม่วง'],
  ['emo-20', 'food_travel', 'medium', 'อาหารไทย', '🥗 🌶️ 🦀 🥜', ['ลาบหมู', 'ส้มตำปูปลาร้า', 'ยำวุ้นเส้น', 'พล่ากุ้ง'], 1, 'สลัดมะละกอ + พริก + ปู + ถั่วลิสง = ส้มตำ!'],
  ['emo-21', 'food_travel', 'medium', 'อาหารไทย', '🍳 🌿 🌶️ 🐷', ['ข้าวผัดหมู', 'ผัดกะเพราหมูสับไข่ดาว', 'หมูทอดกระเทียม', 'คั่วกลิ้ง'], 1, 'ไข่ดาว + ใบกะเพรา + พริก + หมู = ผัดกะเพราหมูสับไข่ดาว'],
  ['emo-22', 'food_travel', 'easy', 'ประเทศในฝัน', '🗼 🥐 🍷 🎨', ['อิตาลี', 'สเปน', 'ฝรั่งเศส', 'สวิตเซอร์แลนด์'], 2, 'หอไอเฟล + ครัวซองต์ + ไวน์ + ศิลปะ = ฝรั่งเศส'],
  ['emo-23', 'food_travel', 'easy', 'ประเทศในฝัน', '🍣 🗻 🌸 🚄', ['เกาหลีใต้', 'ญี่ปุ่น', 'จีน', 'ไต้หวัน'], 1, 'ซูชิ + ฟูจิ + ซากุระ + ชินคันเซ็น = ญี่ปุ่น'],
  ['emo-24', 'history_geo', 'medium', 'ประเทศในโลก', '🐪 🔺 ☀️ 🏺', ['โมร็อกโก', 'อียิปต์', 'จอร์แดน', 'เปรู'], 1, 'อูฐ + พีระมิด + แดดทะเลทราย + โบราณวัตถุ = อียิปต์'],
  ['emo-25', 'food_travel', 'medium', 'ประเทศในโลก', '🦘 🐨 🏄 🎭', ['นิวซีแลนด์', 'ออสเตรเลีย', 'แอฟริกาใต้', 'บราซิล'], 1, 'จิงโจ้ + โคอาลา + เซิร์ฟ + โอเปราเฮาส์ = ออสเตรเลีย'],

  // Thai Idioms & General
  ['emo-26', 'thai_culture', 'medium', 'สำนวนไทย', '🐸 🥥 👑', ['กบเลือกนาย', 'กบในกะลาครอบ', 'เขียดขาคำ', 'คางคกขึ้นวอ'], 1, 'กบ + กะลามะพร้าว = กบในกะลาครอบ (ผู้ที่มีความรู้แคบแต่คิดว่าตนรู้มาก)'],
  ['emo-27', 'thai_culture', 'hard', 'สำนวนไทย', '🐘 💀 🍃 🪷', ['ขี่ช้างจับตั๊กแตน', 'ช้างตายทั้งตัวเอาใบบัวปิด', 'เห็นช้างขี้ ขี้ตามช้าง', 'ช้างสารงูเห่า'], 1, 'ช้างตาย + ใบบัว = ช้างตายทั้งตัวเอาใบบัวปิด (ปิดความผิดใหญ่ไม่มิด)'],
  ['emo-28', 'science', 'hard', 'เหตุการณ์ประวัติศาสตร์', '🍎 ⬇️ 💡 🌌', ['การค้นพบไฟฟ้า', 'กฎแรงโน้มถ่วงของนิวตัน', 'ทฤษฎีวิวัฒนาการ', 'การคิดค้นหลอดไฟ'], 1, 'แอปเปิลตก + ความคิด + จักรวาล = กฎแรงโน้มถ่วงของเซอร์ไอแซก นิวตัน'],
];

export const EMOJI_QUESTIONS: EmojiTriviaQuestion[] = RAW_EMOJI.map(
  ([id, category, difficulty, clueHint, emojiClue, choices, correctIndex, explanation]) => ({
    id,
    format: 'emoji',
    category,
    difficulty,
    prompt: `ถอดรหัสอีโมจิต่อไปนี้ (${clueHint}) คืออะไร?`,
    clueHint,
    emojiClue,
    choices,
    correctIndex,
    explanation,
  })
);
