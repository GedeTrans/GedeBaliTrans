// =========================================================================
// KONFIGURASI UTAMA GEDE BALI TRANS
// Isi kredensial Supabase, EmailJS, dan Gemini API
// =========================================================================

const CONFIG = {
  // 1. SUPABASE CONFIGURATION
  SUPABASE_URL: "https://pwzlakcwhpqfqnpvotpv.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_XjmJ_734acQjfY9mkwmVLQ_RWX_cXlR",
  SUPABASE_BUCKET: "gedebalitrans-media",

  // 2. EMAILJS CONFIGURATION (Notifikasi Email ke Customer & Reminder H-1 ke Admin)
  EMAILJS_PUBLIC_KEY: "Eej-avNgD7iQCXGoX",
  EMAILJS_SERVICE_ID: "service_zsoaaif",
  EMAILJS_TEMPLATE_ID: "template_x5843gi",
  ADMIN_REMINDER_EMAIL: "gedebalitrans@gmail.com",

  // 3. AI ASSISTANT CONFIGURATION
  GEMINI_API_KEY: "AQ.Ab8RN6KDr1gjpEaPAzInxm5RSAZp19sL20LaJKAi4JOrAwkBOg",

  // 4. DEFAULT ADMIN & PENGATURAN HARGA
  DEFAULT_SETTINGS: {
    admin1_label: "Admin 1 (Gede Bali Trans)",
    admin1_wa: "6287830373084",
    admin1_active: true,
    admin2_label: "Admin 2 (Reservasi & CS)",
    admin2_wa: "6281999486279",
    admin2_active: true,
    delivery_fee: 50000,
    weekly_multiplier: 6,
    monthly_multiplier: 22,
    category_status: {
      "Tour Travel": true,
      "Rental Mobil": true,
      "Rental Motor": true,
      "Antar Jemput Kantor / Anak Sekolah": true
    }
  },

  // PIN LOGIN HALAMAN ADMIN
  ADMIN_PIN: "Admin1234"
};
