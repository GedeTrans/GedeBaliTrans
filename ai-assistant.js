/**
 * GEDE BALI Trans - Asisten AI Luwes Multi-Bahasa (Seperti Gemini)
 * Menjawab segala pertanyaan user dengan luwes, hangat, alami, dan menyesuaikan bahasa yang dipakai user.
 * Jika Gemini API Key diisi di config.js, terhubung langsung ke Gemini API dengan konteks GEDE BALI Trans.
 * Jika belum diisi, menggunakan Smart Conversational Engine multi-bahasa yang tidak kaku.
 */

class GedeBaliAI {
  constructor(cfg = {}) {
    this.aiCfg = cfg.ai || {};
    this.brandName = cfg.brandName || "GEDE BALI Trans";
    this.apiKey = (this.aiCfg.geminiApiKey || "").trim();
    this.model = this.aiCfg.model || "gemini-2.5-flash";
    this.temperature = this.aiCfg.temperature ?? 0.85;
    this.history = [];
  }

  detectLanguage(text) {
    const low = text.toLowerCase();
    const baliMarkers = ["nggih", "tiang", "tyang", "punapi", "gatra", "rahajeng", "suksma", "dados", "kenken", "bli", "mbok", "wenten", "ten", "ring", "kuda", "pidan"];
    const engMarkers = ["hello", "hi ", "how much", "price", "rent", "car", "bike", "scooter", "tour", "airport", "can i", "please", "thank", "where", "available", "book"];
    const jpnMarkers = ["こんにちは", "いくら", "レンタカー", "ツアー", "バリ"];
    const korMarkers = ["안녕", "얼마", "렌트", "투어", "발리"];

    if (jpnMarkers.some(k => low.includes(k))) return "ja";
    if (korMarkers.some(k => low.includes(k))) return "ko";
    if (baliMarkers.some(k => new RegExp(`\b${k}\b`, "i").test(low))) return "bali";
    if (engMarkers.some(k => new RegExp(`\b${k.trim()}\b`, "i").test(low))) return "en";
    return "id";
  }

  getActiveServicesText() {
    if (typeof GBTStore === "undefined") return "";
    const list = GBTStore.getServices().filter(s => s.active !== false);
    if (!list.length) return "";
    return list.map(s => `- ${s.name} (${s.category}): tarif dasar ${formatRupiah(s.basePrice)}`).join("\n");
  }

  buildSystemPrompt() {
    const settings = typeof GBTStore !== "undefined" ? GBTStore.getSettings() : null;
    const deliveryText = settings ? formatRupiah(settings.deliveryFee) : "Rp 50.000";
    const servicesText = this.getActiveServicesText();

    return `Kamu adalah asisten perjalanan & customer service ramah dari ${this.brandName} di Bali.
Sikap dan gaya bicaramu luwes, hangat, wajar, dan membantu seperti asisten Gemini—jangan kaku, jangan mengulang kalimat template yang sama terus-menerus, dan jawab langsung sesuai inti pertanyaan pengguna.

Aturan bahasa:
- Selalu balas dalam bahasa yang sama dengan pertanyaan pengguna (Bahasa Indonesia santai sopan, Basa Bali halus/akrab, Bahasa Inggris natural, atau bahasa lain jika pengguna bertanya dalam bahasa tersebut).
- Jika pengguna bertanya hal umum (rekomendasi tempat makan/wisata, tips jalan di Bali, estimasi waktu, cuaca, syarat sewa, atau tanya jawab bebas), jawab dengan jelas, wajar, dan bermanfaat.
- Jika pengguna menanyakan layanan, durasi (per jam, harian, mingguan, bulanan), antar unit (biaya antar sekitar ${deliveryText}), antar jemput kantor/sekolah, atau negosiasi harga, jelaskan dengan ramah dan arahkan ke tombol Booking atau WhatsApp Admin.

Layanan aktif saat ini:
${servicesText}`;
  }

  async ask(message) {
    const clean = (message || "").trim();
    if (!clean) return "";

    const lang = this.detectLanguage(clean);
    this.history.push({ role: "user", parts: [{ text: clean }] });
    if (this.history.length > 10) {
      this.history = this.history.slice(-10);
    }

    if (this.apiKey.length > 10) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${encodeURIComponent(this.apiKey)}`;
        const resp = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: this.buildSystemPrompt() }] },
            contents: this.history,
            generationConfig: {
              temperature: this.temperature,
              maxOutputTokens: 600
            }
          })
        });

        if (resp.ok) {
          const data = await resp.json();
          const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply && reply.trim()) {
            this.history.push({ role: "model", parts: [{ text: reply.trim() }] });
            return reply.trim();
          }
        }
      } catch (err) {
        console.warn("Gemini API fallback:", err);
      }
    }

    const localAnswer = this.generateSmartAnswer(clean, lang);
    this.history.push({ role: "model", parts: [{ text: localAnswer }] });
    return localAnswer;
  }

  generateSmartAnswer(msg, lang) {
    const low = msg.toLowerCase();
    const settings = typeof GBTStore !== "undefined" ? GBTStore.getSettings() : null;
    const feeStr = settings ? formatRupiah(settings.deliveryFee) : "Rp 50.000";

    if (lang === "bali") {
      if (low.includes("nego") || low.includes("kurang") || low.includes("mudah")) {
        return "Dados pisan Bli/Mbok! 😊 Yen nyewa makudang-kudang dina utawi bulanan, pastika wenten harga becik. Durus chat langsung sareng Admin ring WhatsApp mangda prasida kesepakatan nggih.";
      }
      if (low.includes("suksma")) {
        return "Suksma mewali Bli/Mbok 🙏 Yan wenten malih sane katakenang indik tour, sewa mobil/motor, utawi antar jemput, durus ketik kemanten nggih.";
      }
      return "Rahajeng / Om Swastyastu Bli/Mbok 🙏 Tiang sayaga ngwantu indik paket tour Bali, rental mobil/motor (per jam ngantos bulanan), utawi antar jemput kantor & anak sekolah. Wenten sane prasida tiang bantu mangkin?";
    }

    if (lang === "en") {
      if (low.includes("nego") || low.includes("discount") || low.includes("cheaper")) {
        return "Sure thing! 😊 We can always discuss special rates for multi-day, weekly, or monthly bookings. Feel free to message our WhatsApp admin so we can give you our best offer.";
      }
      if (low.includes("delivery") || low.includes("airport") || low.includes("hotel")) {
        return `Yes, we can deliver units to your hotel, villa, or airport starting around ${feeStr} (or you can pick up directly). Which vehicle or tour are you interested in?`;
      }
      return "Hi there! 👋 I'm happy to help with Bali tours, car or scooter rentals (hourly to monthly), or regular office & school shuttle services. What would you like to know?";
    }

    // Bahasa Indonesia luwes sesuai topik pertanyaan
    if (low.includes("nego") || low.includes("diskon") || low.includes("kurang")) {
      return "Boleh banget Kak 😊 Untuk sewa beberapa hari, mingguan, atau bulanan biasanya ada harga terbaik. Kakak bisa langsung ngobrol sama Admin WhatsApp biar gampang deal harganya.";
    }
    if (low.includes("antar") || low.includes("kirim") || low.includes("bandara") || low.includes("hotel")) {
      return `Bisa Kak, unit bisa diantar ke lokasi seperti bandara, hotel, atau rumah (estimasi biaya antar ${feeStr}, atau ambil langsung). Tinggal sesuaikan saja dengan kebutuhan perjalanan Kakak.`;
    }
    if (low.includes("bulanan") || low.includes("kantor") || low.includes("sekolah") || low.includes("jemput")) {
      return "Untuk antar jemput kantor/sekolah atau sewa bulanan, Kakak bisa pilih durasi bulanan lalu tentukan rentang tanggal, jam, serta titik jemput dan tujuannya ya Kak.";
    }
    if (low.includes("ubud") || low.includes("kintamani") || low.includes("wisata") || low.includes("tour") || low.includes("rekomendasi")) {
      return "Kalau mau rute santai dengan pemandangan alam, jalur Ubud – Tegallalang – Kintamani cocok banget. Kalau mau pantai & sunset, arah Uluwatu atau Bali Selatan juga pas. Mau saya bantu hitungkan estimasi tanggalnya?";
    }
    if (low.includes("syarat") || low.includes("ktp") || low.includes("sim") || low.includes("lepas kunci")) {
      return "Secara umum disiapkan identitas resmi sesuai ketentuan layanan yang dipilih. Kalau mau lebih pasti sesuai unit atau durasi, Kakak bisa langsung tanyakan ke Admin WA ya.";
    }
    if (low.includes("halo") || low.includes("hai") || low.includes("pagi") || low.includes("siang") || low.includes("sore") || low.includes("malam")) {
      return "Halo Kak! 👋 Ada yang bisa saya bantu hari ini—mau tanya paket tour, sewa mobil/motor (jam, harian, mingguan, bulanan), antar jemput kantor/sekolah, atau diskusi rencana jalan di Bali?";
    }

    return `Siap Kak, soal "${clean}"—kalau terkait ketersediaan unit, penyesuaian jadwal, atau detail harga pasti di lapangan, paling aman langsung konfirmasi ke Admin WhatsApp ya Kak. Ada lagi yang mau Kakak tanyakan?`;
  }
}
