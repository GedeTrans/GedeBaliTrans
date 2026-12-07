/**
 * GEDE BALI Trans - Konfigurasi Terpadu (v6 Bersih)
 * Isi kredensial Supabase, EmailJS, atau Gemini API Key di sini.
 */
const GBT_CONFIG = {
  brandName: "GEDE BALI Trans",
  tagline: "Melangkah Demi Masa Depan",
  defaultLogo: "logo.png",

  admins: [
    { id: "admin_1", name: "Admin 1 - Gede Bali Trans", phone: "6287830373084", active: true },
    { id: "admin_2", name: "Admin 2 - Reservasi & CS", phone: "6281999846279", active: true }
  ],

  pricing: {
    deliveryFee: 50000,
    hourlyMultiplier: 0.25,
    weeklyMultiplier: 6,
    monthlyMultiplier: 22
  },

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

  emailjs: {
    enabled: false,
    publicKey: "",
    serviceId: "",
    templateId: ""
  },

  ai: {
    provider: "gemini",
    geminiApiKey: "",
    model: "gemini-2.5-flash",
    temperature: 0.85
  }
};
