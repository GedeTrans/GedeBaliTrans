/**
 * Modul AI Customer Service Luwes & Humanis - GEDE BALI Trans
 */

class GedeBaliHumanAI {
  constructor(config = {}) {
    this.brand = config.brandName || "GEDE BALI Trans";
    this.apiKey = config.geminiApiKey || "";
    this.model = config.geminiModel || "gemini-2.5-flash";
    this.chatHistory = [];
  }

  detectLanguage(text) {
    const t = text.toLowerCase();
    const baliWords = ['nggih', 'tiang', 'tyang', 'punapi', 'gatra', 'rahajeng', 'suksma', 'dados', 'kenken', 'bli', 'mbok', 'pidan', 'kuda', 'ring', 'ampura', 'wenten', 'ten'];
    const engWords = ['how much', 'price', 'rent', 'car', 'motorbike', 'scooter', 'bike', 'airport', 'transfer', 'tour', 'hello', 'hi ', 'can i', 'available', 'book', 'where', 'thank'];
    if (baliWords.some(w => t.includes(w))) return 'bali';
    if (engWords.some(w => t.includes(w))) return 'en';
    return 'id';
  }

  getActiveServicesSummary() {
    if (typeof GBTStore === 'undefined') return "";
    const activeList = GBTStore.getServices().filter(s => s.active);
    if (!activeList.length) return "";
    return activeList.map(s => `- ${s.name} (${s.category}): mulai ${formatRupiah(s.basePrice)}`).join("\n");
  }

  getSystemInstruction() {
    const dynamicCatalog = this.getActiveServicesSummary();
    return `Kamu adalah Bli Gede, customer service & asisten perjalanan dari GEDE BALI Trans di Bali.
Gaya bicaramu HARUS sangat luwes, hangat, ramah, natural seperti manusia sungguhan saat chatting—jangan kaku dan jangan seperti robot.
1. Adaptasi Bahasa: Jika pelanggan pakai Basa Bali ("dados nego nggih?"), balas dengan Basa Bali Alus/Madya yang akrab. Jika Inggris, balas dengan Inggris kasual ramah. Jika Indonesia, balas santai sopan ("Halo Kak", "Siap Kak").
2. Daftar Layanan & Harga Aktif saat ini:
${dynamicCatalog}
3. Pengetahuan Umum Bali: Jawab pertanyaan umum seputar wisata, rute, cuaca, kuliner, maupun syarat sewa dengan cerdas layaknya teman lokal Bali.
4. Nego Harga: Tanggapi dengan ramah dan arahkan ke WhatsApp admin aktif untuk kesepakatan harga terbaik.`;
  }

  async reply(userMessage) {
    const cleanMsg = userMessage.trim();
    if (!cleanMsg) return "";
    const lang = this.detectLanguage(cleanMsg);
    this.chatHistory.push({ role: "user", text: cleanMsg });

    if (this.apiKey && this.apiKey.trim().length > 10) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;
        const contents = this.chatHistory.slice(-8).map(item => ({
          role: item.role === "user" ? "user" : "model",
          parts: [{ text: item.text }]
        }));
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: this.getSystemInstruction() }] },
            contents,
            generationConfig: { temperature: 0.85, maxOutputTokens: 450 }
          })
        });
        if (res.ok) {
          const data = await res.json();
          const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (txt) {
            this.chatHistory.push({ role: "model", text: txt });
            return txt;
          }
        }
      } catch (e) {}
    }

    const fallback = this.generateHumanFallback(cleanMsg, lang);
    this.chatHistory.push({ role: "model", text: fallback });
    return fallback;
  }

  generateHumanFallback(msg, lang) {
    const t = msg.toLowerCase();
    const settings = typeof GBTStore !== 'undefined' ? GBTStore.getSettings() : null;
    const feeAntar = settings ? formatRupiah(settings.deliveryFee) : "Rp 50.000";

    if (lang === 'bali') {
      if (t.includes('nego') || t.includes('kurang')) {
        return "Dados pisan Bli/Mbok! 😊 Yen nyewa makudang-kudang dina utawi bulanan, pastika wenten harga spesial. Durus klik tombol WhatsApp ring sor mangda langsung ngobrol sareng admin tiange nggih, suksma!";
      }
      return "Om Swastyastu / Rahajeng rauh ring GEDE BALI Trans 🙏 Punapi gatra? Tiang siap ngwantu untuk paket tour Bali, sewa mobil/motor (per jam ngantos bulanan), utawi antar jemput kantor & sekolah ring area Badung & Denpasar.";
    }

    if (lang === 'en') {
      if (t.includes('nego') || t.includes('discount') || t.includes('price')) {
        return "Of course! 😊 We offer special rates for multi-day, weekly, or monthly rentals. Tap the WhatsApp button to chat directly with our admin for the best deal!";
      }
      return "Hey there! 👋 Welcome to GEDE BALI Trans. Looking for a Bali day tour, car/scooter rental, or daily shuttle? Ask me anything—I'm happy to help!";
    }

    if (t.includes('nego') || t.includes('diskon') || t.includes('kurang')) {
      return "Bisa banget dong Kak! 😊 Apalagi kalau sewanya lebih dari sehari atau ambil paket bulanan, pasti kita kasih harga spesial. Klik tombol WhatsApp Admin biar langsung ngobrol santai untuk deal harganya ya!";
    }

    if (t.includes('antar') || t.includes('bandara') || t.includes('hotel')) {
      return `Bisa banget Kak! Kami melayani pengantaran unit langsung ke Bandara Ngurah Rai, hotel, maupun rumah dengan biaya antar mulai ${feeAntar} (atau ambil sendiri di garasi gratis). Mau unit apa nih Kak?`;
    }

    return "Halo Kak! 👋 Selamat datang di GEDE BALI Trans. Mau tanya-tanya soal paket tour Bali, rental mobil/motor (per jam sampai bulanan), atau antar jemput kantor/sekolah? Tanya aja santai, dengan senang hati saya bantu 😊";
  }
}
