/**
 * Konfigurasi Utama GEDE BALI Trans
 * Menyimpan default 2 Admin WhatsApp, Biaya Antar Unit, Logo, Supabase, Gemini API, dan EmailJS.
 */
const APP_CONFIG = {
  brandName: "GEDE BALI Trans",
  brandTagline: "Melangkah Demi Masa Depan",
  defaultLogo: "https://gedetrans.github.io/GedeBaliTrans/logo.png",

  // 2 Nomor WhatsApp Admin Aktif (Bisa diubah kapan saja dari Panel Admin)
  admins: [
    { id: "admin1", name: "Admin 1 (Gede Bali Trans)", phone: "6287830373084", active: true },
    { id: "admin2", name: "Admin 2 (Reservasi & CS)", phone: "6281999846279", active: true }
  ],

  // Setting Harga Tambahan Default (Bisa diubah dari Panel Admin)
  pricingSettings: {
    deliveryFee: 50000,      // Biaya Antar Unit ke Lokasi (Bandara / Hotel / Rumah)
    hourlyMultiplier: 0.25,  // Persentase tarif per jam dari tarif harian
    weeklyMultiplier: 6,     // Paket mingguan (6x tarif harian)
    monthlyMultiplier: 22    // Paket bulanan (22x tarif harian)
  },

  // Konfigurasi Supabase (Opsional jika menggunakan Mode Cloud)
  supabaseUrl: "https://YOUR_PROJECT_ID.supabase.co",
  supabaseAnonKey: "YOUR_SUPABASE_ANON_KEY",

  // Konfigurasi AI Luwes (Opsional: isi Gemini API Key agar AI menjawab bebas layaknya manusia)
  geminiApiKey: "",
  geminiModel: "gemini-2.5-flash",

  // Konfigurasi Notifikasi Email Otomatis ke Customer (EmailJS)
  emailNotification: {
    enabled: true,
    emailjsPublicKey: "YOUR_EMAILJS_PUBLIC_KEY",
    emailjsServiceId: "YOUR_EMAILJS_SERVICE_ID",
    emailjsTemplateId: "YOUR_EMAILJS_TEMPLATE_ID"
  }
};

// Katalog Layanan Default (Sinkron antara Admin & Halaman Pengunjung)
const DEFAULT_SERVICES = [
  {
    id: "srv-1",
    name: "Paket Tour Ubud & Kintamani",
    category: "Tour",
    basePrice: 850000,
    deliveryFee: 0,
    active: true,
    description: "Trip harian Ubud, Tegallalang, Kintamani, Tirta Empul sudah termasuk mobil ber-AC, BBM & driver ramah.",
    image: ""
  },
  {
    id: "srv-2",
    name: "Paket Tour Bali Selatan & Uluwatu",
    category: "Tour",
    basePrice: 750000,
    deliveryFee: 0,
    active: true,
    description: "Wisata Pantai Melasti, GWK, Pura Uluwatu, Tari Kecak & makan malam seafood Jimbaran.",
    image: ""
  },
  {
    id: "srv-3",
    name: "Toyota Avanza Veloz",
    category: "Mobil",
    basePrice: 450000,
    deliveryFee: 50000,
    active: true,
    description: "MPV nyaman kapasitas 6-7 penumpang, tersedia lepas kunci atau dengan driver.",
    image: ""
  },
  {
    id: "srv-4",
    name: "Toyota Innova Reborn",
    category: "Mobil",
    basePrice: 650000,
    deliveryFee: 50000,
    active: true,
    description: "Kenyamanan premium untuk perjalanan keluarga, bisnis, maupun VIP di Bali.",
    image: ""
  },
  {
    id: "srv-5",
    name: "Yamaha NMAX 155",
    category: "Motor",
    basePrice: 135000,
    deliveryFee: 50000,
    active: true,
    description: "Skutik maxi bertenaga untuk keliling Canggu, Uluwatu, hingga Ubud. Termasuk 2 helm SNI & jas hujan.",
    image: ""
  },
  {
    id: "srv-6",
    name: "Honda Vario 160",
    category: "Motor",
    basePrice: 110000,
    deliveryFee: 50000,
    active: true,
    description: "Motor lincah & irit BBM, unit tahun muda terawat siap antar ke hotel atau bandara.",
    image: ""
  },
  {
    id: "srv-7",
    name: "Antar Jemput Kantor & Anak Sekolah",
    category: "Antar Jemput",
    basePrice: 1200000,
    deliveryFee: 0,
    active: true,
    description: "Layanan antar jemput rutin tepat waktu area Denpasar, Badung & sekitarnya (Harian / Bulanan).",
    image: ""
  }
];
