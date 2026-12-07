/**
 * Controller Sinkronisasi Halaman Pengunjung - GEDE BALI Trans
 * Membaca pengaturan terbaru dari Panel Admin (Logo, 2 Admin WA, Biaya Antar, Daftar Layanan Aktif/Nonaktif),
 * menangani Form Pemesanan Format WA Baru, serta menjalankan AI Luwes Multi-Bahasa.
 */

document.addEventListener('DOMContentLoaded', () => {
  const settings = typeof GBTStore !== 'undefined' ? GBTStore.getSettings() : {};
  const services = typeof GBTStore !== 'undefined' ? GBTStore.getServices().filter(s => s.active) : [];
  const aiEngine = new GedeBaliHumanAI(typeof APP_CONFIG !== 'undefined' ? APP_CONFIG : {});

  // 1. Terapkan Logo & Nama Brand dari Admin ke seluruh elemen logo di halaman pengunjung
  if (settings.logoUrl) {
    document.querySelectorAll('img[alt*="Logo" i], .brand-logo, #siteLogo').forEach(img => {
      img.src = settings.logoUrl;
    });
  }

  // 2. Sinkronkan Pilihan 2 Admin WhatsApp Aktif ke dropdown / modal WhatsApp
  const activeAdmins = (settings.admins || []).filter(a => a.active && a.phone);
  const adminSelects = document.querySelectorAll('select[name*="admin" i], #pilihAdminWA');
  adminSelects.forEach(sel => {
    if (activeAdmins.length > 0) {
      sel.innerHTML = activeAdmins.map(a => `<option value="${a.phone}">${a.name} (${a.phone})</option>`).join('');
    }
  });

  // 3. Sinkronkan Biaya Antar Unit dari Admin
  const deliveryFeeVal = Number(settings.deliveryFee ?? 50000);
  document.querySelectorAll('[data-delivery-fee], #biayaAntarText').forEach(el => {
    el.textContent = formatRupiah(deliveryFeeVal);
  });

  // 4. Ekspos helper ke window agar modal/card di index.html bisa langsung memakai data layanan & harga terbaru
  window.GBTFrontend = {
    getSettings: () => GBTStore.getSettings(),
    getActiveServices: () => GBTStore.getServices().filter(s => s.active),
    submitOrderToWhatsApp: (payload) => kirimPesananKeWhatsApp(payload),
    aiEngine
  };

  // 5. Handler Chat AI Luwes
  function appendChatBubble(container, sender, text) {
    if (!container) return;
    const bubble = document.createElement('div');
    bubble.className = sender === 'user' ? 'chat-message user-message' : 'chat-message ai-message';
    bubble.style.cssText = sender === 'user'
      ? 'align-self:flex-end;background:#0f766e;color:#fff;padding:10px 14px;border-radius:14px 14px 4px 14px;max-width:82%;margin-bottom:8px;white-space:pre-line;font-size:0.92rem;'
      : 'align-self:flex-start;background:#ffffff;color:#0f172a;padding:10px 14px;border-radius:14px 14px 14px 4px;max-width:82%;margin-bottom:8px;box-shadow:0 1px 4px rgba(0,0,0,0.08);white-space:pre-line;font-size:0.92rem;';
    bubble.innerText = text;
    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
  }

  const chatInput = document.querySelector('#aiChatInput, #aiInput, [data-ai-input]');
  const chatSendBtn = document.querySelector('#aiSendBtn, [data-ai-send]');
  const chatBox = document.querySelector('#aiChatMessages, #aiMessages, [data-ai-messages]');
  const chatForm = chatInput ? chatInput.closest('form') : null;

  async function handleSendAIChat(customText = null) {
    const msg = customText !== null ? String(customText).trim() : (chatInput ? chatInput.value.trim() : '');
    if (!msg) return;

    if (chatBox) appendChatBubble(chatBox, 'user', msg);
    if (chatInput && customText === null) chatInput.value = '';

    const typingEl = document.createElement('div');
    typingEl.style.cssText = 'align-self:flex-start;color:#64748b;font-size:0.82rem;font-style:italic;margin-bottom:8px;';
    typingEl.innerText = 'Bli Gede sedang mengetik...';
    if (chatBox) {
      chatBox.appendChild(typingEl);
      chatBox.scrollTop = chatBox.scrollHeight;
    }

    const replyText = await aiEngine.reply(msg);
    if (typingEl.parentNode) typingEl.remove();

    if (chatBox) {
      appendChatBubble(chatBox, 'ai', replyText);
    }
  }

  if (chatForm) {
    chatForm.addEventListener('submit', (e) => { e.preventDefault(); handleSendAIChat(); });
  } else if (chatSendBtn) {
    chatSendBtn.addEventListener('click', (e) => { e.preventDefault(); handleSendAIChat(); });
  }

  document.querySelectorAll('[data-ai-prompt]').forEach(btn => {
    btn.addEventListener('click', () => handleSendAIChat(btn.getAttribute('data-ai-prompt')));
  });

  // 6. Handler Submit Form Pemesanan ke Format WhatsApp Baru
  const bookingForm = document.querySelector('#bookingForm, #formPemesananGB, form[data-booking-form]');
  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const nama = bookingForm.querySelector('[name*="nama" i], #custNama, #bookingName')?.value || '';
      const wa = bookingForm.querySelector('[name*="wa" i], [name*="whatsapp" i], [name*="hp" i], #custWA')?.value || '';
      const email = bookingForm.querySelector('[name*="email" i], #custEmail')?.value || '';
      const kodeBook = bookingForm.querySelector('[name*="kode" i], [name*="book" i], #custKodeBook')?.value || '';
      const alamatAntar = bookingForm.querySelector('[name*="alamat" i], #custAlamat')?.value || '';
      const titikJemput = bookingForm.querySelector('[name*="jemput" i], #titikJemput')?.value || '';
      const titikTujuan = bookingForm.querySelector('[name*="tujuan" i], #titikTujuan')?.value || '';
      const jenisLayanan = bookingForm.querySelector('[name*="layanan" i], [name*="unit" i], #jenisLayanan, #selectedServiceName')?.value
        || document.querySelector('#selectedServiceName, [data-selected-service]')?.textContent?.trim()
        || 'Layanan GEDE BALI Trans';

      const durasiEl = bookingForm.querySelector('input[name*="durasi" i]:checked, select[name*="durasi" i], #tipeDurasi');
      const tipeDurasi = durasiEl ? durasiEl.value : 'harian';

      const tglMulai = bookingForm.querySelector('[name*="mulai" i], #tglMulai, #startDate')?.value || '';
      const tglSelesai = bookingForm.querySelector('[name*="selesai" i], #tglSelesai, #endDate')?.value || tglMulai;
      const jamMulai = bookingForm.querySelector('[name*="jam" i], #jamMulai')?.value || '';

      const hargaRaw = bookingForm.querySelector('[name*="total" i], [name*="harga" i], #totalHarga')?.value
        || document.querySelector('#estimatedTotal, #totalEstimasi, [data-total-price]')?.textContent
        || '0';

      const pakaiAntarCheckbox = bookingForm.querySelector('input[type="checkbox"][name*="antar" i], #opsiAntarUnit');
      const pakaiAntar = pakaiAntarCheckbox ? Boolean(pakaiAntarCheckbox.checked) : Boolean(alamatAntar);

      const adminSelect = bookingForm.querySelector('select[name*="admin" i], #pilihAdminWA');
      const defaultAdmin = activeAdmins[0]?.phone || '6287830373084';
      const nomorAdminWA = (adminSelect && adminSelect.value) || defaultAdmin;

      await kirimPesananKeWhatsApp({
        nama,
        jenisLayanan,
        harga: hargaRaw,
        tipeDurasi,
        tanggalMulai: tglMulai,
        tanggalSelesai: tglSelesai,
        jamMulai,
        noWhatsApp: wa,
        pakaiAntar,
        alamatAntar,
        titikJemput,
        titikTujuan,
        noOrder: generateOrderNumber(),
        tanggalOrder: new Date().toISOString().split('T')[0],
        emailCustomer: email,
        kodeBook,
        nomorAdminWA
      });
    });
  }
});
