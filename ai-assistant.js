// =========================================================================
// ASISTEN PERJALANAN GEDE BALI TRANS (LUWES & MULTI-BAHASA)
// =========================================================================

class GedeBaliAI {
  detectLanguage(text) {
    const t = text.toLowerCase();
    if (/(sapunapi|tiang|beli|mbok|bli|suksma|rahajeng|kuda|dados|ring|wenten|punapi|ngiring)/.test(t)) {
      return "bali";
    }
    if (/(hello|hi|how much|price|rent|car|motorbike|tour|airport|book|available|thank|where|can i)/.test(t)) {
      return "en";
    }
    if (/[\u3040-\u30ff\u4e00-\u9faf]/.test(t)) return "cjk";
    if (/(bonjour|combien|voiture|merci)/.test(t)) return "fr";
    if (/(hola|cuanto|coche|gracias)/.test(t)) return "es";
    return "id";
  }

  async buildKnowledgeContext() {
    const services = await DB.getServices();
    const settings = await DB.getSettings();
    const catStatus = settings.category_status || {};

    const activeServices = services.filter((s) => s.is_active && catStatus[s.category] !== false);
    const listText = activeServices
      .map(
        (s) =>
          `- ${s.name} [${s.category}]: ${formatRupiah(s.price)} (Antar: ${formatRupiah(s.delivery_fee)}) — ${s.description}`
      )
      .join("\n");

    return {
      settings,
      activeServices,
      listText,
      waNumber: settings.admin1_active ? settings.admin1_wa : settings.admin2_wa
    };
  }

  async ask(userMessage) {
    const lang = this.detectLanguage(userMessage);
    const ctx = await this.buildKnowledgeContext();

    if (supabaseClient) {
      supabaseClient.from("ai_logs").insert([{ question: userMessage, detected_lang: lang }]).then(() => {});
    }

    if (CONFIG.GEMINI_API_KEY && CONFIG.GEMINI_API_KEY.trim().length > 10) {
      try {
        const systemInstruction = `Kamu adalah Asisten Perjalanan ramah, hangat, dan luwes dari "GEDE BALI TRANS" di Bali (melayani Badung, Denpasar, dan seluruh Bali).
Aturan penting:
1. Jawab dalam bahasa yang SAMA persis dengan bahasa yang digunakan pengunjung (Indonesia, Basa Bali halus/akrab, English, Jepang, Korea, Mandarin, Prancis, dll).
2. Jawab natural dan luwes seperti staf lokal Bali yang ramah dan solutif.
3. Gunakan data layanan & harga terbaru berikut:
${ctx.listText}
Biaya antar unit standar: ${formatRupiah(ctx.settings.delivery_fee)}. Paket mingguan dikali ${ctx.settings.weekly_multiplier} hari, bulanan dikali ${ctx.settings.monthly_multiplier} hari.
4. Arahkan pelanggan untuk langsung klik tombol "Pesan" di kartu atau hubungi WhatsApp Admin: https://wa.me/${ctx.waNumber}`;

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${CONFIG.GEMINI_API_KEY.trim()}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: systemInstruction + "\n\nPertanyaan Pengunjung: " + userMessage }] }]
            })
          }
        );

        const json = await response.json();
        const aiReply = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (aiReply) {
          return aiReply.replace(/\n/g, "<br>");
        }
      } catch (e) {
        console.warn("Fallback ke Smart Local Engine:", e);
      }
    }

    return this.generateSmartLocalReply(userMessage, lang, ctx);
  }

  generateSmartLocalReply(msg, lang, ctx) {
    const q = msg.toLowerCase();
    const waLink = `<a href="https://wa.me/${ctx.waNumber}" target="_blank" style="color:#4ade80;font-weight:700;text-decoration:underline;">Chat WhatsApp Admin</a>`;

    const matchedService = ctx.activeServices.find((s) =>
      s.name.toLowerCase().split(" ").some((word) => word.length > 3 && q.includes(word))
    );

    if (matchedService) {
      if (lang === "en") {
        return `For <b>${matchedService.name}</b> (${matchedService.category}), the rate is <b>${formatRupiah(matchedService.price)}</b>. ${matchedService.description}<br><br>You can select dates on the service card or ${waLink} for fast assistance!`;
      }
      if (lang === "bali") {
        return `Rahajeng! Antuk <b>${matchedService.name}</b> (${matchedService.category}), harganyane <b>${formatRupiah(matchedService.price)}</b>. ${matchedService.description}<br><br>Dados langsung isi tanggal ring kartu layanan utawi ${waLink}. Suksma!`;
      }
      return `Untuk <b>${matchedService.name}</b> (${matchedService.category}), tarifnya <b>${formatRupiah(matchedService.price)}</b>. ${matchedService.description}<br><br>Kakak bisa langsung isi tanggal estimasi di kartunya atau klik ${waLink} ya!`;
    }

    if (/(harga|tarif|biaya|price|rate|kuda|list|paket|sewa|rental|tour|antar)/.test(q)) {
      const sampleItems = ctx.activeServices
        .slice(0, 4)
        .map((s) => `• <b>${s.name}</b>: ${formatRupiah(s.price)}`)
        .join("<br>");

      if (lang === "en") {
        return `Here are some of our available services in Bali:<br>${sampleItems}<br><br>Need help choosing? ${waLink}.`;
      }
      if (lang === "bali") {
        return `Puniki daftar layanan sane tersedia ring GEDE BALI TRANS:<br>${sampleItems}<br><br>Ngiring ${waLink}.`;
      }
      return `Berikut beberapa pilihan layanan aktif kami saat ini:<br>${sampleItems}<br><br>Untuk paket mingguan (${ctx.settings.weekly_multiplier}x harian) atau bulanan (${ctx.settings.monthly_multiplier}x harian), sistem otomatis menghitungnya saat pemesanan. Mau dibantu pilihkan? ${waLink}.`;
    }

    if (/(antar|jemput|lokasi|bandara|airport|kirim|delivery|alamat)/.test(q)) {
      if (lang === "en") {
        return `Yes! We deliver & pick up across Badung, Denpasar, Ngurah Rai Airport, and surrounding areas (delivery fee ${formatRupiah(ctx.settings.delivery_fee)}). You can enter your address during booking or ${waLink}.`;
      }
      if (lang === "bali") {
        return `Inggih dados pisan! Tiang melayani antar jemput unit ke Bandara, Badung, Denpasar, lan sekitarnya (biaya antar ${formatRupiah(ctx.settings.delivery_fee)}). Utawi ${waLink}.`;
      }
      return `Tentu bisa, Kak! Kami melayani antar jemput unit ke area Badung, Denpasar, Bandara Ngurah Rai, dan sekitarnya (biaya antar ${formatRupiah(ctx.settings.delivery_fee)}). Tinggal pilih opsi <b>Antar ke Lokasi</b> saat pesan atau ${waLink}.`;
    }

    if (lang === "en") {
      return `Warm greetings from Bali! 🌴 I'm the travel assistant for <b>GEDE BALI TRANS</b>. Ask me anything about Bali tours, car/motorbike rental, or school/office shuttle. Or ${waLink}.`;
    }
    if (lang === "bali") {
      return `Om Swastyastu, rahajeng rauh ring <b>GEDE BALI TRANS</b>! 🙏 Tiang siap membantu kebutuhan Tour Bali, Rental Mobil/Motor, utawi Antar Jemput. Napike sane dados tiang bantu? Utawi ${waLink}.`;
    }
    if (lang === "cjk") {
      return `バリ島 <b>GEDE BALI TRANS</b> へようこそ！ツアー、レンタカー、バイクレンタル、送迎サービスをご案内いたします。 ${waLink}`;
    }
    return `Halo Kak! Selamat datang di <b>GEDE BALI TRANS</b> 🌴 Silakan tanya info paket tour, rental mobil/motor, atau antar jemput kantor/sekolah. Bisa juga langsung ${waLink}.`;
  }
}

const gbtAI = new GedeBaliAI();
