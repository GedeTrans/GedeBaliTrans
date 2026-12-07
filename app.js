/**
 * GEDE BALI Trans - Frontend Controller (v6 Bersih)
 * Menghubungkan beranda dengan:
 * 1. Layanan aktif/nonaktif & estimasi tanggal mulai s/d selesai
 * 2. Testimoni pelanggan (foto opsional) & moderasi tampil di beranda
 * 3. Format pesan WhatsApp baru sesuai urutan yang diminta
 * 4. Smooth scrolling & Asisten AI luwes multi-bahasa
 */

document.addEventListener("DOMContentLoaded", () => {
  const settings = GBTStore.getSettings();
  const aiClient = new GedeBaliAI(GBT_CONFIG);

  // Smooth scrolling untuk anchor link di halaman
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (targetId && targetId.length > 1) {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    });
  });

  // Sinkronkan logo brand jika diubah dari Admin
  if (settings.logo) {
    document.querySelectorAll("img").forEach(img => {
      const alt = (img.getAttribute("alt") || "").toLowerCase();
      if (alt.includes("logo") || img.classList.contains("brand-logo")) {
        img.src = settings.logo;
      }
    });
  }

  // Sembunyikan card layanan yang dinonaktifkan Admin
  const activeServices = GBTStore.getServices().filter(s => s.active !== false);
  const inactiveNames = GBTStore.getServices().filter(s => s.active === false).map(s => s.name.trim().toLowerCase());

  if (inactiveNames.length > 0) {
    document.querySelectorAll("[class*='card'], .service-card, .product-card").forEach(card => {
      const heading = card.querySelector("h3, h4, .service-title, .card-title");
      if (!heading) return;
      const titleText = heading.textContent.trim().toLowerCase();
      if (inactiveNames.some(n => titleText.includes(n) || n.includes(titleText))) {
        card.style.display = "none";
      }
    });
  }

  // Tambahkan input Estimasi (Tanggal Mulai & Tanggal Selesai) pada form modal booking jika belum ada
  const bookingModalOrForm = document.querySelector("#bookingModal form, #modalBooking form, form#bookingForm, form[id*='book' i]");
  if (bookingModalOrForm && !bookingModalOrForm.querySelector("[data-gbt-est-start]")) {
    const estBox = document.createElement("div");
    estBox.setAttribute("data-gbt-est-box", "1");
    estBox.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0;";
    estBox.innerHTML = `
      <div>
        <label style="display:block;font-size:0.8rem;opacity:0.9;margin-bottom:4px;">Estimasi Mulai (Tanggal)</label>
        <input type="date" data-gbt-est-start style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:rgba(15,23,42,0.75);color:#fff;">
      </div>
      <div>
        <label style="display:block;font-size:0.8rem;opacity:0.9;margin-bottom:4px;">Estimasi Selesai (Tanggal)</label>
        <input type="date" data-gbt-est-end style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:rgba(15,23,42,0.75);color:#fff;">
      </div>
    `;
    const submitBtn = bookingModalOrForm.querySelector("button[type='submit']");
    if (submitBtn) {
      submitBtn.parentNode.insertBefore(estBox, submitBtn);
    } else {
      bookingModalOrForm.appendChild(estBox);
    }
  }

  // Tambahkan input Foto Opsional pada form testimoni jika belum ada
  const testiSection = document.querySelector("#testimoni, [id*='testimoni' i]");
  if (testiSection) {
    const testiForm = testiSection.querySelector("form");
    if (testiForm && !testiForm.querySelector("[data-gbt-testi-photo]")) {
      const photoField = document.createElement("div");
      photoField.style.cssText = "margin:10px 0;";
      photoField.innerHTML = `
        <label style="display:block;font-size:0.82rem;opacity:0.9;margin-bottom:4px;">Foto Pengalaman (Opsional - boleh dikosongkan)</label>
        <input type="file" accept="image/*" data-gbt-testi-photo style="width:100%;font-size:0.82rem;">
      `;
      const btn = testiForm.querySelector("button[type='submit']");
      if (btn) testiForm.insertBefore(photoField, btn);
      else testiForm.appendChild(photoField);

      testiForm.addEventListener("submit", async () => {
        const nameVal = testiForm.querySelector("input[type='text']")?.value?.trim() || "Pelanggan";
        const commentVal = testiForm.querySelector("textarea")?.value?.trim() || "";
        const catVal = testiForm.querySelector("select")?.value || "Layanan GEDE BALI Trans";
        const fileInput = testiForm.querySelector("[data-gbt-testi-photo]");
        let photoBase64 = "";
        if (fileInput && fileInput.files && fileInput.files[0]) {
          photoBase64 = await new Promise((res) => {
            const r = new FileReader();
            r.onload = () => res(r.result);
            r.onerror = () => res("");
            r.readAsDataURL(fileInput.files[0]);
          });
        }
        if (commentVal) {
          const allTesti = GBTStore.getTestimonials();
          allTesti.unshift({
            id: "tst-" + Date.now(),
            name: nameVal,
            category: catVal,
            rating: 5,
            comment: commentVal,
            date: formatTanggalIndo(new Date()),
            showOnHome: true,
            photo: photoBase64
          });
          GBTStore.saveTestimonials(allTesti);
        }
      });
    }
  }

  // Intercept submit form booking agar memakai format WhatsApp baru sesuai urutan yang diminta
  if (bookingModalOrForm) {
    bookingModalOrForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();

      const form = e.currentTarget;
      const nama = form.querySelector("input[name*='nama' i], input[placeholder*='nama' i]")?.value?.trim() || "";
      const wa = form.querySelector("input[name*='wa' i], input[name*='whatsapp' i], input[placeholder*='08' i]")?.value?.trim() || "";
      const email = form.querySelector("input[type='email'], input[name*='email' i]")?.value?.trim() || "";
      const kodeBook = form.querySelector("input[name*='kode' i], input[name*='book' i], input[placeholder*='kode' i]")?.value?.trim() || "";
      const alamatAntar = form.querySelector("input[name*='alamat' i], textarea[name*='alamat' i]")?.value?.trim() || "";
      const titikJemput = form.querySelector("input[name*='jemput' i]")?.value?.trim() || "";
      const titikTujuan = form.querySelector("input[name*='tujuan' i]")?.value?.trim() || "";

      const jenisLayanan =
        document.querySelector("#modalServiceName, #selectedServiceName, [data-selected-service]")?.textContent?.trim() ||
        form.querySelector("input[name*='layanan' i], select[name*='layanan' i]")?.value ||
        "Layanan GEDE BALI Trans";

      const durasiChecked = form.querySelector("input[name*='durasi' i]:checked, select[name*='durasi' i]");
      const tipeDurasi = durasiChecked ? durasiChecked.value : "harian";

      const estStartInput = form.querySelector("[data-gbt-est-start]");
      const estEndInput = form.querySelector("[data-gbt-est-end]");
      const dateInputs = Array.from(form.querySelectorAll("input[type='date'], input[type='datetime-local']"));

      const tanggalMulai = (estStartInput && estStartInput.value) || (dateInputs[0] && dateInputs[0].value) || new Date().toISOString().slice(0, 10);
      const tanggalSelesai = (estEndInput && estEndInput.value) || (dateInputs[1] && dateInputs[1].value) || tanggalMulai;
      const jamMulai = form.querySelector("input[type='time']")?.value || "08:00";

      const hargaEl = document.querySelector("#modalTotalPrice, #estimatedTotal, [data-total-price]") || form.querySelector("[class*='total' i]");
      const harga = hargaEl ? (hargaEl.value || hargaEl.textContent || "Rp 0").trim() : "Rp 0";

      const antarCb = form.querySelector("input[type='checkbox'][name*='antar' i]");
      const pakaiAntar = antarCb ? Boolean(antarCb.checked) : Boolean(alamatAntar);

      const adminSelect = document.querySelector("select[name*='admin' i], #pilihAdminWA");
      const adminPhone = adminSelect && adminSelect.value ? adminSelect.value : "";

      await submitCustomerBookingOrder({
        nama,
        jenisLayanan,
        harga,
        tipeDurasi,
        tanggalMulai,
        tanggalSelesai,
        jamMulai,
        noWhatsApp: wa,
        pakaiAntar,
        alamatAntar,
        titikJemput,
        titikTujuan,
        noOrder: generateNoOrder(),
        tanggalOrder: new Date().toISOString().slice(0, 10),
        emailCustomer: email,
        kodeBook,
        adminPhone
      });
    }, true);
  }

  // Hubungkan Widget Asisten AI agar menjawab luwes & multi-bahasa sesuai pertanyaan user
  const aiWidget = document.querySelector("#aiChatWidget, #asistenAI, [class*='asisten-ai' i], [id*='ai' i]");
  if (aiWidget) {
    const aiInput = aiWidget.querySelector("input[type='text'], textarea");
    const aiSend = aiWidget.querySelector("button[type='submit'], button[aria-label*='kirim' i], button:last-of-type");
    const aiMessages = aiWidget.querySelector("[class*='message' i], [class*='chat-body' i], [class*='log' i]");

    const appendMsg = (role, text) => {
      if (!aiMessages) return;
      const div = document.createElement("div");
      div.className = role === "user" ? "gbt-bubble-user" : "gbt-bubble-ai";
      div.textContent = text;
      aiMessages.appendChild(div);
      aiMessages.scrollTop = aiMessages.scrollHeight;
    };

    const runAI = async (customText = null) => {
      const q = customText !== null ? customText : (aiInput ? aiInput.value.trim() : "");
      if (!q) return;
      if (aiInput && customText === null) aiInput.value = "";
      appendMsg("user", q);
      const ans = await aiClient.ask(q);
      appendMsg("ai", ans);
    };

    if (aiInput) {
      aiInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          runAI();
        }
      });
    }
    if (aiSend) {
      aiSend.addEventListener("click", (e) => {
        e.preventDefault();
        runAI();
      });
    }
    aiWidget.querySelectorAll("button").forEach(btn => {
      const txt = btn.textContent.trim();
      if (txt && txt !== aiSend?.textContent?.trim() && !txt.includes("×")) {
        btn.addEventListener("click", () => runAI(txt));
      }
    });
  }
});
