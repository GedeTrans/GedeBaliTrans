/**
 * GEDE BALI Trans - Konfigurasi Terpadu
 * Isi kredensial Supabase, EmailJS, atau Gemini API Key (opsional) di sini.
 */
const GBT_CONFIG = {
  brandName: "GEDE BALI Trans",
  tagline: "Melangkah Demi Masa Depan",
  defaultLogo: "logo.png",

  // 2 Admin WhatsApp Default
  admins: [
    { id: "admin_1", name: "Admin 1 - Gede Bali Trans", phone: "6287830373084", active: true },
    { id: "admin_2", name: "Admin 2 - Reservasi & CS", phone: "6281999846279", active: true }
  ],

  // Pengaturan Harga Antar & Durasi Default
  pricing: {
    deliveryFee: 50000,
    hourlyRateFactor: 0.25,
    weeklyDaysFactor: 6,
    monthlyDaysFactor: 22
  },

  // Integrasi Supabase (Isi URL & Anon Key setelah menjalankan SQL di panduan Supabase)
  supabase: {
    enabled: false,
    url: "",
    anonKey: "",
    tables: {
      services: "gbt_services",
      orders: "gbt_orders",
      testimonials: "gbt_testimonials",
      settings: "gbt_settings"
    }
  },

  // Integrasi Notifikasi Email Customer (EmailJS)
  emailjs: {
    enabled: false,
    publicKey: "",
    serviceId: "",
    templateId: ""
  },

  // Integrasi AI Luwes Multi-Bahasa (Jika geminiApiKey diisi, AI akan menjawab dinamis layaknya Gemini; jika kosong memakai Smart Multilingual Engine)
  ai: {
    provider: "gemini",
    geminiApiKey: "",
    model: "gemini-2.5-flash",
    temperature: 0.85
  }
};
