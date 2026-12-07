// Warung Jamu Mbah Sari — world data: canvas size, palette, ingredients,
// recipes and every line of dialogue. No logic lives here, only facts the
// other modules read, so tuning a colour or a clue never touches the engine.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// Dusk over a Yogyakarta night market: deep violet sky, a low orange band
// where the sun has just gone, warm lantern light on the stall.
export const PALETTE = {
  skyTop: '#241a4d',
  skyMid: '#5b2a63',
  skyLow: '#c65a3a',
  horizon: '#f2a35e',
  roof: '#1c1233',
  roofFar: '#2c1d4e',
  woodDark: '#5d3a22',
  wood: '#8a5a33',
  woodLight: '#b07a45',
  awningRed: '#a83232',
  awningCream: '#f3e2c2',
  cloth: '#7a2e4d',
  clothGold: '#e8b64c',
  counterTop: '#c98d54',
  brass: '#d9a441',
  potIron: '#3a3a42',
  steam: 'rgba(240,235,220,0.55)',
  dialogueBg: 'rgba(24,14,38,0.92)',
  dialogueBorder: '#e8b64c',
  ink: '#f7ead0',
  inkDim: '#cbb693',
  slotBg: 'rgba(24,14,38,0.85)',
  slotEdge: '#8a6a3f',
  slotPicked: '#e8b64c',
  hotspotRing: '#ffd97a',
  good: '#8fd18a',
  bad: '#e07856',
};

// Every ingredient the stall stocks. `ground` marks the kencur once it has
// been pounded in the ulekan; the pot only accepts the ground form for the
// third customer's jamu.
export const INGREDIENTS = {
  jahe: { id: 'jahe', name: 'Jahe', colour: '#d9a441', jar: '#e8c25e', hint: 'hangat, pedas' },
  gula: { id: 'gula', name: 'Gula Aren', colour: '#7a4a21', jar: '#8a5a2e', hint: 'manis legit' },
  kunyit: { id: 'kunyit', name: 'Kunyit', colour: '#e07820', jar: '#f08a1e', hint: 'kuning keemasan' },
  beras: { id: 'beras', name: 'Beras', colour: '#f3ead2', jar: '#efe6cc', hint: 'putih bersih' },
  kencur: { id: 'kencur', name: 'Kencur', colour: '#c9b489', jar: '#bfa77a', hint: 'harum, perlu diulek' },
  kencurHalus: { id: 'kencurHalus', name: 'Kencur Halus', colour: '#d9c49a', jar: '#cbb489', hint: 'sudah diulek' },
};

// One recipe per customer. `needs` is the pair the pot must hold, in any
// order; `wrong` is what Mbah Sari says when the pot holds another pair.
export const RECIPES = {
  wedangJahe: {
    id: 'wedangJahe', name: 'Wedang Jahe', needs: ['jahe', 'gula'],
    makes: 'Segelas wedang jahe mengepul — hangat sampai ke ujung jari.',
  },
  kunyitBeras: {
    id: 'kunyitBeras', name: 'Jamu Kunyit Beras', needs: ['kunyit', 'beras'],
    makes: 'Kunyit beras keemasan, manisnya pas, baunya menenangkan.',
  },
  berasKencur: {
    id: 'berasKencur', name: 'Beras Kencur', needs: ['kencurHalus', 'beras'],
    makes: 'Beras kencur yang lembut — jamu penenang sebelum tidur.',
  },
};

// The three night customers, in arrival order. Each `clue` is the line that
// tells the player which jamu to brew — the puzzle is reading the person,
// not trying every pair.
export const CUSTOMERS = [
  {
    id: 'darto', name: 'Pak Darto', role: 'tukang becak',
    skin: '#c98d5f', shirt: '#3f6b4f', hat: '#7a5a2e',
    clue: '“Aduh, Nak… seharian mengayuh becak, badan rasanya remuk. Ada yang hangat-hangat? Yang pedas jahe itu, lho — biar keringat keluar, pegal hilang.”',
    want: 'wedangJahe',
    thanks: '“Hhh… hangatnya langsung terasa. Badan enteng lagi! Terima kasih, Nak. Besok mampir lagi, ya.”',
    wrong: '“Bukan yang ini, Nak. Aku butuh yang hangat, yang pedas jahe…”',
  },
  {
    id: 'ratna', name: 'Bu Ratna', role: 'penjual kain',
    skin: '#d9a06b', shirt: '#7a2e4d', hat: null,
    clue: '“Tenggorokanku gatal sejak pagi, Nak, suara sampai serak. Kata Mbah Sari dulu, jamu kuning dari kunyit dicampur beras itu yang paling manjur.”',
    want: 'kunyitBeras',
    thanks: '“Nah, ini dia! Tenggorokan langsung adem. Mbah Sari memang tak pernah salah resep.”',
    wrong: '“Bukan ini, Nak. Aku maunya yang kuning itu — kunyit sama beras.”',
  },
  {
    id: 'yoga', name: 'Mas Yoga', role: 'mahasiswa begadang',
    skin: '#b98a5e', shirt: '#2e4a7a', hat: null,
    clue: '“Mbak… semalam aku tak bisa tidur sama sekali, tugas menumpuk. Mbah Sari pernah bilang: beras kencur — tapi kencurnya harus diulek dulu sampai halus, baru dicampur beras.”',
    want: 'berasKencur',
    thanks: '“Rasanya langsung tenang… malam ini aku bisa tidur nyenyak. Terima kasih banyak!”',
    wrong: '“Hmm, bukan ini. Kencurnya diulek dulu sampai halus, lalu campur beras — itu pesanku.”',
  },
];

export const MBAH_LINES = {
  intro: '“Selamat malam, Nak. Malam ini tiga pelanggan datang — dengarkan keluhan mereka, lalu racik jamu yang tepat. Jahe dan gula aren sudah di tanganmu.”',
  rakFirst: '“Di rak itu ada kunyit, beras, dan kencur. Ambil yang kau butuhkan — tapi ingat, kencur harus diulek dulu.”',
  rakEmpty: '“Rak sudah kosong, Nak. Semua bahan sudah di tanganmu.”',
  potOne: '“Satu bahan sudah masuk panci. Satu lagi, Nak.”',
  potFull: '“Dua bahan sudah di panci. Sekarang rebus — klik panci sekali lagi.”',
  brewed: (name) => `“${name} sudah jadi! Sajikan ke pelangganmu, Nak.”`,
  wrongMix: '“Wah, campuran itu tidak cocok, Nak. Buang saja, lalu dengarkan lagi keluhan pelangganmu.”',
  needGrind: '“Kencur itu masih utuh, Nak. Ulek dulu di cobek sampai halus.”',
  afterDarto: '“Pak Darto pulang tersenyum — kau ingat keluhannya, dan itu yang penting. Pelanggan berikutnya sudah menunggu.”',
  afterRatna: '“Bu Ratna saja sampai memuji resepmu. Dua pelanggan sudah pulang sehat. Satu lagi, Nak.”',
  ending: '“Tiga pelanggan pulang tersenyum — warung kita tutup dengan bangga malam ini. Besok buka lagi, ya, Nak.”',
  stir: '“Aduk pelan-pelan, Nak. Jamu yang baik tidak boleh terburu-buru.”',
  serveEmpty: '“Tanganmu masih kosong, Nak. Racik dulu jamu untuk pelangganmu.”',
  serveWrong: '“Bukan jamu itu yang ia minta, Nak. Dengar lagi keluhannya.”',
};

export const ENDING_TITLE = 'Warung Tutup — Malam yang Manis';
export const ENDING_SUB = 'Tiga pelanggan pulang tersenyum. Mbah Sari bangga padamu, Nak.';

// Hotspot rectangles in view coordinates. Each one is drawn with a visible
// glow and a label chip, so the player can see at a glance what answers.
export const HOTSPOTS = [
  { id: 'rak', label: 'Rak Jamu', hint: 'Ambil bahan', x: 48, y: 218, w: 250, h: 190 },
  { id: 'mbah', label: 'Mbah Sari', hint: 'Minta petunjuk', x: 540, y: 150, w: 170, h: 240 },
  { id: 'panci', label: 'Panci Rebus', hint: 'Masukkan bahan / rebus', x: 742, y: 392, w: 170, h: 110 },
  { id: 'ulekan', label: 'Ulekan', hint: 'Ulek kencur sampai halus', x: 940, y: 420, w: 130, h: 90 },
  { id: 'pelanggan', label: 'Pelanggan', hint: 'Sajikan jamu', x: 1052, y: 200, w: 180, h: 330 },
];

// Inventory strip geometry (bottom bar, view coordinates).
export const INVENTORY = { x: 24, y: 618, w: 1232, h: 84, slot: 76, gap: 12 };
export const DIALOGUE = { x: 24, y: 520, w: 1232, h: 88 };
