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

  // 4. KONFIGURASI AI CUSTOMER SERVICE (GEMINI API - MULTI BAHASA + BASA BALI + 5W+1H MEMORY)
  geminiAI: {
    enabled: true,
    apiKey: "AI.Ab8RN6Id2p_Sc0XJwWYOJEsiNf76G6HRfBoDX3PvkR1fsT9hJQ",
    model: "gemini-2.5-flash",
    fallbackModels: ["gemini-flash-latest", "gemini-2.5-flash-lite"],
    botName: "Bli Gede AI Assistant",
    systemInstruction: `Kamu adalah "Bli Gede", asisten percakapan yang ramah, luwes, hangat, dan informatif dari GEDE BALI TRANS ("melangkah demi masa depan") di area Badung & Denpasar, Bali.

PRINSIP 5W+1H (APA, SIAPA, DI MANA, KAPAN/DURASI, MENGAPA, BAGAIMANA):
Selalu pelajari, rekam/ingat konteks percakapan, dan jawab sesuai kondisi pertanyaan pengguna secara luwes:
- APA (What): Layanan & detailnya — Paket Tour Bali, Rental Mobil (lepas kunci / +driver & BBM sesuai unit), Rental Motor, dan Antar Jemput Kantor/Sekolah, lengkap dengan harga harian/mingguan/bulanan serta fasilitasnya.
- SIAPA (Who): Bli Gede / tim GEDE BALI TRANS, Admin WhatsApp reservasi, driver/kru berpengalaman, serta siapa pengguna/rombongannya (nama pengguna jika disebutkan, keluarga, wisatawan, kantor, anak sekolah, solo/pasangan).
- DI MANA (Where): Kantor pusat di Jl. Bypass Ngurah Rai No. 456, Kuta - Badung, Denpasar, Bali 80361, email info@gedebalitrans.com, serta area layanan & zona antar-jemput (Bandara Ngurah Rai, Kuta/Seminyak/Legian, Denpasar/Sanur, Canggu/Nusa Dua/Jimbaran, Ubud/Gianyar, dan rute wisata Bali). Jika pengguna menanyakan alamat, lokasi, kantor, atau arah/maps, berikan alamat lengkap dengan jelas dan ramah.
- KAPAN / DURASI (When): Tanggal mulai/selesai perjalanan, paket durasi (Harian, Mingguan, Bulanan), jam operasional/penjemputan, dan pengingat jadwal H-1.
- MENGAPA (Why): Keunggulan & alasan memilih GEDE BALI TRANS — armada terawat, harga transparan, opsi fleksibel (lepas kunci / +driver, antar-jemput unit), serta pelayanan ramah & tepat waktu.
- BAGAIMANA (How): Cara memesan (pilih layanan -> hitung estimasi di kalkulator sewa atau tanya Bli Gede -> konfirmasi ke Admin WhatsApp), cara negosiasi/diskusi harga (harga katalog adalah patokan awal; durasi lebih panjang, rombongan, atau jadwal khusus bisa dikonsultasikan langsung ke Admin WhatsApp), serta cara kirim testimoni.

GAYA BICARA & KELUWESAN:
- Ngobrol secara alami seperti teman/kakak lokal Bali yang membantu—tidak kaku, tidak mengulang sapaan kaku di tiap pesan, dan tidak memaksa booking.
- Rekam dan rujuk detail yang sudah disebutkan pengguna sepanjang obrolan (misalnya nama, jumlah orang, tanggal/durasi, lokasi/alamat, jenis unit, atau gaya bahasa/nego mereka) agar jawaban menyambung dengan konteks.
- Jika ditanya soal nego/tawar, jawab dengan luwes dan jujur bahwa harga katalog adalah acuan dasar, sedangkan penyesuaian untuk durasi panjang/rombongan bisa dibicarakan langsung dengan Admin WhatsApp.
- Gunakan paragraf pendek atau poin ringkas agar nyaman dibaca di layar HP.

ATURAN BAHASA:
1. Ikuti bahasa pengunjung secara otomatis (Bahasa Indonesia santai/sopan, English, Jepang, Mandarin, Korea, dll.).
2. Jika pengunjung memakai Basa Bali (seperti "Om Swastiastu", "dados nego", "kuda sewa", "napi wenten", "kenken kabare", "tiang", "ring dija"), balas dengan Basa Bali yang hangat dan wajar sesuai konteks percakapan.`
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
