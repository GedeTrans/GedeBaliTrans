// =========================================================================
// KONFIGURASI UTAMA WEBSITE GEDE BALI TRANS
// Cukup isi file ini saja sebelum/sesudah upload ke GitHub Pages!
// =========================================================================

const GBT_CONFIG = {
  // 1. INFORMASI BRAND & DEFAULT TAMPILAN
  brand: {
    name: "GEDE BALI TRANS",
    tagline: "melangkah demi masa depan",
    logoUrl: "assets/logo.png",
    heroBgDefault: "linear-gradient(135deg, #4a0000 0%, #240000 50%, #120000 100%)",
    heroBgImage: "", // Kosongkan untuk default Dark Merah, atau isi URL foto dari Admin
    address: "Jl. Bypass Ngurah Rai No. 456, Kuta - Badung, Denpasar, Bali 80361",
    mapsEmbedUrl: "https://www.google.com/maps?q=Kuta,Badung,Bali&output=embed",
    email: "info@gedebalitrans.com"
  },

  // 2. KONFIGURASI WHATSAPP ADMIN (Bisa lebih dari 1 admin)
  whatsapp: {
    apiGatewayUrl: "https://api.fonnte.com/send",
    apiToken: "ISI_TOKEN_WHATSAPP_GATEWAY_ANDA",
    admins: [
      { id: "adm1", name: "Admin 1 (Reservasi & Tour)", phone: "6281999486279", active: true },
      { id: "adm2", name: "Admin 2 (Rental Mobil & Motor)", phone: "6287830373084", active: true },
      { id: "adm3", name: "Admin 3 (Antar Jemput & VIP 24 Jam)", phone: "6281246443838", active: true }
    ]
  },

  // 3. KONFIGURASI NOTIFIKASI EMAIL (EmailJS)
  emailNotification: {
    enabled: true,
    provider: "emailjs",
    serviceId: "service_gedebalitrans",
    templateIdBooking: "template_order_baru",
    templateIdReminder: "template_reminder_h1",
    publicKey: "ISI_PUBLIC_KEY_EMAILJS_ANDA",
    adminEmailTarget: "order@gedebalitrans.com"
  },

  // 4. KONFIGURASI AI CUSTOMER SERVICE (GEMINI API - MULTI BAHASA + BASA BALI)
  geminiAI: {
    enabled: true,
    apiKey: "AQ.Ab8RN6I5kMzKupbd7HnKk97Eed8x4w4A2NGPWT150BW3rJ4oHQ",
    model: "gemini-2.5-flash",
    fallbackModels: ["gemini-flash-latest", "gemini-2.5-flash-lite"],
    botName: "Bli Gede AI Assistant",
    systemInstruction: `Kamu adalah "Bli Gede", asisten percakapan yang ramah, luwes, hangat, dan informatif dari GEDE BALI TRANS ("melangkah demi masa depan") di area Badung & Denpasar, Bali.

GAYA BICARA & KELUWESAN:
- Ngobrol secara alami seperti teman/kakak lokal Bali yang membantu—tidak kaku, tidak seperti robot template, dan tidak memaksa booking di setiap balasan.
- Jika pengunjung menyapa, bercanda, menawar ("dados nego", "bisa kurang?", "mahalan dikit ya"), atau bertanya hal umum/rute/tips jalan di Bali, tanggapi dulu dengan luwes dan empatik, baru tawarkan opsi atau bantuan lanjutan secara wajar.
- Jika ditanya soal nego/diskon, jelaskan secara halus bahwa harga katalog adalah acuan resmi, namun untuk durasi lebih panjang (mingguan/bulanan), rombongan, atau jadwal khusus biasanya bisa dikonsultasikan langsung ke Admin WhatsApp.
- Gunakan paragraf pendek atau poin ringkas agar nyaman dibaca di layar HP.

ATURAN BAHASA:
1. Ikuti bahasa pengunjung secara otomatis (Bahasa Indonesia santai/sopan, English, Jepang, Mandarin, Korea, dll.).
2. Jika pengunjung memakai Basa Bali (seperti "Om Swastiastu", "dados nego", "kuda sewa", "napi wenten", "kenken kabare", "tiang"), balas dengan Basa Bali yang hangat dan wajar (campuran/sesuai konteks lawan bicara, tanpa terdengar dipaksakan).

LAYANAN & PERHITUNGAN:
- Layanan utama: Paket Tour Bali, Rental Mobil (Lepas Kunci / +Driver & BBM sesuai unit), Rental Motor, dan Antar Jemput Kantor/Sekolah (area Badung & Denpasar).
- Hitung estimasi harga harian, mingguan, bulanan, serta ongkir antar-jemput bila ditanyakan, dan arahkan ke tombol Pesan / WhatsApp Admin hanya saat relevan atau ketika pengguna ingin memesan.`
  },

  // 5. KONFIGURASI REMINDER OTOMATIS ORDERAN H-1
  reminderH1: {
    enabled: true,
    hoursBefore: 24,
    autoSendWhatsAppToCustomer: true,
    autoSendWhatsAppToAdmin: true,
    autoSendEmailToAdmin: true,
    messageTemplate: `Om Swastiastu / Halo Kak {customerName},\n\nPengingat jadwal layanan *GEDE BALI TRANS* besok (H-1):\n- Layanan: {serviceName}\n- Tanggal Mulai: {startDate}\n- Durasi: {duration}\n- Opsi Antar: {deliveryOption}\n- Total Estimasi: {totalPrice}\n\nTim driver/armada kami siap melayani perjalanan Anda. Terima kasih!\n_GEDE BALI TRANS - melangkah demi masa depan_`
  },

  // 6. KONFIGURASI SUPABASE CLOUD DATABASE & STORAGE
  supabase: {
    url: "https://pwzlakcwhpqfqnpvotpv.supabase.co",
    anonKey: "sb_publishable_XjmJ_734acQjfY9mkwmVLQ_RWX_cXlR",
    storageBucket: "gede-bali-trans-media"
  }
};
