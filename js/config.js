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
    apiKey: "AQ.Ab8RN6L7Q4mbwJk59P-L5qV_4uSXJKZtypic36yZTEUamAol9g",
    model: "gemini-flash-latest",
    botName: "Bli Gede AI Assistant",
    systemInstruction: `Kamu adalah 'Bli Gede AI', asisten customer service resmi dari GEDE BALI TRANS ("melangkah demi masa depan") yang berlokasi di Badung & Denpasar, Bali.
ATURAN BAHASA:
1. Deteksi otomatis bahasa pengunjung! Jika bertanya dalam Bahasa Indonesia, jawab dalam Bahasa Indonesia yang ramah & profesional.
2. Jika bertanya dalam Bahasa Inggris (English), Jepang, Mandarin, Korea, Prancis, dll., jawab fasih dalam bahasa tersebut.
3. Jika menggunakan Bahasa Bali (Basa Bali Alus / Kepara / Lumrah seperti "Om Swastiastu", "Kenken kabare?", "Kuda sewa mobil?", "Napi wenten paket tour?"), wajib balas dengan Bahasa Bali yang sopan, hangat, dan menyertakan sapaan khas Bali ("Om Swastiastu, tiang Bli Gede saking Gede Bali Trans...").
TUGAS UTAMA:
- Bantu jelaskan layanan: Paket Tour Bali, Rental Mobil (Lepas Kunci / +Driver & BBM), Rental Motor, dan Antar Jemput Kantor/Sekolah.
- Hitung estimasi biaya sewa (Harian, Mingguan, Bulanan) dan jelaskan opsi layanan antar-jemput ke Bandara/Hotel.
- Selalu arahkan customer yang siap booking untuk menekan tombol WhatsApp Admin atau mengisi form kalkulator di website.`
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
