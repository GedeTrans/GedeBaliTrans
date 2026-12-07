/**
 * GEDE BALI Trans - Asisten AI Luwes Multi-Bahasa (v6 Bersih)
 * Menjawab pertanyaan user secara luwes, alami, dan menyesuaikan bahasa yang dipakai user.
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
    const baliMarkers = ["nggih", "tiang", "tyang", "punapi", "gatra", "rahajeng", "suksma", "dados", "kenken", "bli", "mbok", "wenten", "ten", "ring", "kuda", "pidan", "nike", "ampura"];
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
Jawab pertanyaan pengguna secara luwes, hangat, alami, dan tepat sasaran seperti asisten Gemini. Jangan mengulang kalimat template yang sama berulang-ulang.
Selalu balas dalam bahasa yang sesuai dengan pertanyaan pengguna (Bahasa Indonesia, Basa Bali, Bahasa Inggris, atau bahasa lain).
Biaya antar unit sekitar ${deliveryText}. Layanan aktif:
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
      if (low.includes("lokasi") || low.includes("ring dija") || low.includes("dija") || low.includes("nike")) {
        return "Tiang sareng tim beroperasi ring Bali, utamanyane wewidangan Badung, Denpasar, Gianyar/Ubud, lan Bandara Ngurah Rai. Yan wenten titik penjemputan khusus, durus sambung ring Admin WA nggih.";
      }
      return "Rahajeng Bli/Mbok 🙏 Tiang sayaga ngwantu indik paket tour Bali, rental mobil/motor (per jam ngantos bulanan), utawi antar jemput kantor & anak sekolah. Wenten sane prasida tiang bantu?";
    }

    if (lang === "en") {
      if (low.includes("nego") || low.includes("discount") || low.includes("cheaper")) {
        return "Sure thing! 😊 We can discuss special rates for multi-day, weekly, or monthly bookings. Feel free to message our WhatsApp admin for the best deal.";
      }
      if (low.includes("where") || low.includes("location") || low.includes("airport") || low.includes("hotel")) {
        return `We cover Denpasar, Badung (Kuta, Seminyak, Canggu, Nusa Dua), Ubud, and Ngurah Rai Airport, with unit delivery starting around ${feeStr}. How can I help with your trip?`;
      }
      return "Hi there! 👋 I'm happy to help with Bali tours, car or scooter rentals (hourly to monthly), or regular office & school shuttle services. What would you like to know?";
    }

    if (low.includes("nego") || low.includes("diskon") || low.includes("kurang")) {
      return "Boleh banget Kak 😊 Untuk sewa beberapa hari, mingguan, atau bulanan biasanya ada harga terbaik. Kakak bisa langsung ngobrol sama Admin WhatsApp biar gampang deal harganya.";
    }
    if (low.includes("lokasi") || low.includes("alamat") || low.includes("dimana") || low.includes("di mana") || low.includes("area")) {
      return `Layanan kami menjangkau Denpasar, Badung (Kuta, Seminyak, Canggu, Nusa Dua), Gianyar/Ubud, hingga Bandara Ngurah Rai, dengan opsi antar unit (estimasi ${feeStr}). Mau cek rute ke area mana Kak?`;
    }
    if (low.includes("antar") || low.includes("kirim") || low.includes("bandara") || low.includes("hotel")) {
      return `Bisa Kak, unit bisa diantar ke lokasi seperti bandara, hotel, atau rumah (estimasi biaya antar ${feeStr}, atau ambil langsung). Tinggal sesuaikan saja dengan kebutuhan perjalanan Kakak.`;
    }
    if (low.includes("bulanan") || low.includes("kantor") || low.includes("sekolah") || low.includes("jemput")) {
      return "Untuk antar jemput kantor/sekolah atau sewa bulanan, Kakak bisa pilih durasi bulanan lalu atur tanggal mulai-selesai, jam, serta titik jemput dan tujuannya.";
    }
    if (low.includes("ubud") || low.includes("kintamani") || low.includes("wisata") || low.includes("tour") || low.includes("rekomendasi")) {
      return "Kalau mau rute alam & budaya, jalur Ubud – Tegallalang – Kintamani pas banget. Kalau mau pantai & sunset, arah Uluwatu atau Bali Selatan juga seru. Mau pilih paket yang mana Kak?";
    }

    return `Siap Kak, soal "${clean}"—kalau terkait kepastian unit, jadwal, atau detail harga di lapangan, paling aman langsung konfirmasi ke Admin WhatsApp ya Kak. Ada lagi yang ingin Kakak tanyakan?`;
  }
}
