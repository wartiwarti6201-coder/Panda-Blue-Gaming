import {
  BrandPathInfo,
  ChipsetTier,
  MlbbSettingRow,
  OptimizationTask,
  PhoneBrand,
  RamTier,
  ResourcePackOption,
  TargetMode,
} from '../types/optimizer';

export const RAM_OPTIONS: { id: RamTier; label: string; detail: string }[] = [
  { id: '2gb', label: '2 GB RAM', detail: 'Sangat terbatas, rawan force close saat war' },
  { id: '3gb', label: '3 GB RAM', detail: 'Cukup ketat, wajib hentikan aplikasi latar' },
  { id: '4gb', label: '4 GB RAM', detail: 'Standar entry, lancar jika resource diringankan' },
  { id: '6gb', label: '6 GB+ RAM', detail: 'Lega, fokus stabilitas suhu dan frame rate' },
];

export const CHIPSET_OPTIONS: { id: ChipsetTier; label: string; examples: string }[] = [
  {
    id: 'entry',
    label: 'Entry / Spek Bawah',
    examples: 'Helio G35/G37/G80, Snapdragon 4xx/662/665, Unisoc T606',
  },
  {
    id: 'mid',
    label: 'Menengah',
    examples: 'Helio G96/G99, Snapdragon 680/695/732G, Dimensity 6080/700',
  },
  {
    id: 'high',
    label: 'Tinggi / Gaming',
    examples: 'Snapdragon 7+ Gen 2 / 8xx, Dimensity 8xxx+, Apple A14+',
  },
];

export const TARGET_MODES: { id: TargetMode; label: string; subtitle: string }[] = [
  { id: 'max_fps', label: 'Anti-Lag Maksimal', subtitle: 'Prioritas kestabilan FPS saat teamfight 5v5' },
  { id: 'balanced', label: 'Seimbang Mabar', subtitle: 'Nyaman dilihat tanpa membebani GPU dan suhu' },
  { id: 'clarity', label: 'Visual Lebih Jelas', subtitle: 'Detail skill tetap tajam selama RAM mencukupi' },
];

export function buildMlbbSettings(
  ram: RamTier,
  chipset: ChipsetTier,
  mode: TargetMode
): MlbbSettingRow[] {
  const isVeryLow = ram === '2gb' || (ram === '3gb' && chipset === 'entry');
  const isEntry = ram === '3gb' || ram === '4gb' || chipset === 'entry';

  let graphics = 'Rendah (Smooth)';
  if (!isVeryLow && chipset === 'mid' && mode !== 'max_fps') {
    graphics = 'Sedang (Medium)';
  } else if (chipset === 'high' && ram === '6gb' && mode === 'clarity') {
    graphics = 'Tinggi (High)';
  } else if (chipset === 'high' && mode === 'balanced') {
    graphics = 'Sedang (Medium)';
  }

  let refreshRate = 'Tinggi (High / 60 FPS)';
  if (ram === '2gb' && chipset === 'entry') {
    refreshRate = 'Sedang (30–45 FPS stabil)';
  } else if (chipset === 'high' && mode !== 'clarity') {
    refreshRate = 'Super / Ultra (90–120 FPS jika layar mendukung)';
  }

  const hdMode =
    chipset === 'high' && ram === '6gb' && mode === 'clarity' ? 'Aktif (Opsional)' : 'Nonaktif (Off)';

  const shadow =
    chipset === 'high' && ram === '6gb' && mode === 'clarity' ? 'Aktif' : 'Nonaktif (Off)';

  const outline =
    isEntry || mode === 'max_fps' ? 'Nonaktif (Off)' : 'Aktif';

  const cameraHeight =
    ram === '2gb' ? 'Sedang (Hemat render map)' : 'Tinggi (High — wajib untuk cek map war)';

  const damageText =
    isVeryLow && mode === 'max_fps' ? 'Nonaktif (Kurangi overlay angka saat war)' : 'Aktif';

  return [
    {
      setting: 'Grafik (Graphics)',
      value: graphics,
      impact: 'Kritis',
      reason:
        graphics.startsWith('Rendah')
          ? 'Memangkas beban shader efek skill & tekstur peta hingga ~45% agar GPU tidak throttling.'
          : 'Memberi keseimbangan detail hero tanpa membuat frame time melonjak saat lord/turtle war.',
    },
    {
      setting: 'Refresh Rate (Frame Rate)',
      value: refreshRate,
      impact: 'Kritis',
      reason:
        ram === '2gb'
          ? 'Pada RAM 2 GB, memaksa High sering memicu panas cepat dan drop mendadak ke 12 FPS.'
          : 'Mengutamakan respons sentuhan halus dengan frame pacing yang konsisten.',
    },
    {
      setting: 'Mode HD',
      value: hdMode,
      impact: 'Tinggi',
      reason:
        hdMode.startsWith('Nonaktif')
          ? 'Mode HD menggandakan resolusi render internal dan cepat menguras RAM tekstur.'
          : 'Aman diaktifkan karena kapasitas RAM dan GPU memiliki ruang termal cukup.',
    },
    {
      setting: 'Bayangan (Shadow)',
      value: shadow,
      impact: 'Tinggi',
      reason:
        'Render bayangan real-time untuk 10 hero dan minion memakan bandwidth memori GPU secara terus-menerus.',
    },
    {
      setting: 'Garis Tepi (Outline)',
      value: outline,
      impact: 'Sedang',
      reason:
        outline.startsWith('Nonaktif')
          ? 'Menghapus pass rendering garis tepi hero agar frame time lebih stabil saat 10 hero berkumpul.'
          : 'Membantu keterbacaan posisi hero dengan beban GPU minimal.',
    },
    {
      setting: 'Tinggi Kamera',
      value: cameraHeight,
      impact: 'Sedang',
      reason:
        ram === '2gb'
          ? 'Kamera tinggi menampilkan lebih banyak objek sekaligus; kamera sedang membantu RAM sangat kecil.'
          : 'Jarak pandang lebih luas sangat krusial agar tidak gampang terkena gank saat mabar.',
    },
    {
      setting: 'Teks Damage',
      value: damageText,
      impact: 'Sedang',
      reason:
        damageText.startsWith('Nonaktif')
          ? 'Mengurangi puluhan pop-up angka bersamaan dari hero DPS/Marksman saat war.'
          : 'Penting untuk memantau critical/true damage tanpa dampak besar pada perangkat Anda.',
    },
    {
      setting: 'Mode Speed & Peningkatan Jaringan',
      value: 'Mode Speed: Aktif · Dual Channel: Aktif jika Wi-Fi + Data stabil',
      impact: 'Tinggi',
      reason:
        'Mengurangi paket tertahan (jitter) agar pergerakan hero tidak delay saat sinyal berfluktuasi.',
    },
  ];
}

export const RESOURCE_PACKS: ResourcePackOption[] = [
  {
    id: 'core_data',
    name: 'Data Inti & Map Klasik 5v5',
    sizeGb: 2.1,
    recommendedAction: 'Wajib Simpan',
    note: 'Resource minimum agar bisa masuk matchmaking Classic, Ranked, dan Brawl.',
  },
  {
    id: 'skin_hd',
    name: 'Paket Skin HD & Animasi Lobi Lengkap',
    sizeGb: 3.4,
    recommendedAction: 'Hapus',
    note: 'Membuat penyimpanan penuh dan memperberat loading masuk pertandingan di HP 2–4 GB RAM.',
  },
  {
    id: 'magic_chess',
    name: 'Mode Magic Chess',
    sizeGb: 0.9,
    recommendedAction: 'Hapus',
    note: 'Jika hanya mabar Ranked/Classic, hapus lewat Pengaturan > Manajemen Resource.',
  },
  {
    id: 'arcade',
    name: 'Mode Arcade (Mayhem, Mirror, Creation Camp)',
    sizeGb: 1.1,
    recommendedAction: 'Hapus',
    note: 'Hanya mengonsumsi ruang penyimpanan yang dibutuhkan Android untuk cache sistem.',
  },
  {
    id: 'replay_highlight',
    name: 'Auto-Save Highlight & Replay Lokal',
    sizeGb: 0.8,
    recommendedAction: 'Hapus',
    note: 'Merekam layar/replay di background menurunkan FPS dan menguras CPU secara signifikan.',
  },
  {
    id: 'extra_voice',
    name: 'Paket Suara Bahasa Tambahan',
    sizeGb: 0.5,
    recommendedAction: 'Opsional',
    note: 'Gunakan 1 paket bahasa saja (Indonesia atau Inggris) untuk menghemat memori.',
  },
];

export const PHONE_BRANDS: BrandPathInfo[] = [
  {
    id: 'xiaomi',
    label: 'Xiaomi / Redmi / Poco',
    uiName: 'MIUI / HyperOS',
    devOptionPath: 'Setelan > Tentang Ponsel > Ketuk "Versi MIUI/OS" 7x > Setelan Tambahan > Opsi Pengembang',
    bgLimitPath: 'Opsi Pengembang > Batas Proses Latar Belakang > Pilih "Maksimal 1 atau 2 proses"',
    gameModeNote:
      'Di aplikasi Keamanan > Game Turbo: Matikan fitur "Tingkatkan Visual/Kontras", aktifkan "Prioritas Bandwidth" dan "Mode Performa" saja.',
    ramExpansionNote:
      'Matikan "Penambahan Memori (Virtual RAM)" jika penyimpanan sisa < 8 GB, karena swap ke eMMC lambat justru membuat stutter.',
  },
  {
    id: 'samsung',
    label: 'Samsung Galaxy',
    uiName: 'One UI / One UI Core',
    devOptionPath: 'Pengaturan > Tentang Ponsel > Informasi Perangkat Lunak > Ketuk "Nomor Versi" 7x',
    bgLimitPath: 'Pilihan Pengembang > Batasi Proses Latar Belakang > Pilih "Maksimal 2 proses"',
    gameModeNote:
      'Buka Gaming Hub / Game Booster > Pengaturan > Optimalisasi Game: pilih "Performa" atau instal "Game Plugins (Perf Z)" untuk memantau suhu.',
    ramExpansionNote:
      'Di Perawatan Perangkat > Memori > RAM Plus: atur ke opsi terkecil (2 GB atau Nonaktif pada One UI terbaru) untuk mencegah lag I/O.',
  },
  {
    id: 'oppo_realme',
    label: 'Oppo / Realme',
    uiName: 'ColorOS / Realme UI',
    devOptionPath: 'Pengaturan > Tentang Perangkat > Versi > Ketuk "Nomor Kompilasi" 7x',
    bgLimitPath: 'Pengaturan Tambahan > Opsi Pengembang > Batas Proses Latar Belakang > "Maks 2 proses"',
    gameModeNote:
      'Di Games / Game Space: gunakan Mode Seimbang atau Mode Pro Gamer hanya jika HP tidak cepat panas; matikan "Sentuhan Super / Getaran 4D".',
    ramExpansionNote:
      'Nonaktifkan "Penambahan RAM" di Tentang Perangkat > RAM jika storage HP di bawah 64 GB atau tersisa sedikit.',
  },
  {
    id: 'vivo',
    label: 'Vivo / iQOO',
    uiName: 'Funtouch OS',
    devOptionPath: 'Pengaturan > Tentang Ponsel > Informasi Perangkat Lunak > Ketuk "Nomor Build" 7x',
    bgLimitPath: 'Sistem > Opsi Pengembang > Batas Proses Latar Belakang > "Maksimal 2 proses"',
    gameModeNote:
      'Aktifkan Mode Ultra Game > Nonaktifkan "Efek Suara Game" dan "Penstabil Frame" jika malah memicu panas berlebih.',
    ramExpansionNote:
      'Di RAM & Ruang Penyimpanan > Extended RAM: matikan pada HP dengan penyimpanan penuh agar read/write sistem tetap responsif.',
  },
  {
    id: 'infinix',
    label: 'Infinix / Tecno / Itel',
    uiName: 'XOS / HiOS',
    devOptionPath: 'Pengaturan > Ponsel Saya > Ketuk "Nomor Bentukan" 7x > Sistem > Opsi Pengembang',
    bgLimitPath: 'Opsi Pengembang > Batas Proses Latar Belakang > "Maksimal 1 proses" saat mabar',
    gameModeNote:
      'Di XArena / Game Mode: matikan "Magic Button" atau "Peningkat Grafis", fokus pada "Blokir Notifikasi" dan "Pembersihan Memori Otomatis".',
    ramExpansionNote:
      'MemFusion / Extended RAM pada chipset entry (Helio G37/Unisoc) sebaiknya dimatikan bila penyimpanan sisa kurang dari 20%.',
  },
];

export const OPTIMIZATION_TASKS: OptimizationTask[] = [
  {
    id: 'force_stop_heavy',
    category: 'Manajemen RAM',
    title: 'Paksa Berhenti (Force Stop) aplikasi media sosial sebelum login',
    impactLabel: 'Bebaskan 350–700 MB RAM nyata',
    description:
      'Aplikasi seperti TikTok, Instagram, Shopee, Facebook, dan Chrome tetap menahan cache di RAM dan sesekali bangun di latar belakang. Force Stop sebelum mabar memberi ruang RAM langsung ke Mobile Legends.',
    staticStep:
      'Pengaturan > Aplikasi > Pilih TikTok / IG / Shopee > Ketuk "Paksa Berhenti" (jangan buka lagi sampai selesai mabar).',
  },
  {
    id: 'bg_process_limit',
    category: 'Opsi Pengembang',
    title: 'Batasi proses latar belakang di Opsi Pengembang',
    impactLabel: 'Mencegah lag mendadak di mid-game',
    description:
      'Membatasi jumlah proses yang boleh hidup bersamaan mencegah sistem OS mengalihkan CPU & RAM ke layanan sinkronisasi saat sedang teamfight.',
    getPath: (brand) => brand.bgLimitPath,
  },
  {
    id: 'disable_4x_msaa',
    category: 'Opsi Pengembang',
    title: 'Pastikan "Force 4x MSAA" dalam keadaan MATI (Off)',
    impactLabel: 'Mencegah GPU drop hingga 50%',
    description:
      'Banyak tutorial keliru menyarankan menyalakan Force 4x MSAA. Fitur ini justru memaksa GPU merender 4x anti-aliasing yang membuat HP spek rendah langsung patah-patah dan panas.',
    staticStep: 'Opsi Pengembang > Cari "Paksa 4x MSAA" > Pastikan tombol dalam posisi Nonaktif.',
  },
  {
    id: 'animation_scale',
    category: 'Opsi Pengembang',
    title: 'Turunkan Skala Animasi Jendela & Transisi ke 0.5x',
    impactLabel: 'Transisi sistem & kembali ke game lebih cepat',
    description:
      'Mengurangi durasi animasi UI Android saat berpindah dari notifikasi atau pop-up kembali ke lobi MLBB tanpa membebani GPU.',
    staticStep:
      'Opsi Pengembang > Skala Animasi Jendela, Transisi, Animator > Ubah ketiganya ke "0.5x".',
  },
  {
    id: 'free_storage_20',
    category: 'Penyimpanan',
    title: 'Sisakan ruang penyimpanan internal minimal 15–20% kosong',
    impactLabel: 'Hilangkan stuttering saat loading hero',
    description:
      'Memori flash eMMC pada HP entry-level melambat drastis saat terisi > 85%. Ruang kosong sangat dibutuhkan untuk cache shader dan file sementara saat loading match.',
    staticStep:
      'Hapus video WhatsApp duplikat, file unduhan lama, serta bersihkan cache Mobile Legends dari Info Aplikasi (jangan pilih "Hapus Data").',
  },
  {
    id: 'virtual_ram_check',
    category: 'Penyimpanan',
    title: 'Atur Virtual RAM / RAM Expansion dengan bijak',
    impactLabel: 'Hindari lag baca-tulis penyimpanan',
    description:
      'RAM virtual memakai penyimpanan internal yang jauh lebih lambat dari RAM fisik. Pada HP penyimpanan hampir penuh, fitur ini sering memperparah frame drop.',
    getPath: (brand) => brand.ramExpansionNote,
  },
  {
    id: 'thermal_control',
    category: 'Suhu & Jaringan',
    title: 'Lepas casing tebal, turunkan kecerahan 50–60%, dan jangan main sambil cas',
    impactLabel: 'Cegah Thermal Throttling setelah 10 menit',
    description:
      'HP spek bawah terasa lancar di 5 menit pertama lalu lag parah di menit ke-10 karena suhu baterai menembus 42°C dan CPU otomatis menurunkan kecepatan clock.',
    staticStep:
      'Main di dekat kipas angin bila suhu ruangan panas, matikan Bluetooth/GPS/Auto-Sync saat mabar.',
  },
  {
    id: 'network_stability',
    category: 'Suhu & Jaringan',
    title: 'Matikan unduhan otomatis Play Store & gunakan jaringan stabil',
    impactLabel: 'Stabilkan ping & cegah spike 285ms',
    description:
      'Update aplikasi diam-diam lewat Wi-Fi membuat ping MLBB melonjak merah meski sinyal penuh. Gunakan Mode Pesawat 5 detik untuk refresh IP seluler sebelum mabar jika data melambat.',
    staticStep:
      'Play Store > Foto Profil > Setelan > Preferensi Jaringan > Update aplikasi otomatis > Pilih "Jangan update aplikasi secara otomatis".',
  },
];
