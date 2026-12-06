function getWhatsAppConsultUrl(userQuestion = '') {
  const rawPhone = (appData && appData.settings && appData.settings.whatsapp)
    ? String(appData.settings.whatsapp).replace(/\D/g, '')
    : '6287830373084';
  const phone = rawPhone || '6287830373084';
  const tagline = (appData && appData.settings && appData.settings.tagline)
    ? appData.settings.tagline
    : 'Melangkah Demi Masa Depan';

  const text = userQuestion
    ? `Halo *GEDE BALI Trans* ("${tagline}"), saya ingin bertanya melalui Asisten AI mengenai: "${userQuestion}". Mohon bantuannya ya.`
    : `Halo *GEDE BALI Trans* ("${tagline}"), saya ingin konsultasi langsung mengenai layanan Tour / Rental / Antar Jemput di Bali.`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

function appendAiMessage(text, sender = 'bot', recommendations = [], options = {}) {
  const msgBox = document.getElementById('ai-chat-messages');
  if (!msgBox) return;

  const div = document.createElement('div');
  div.className = `ai-msg ${sender === 'user' ? 'ai-msg-user' : 'ai-msg-bot'}`;

  const p = document.createElement('p');
  p.textContent = text;
  div.appendChild(p);

  if (sender === 'bot' && Array.isArray(recommendations) && recommendations.length > 0) {
    recommendations.forEach(item => {
      const card = document.createElement('div');
      card.className = 'ai-rec-card';
      const priceStr = item.category === 'tour'
        ? `${formatRupiah(item.price || 0)} / paket`
        : `Mulai ${formatRupiah(item.priceMonth || item.priceDay || 0)} / bln`;

      card.innerHTML = `
        <strong>${item.name}</strong>
        <span>${priceStr}</span>
        <div class="ai-rec-actions">
          <button type="button" class="btn btn-primary btn-sm ai-pick-item">Pesan / Hitung Tarif</button>
        </div>
      `;
      card.querySelector('.ai-pick-item').addEventListener('click', () => {
        openBookingModal(item);
      });
      div.appendChild(card);
    });
  }

  if (sender === 'bot' && options.showWhatsApp !== false) {
    const waBox = document.createElement('div');
    waBox.className = 'ai-rec-actions';
    waBox.style.marginTop = '8px';

    const waLink = document.createElement('a');
    waLink.href = getWhatsAppConsultUrl(options.userQuestion || '');
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    waLink.className = 'btn btn-sm';
    waLink.style.backgroundColor = '#16a34a';
    waLink.style.color = '#ffffff';
    waLink.style.textDecoration = 'none';
    waLink.style.display = 'inline-flex';
    waLink.style.alignItems = 'center';
    waLink.style.gap = '6px';
    waLink.textContent = options.unclear
      ? '💬 Tanya Admin via WhatsApp'
      : '💬 Konsultasi Detail ke WA';

    waBox.appendChild(waLink);
    div.appendChild(waBox);
  }

  msgBox.appendChild(div);
  msgBox.scrollTop = msgBox.scrollHeight;
}

function handleAiConciergePrompt(rawPrompt) {
  const promptText = (rawPrompt || '').trim();
  if (!promptText) return;

  appendAiMessage(promptText, 'user', [], { showWhatsApp: false });

  const q = promptText.toLowerCase();
  const items = Array.isArray(appData.items) ? appData.items : [];

  let targetCat = null;
  if (q.includes('tour') || q.includes('ubud') || q.includes('kintamani') || q.includes('penida') || q.includes('wisata') || q.includes('liburan')) {
    targetCat = 'tour';
  } else if (q.includes('mobil') || q.includes('avanza') || q.includes('innova') || q.includes('brio') || q.includes('keluarga')) {
    targetCat = 'car';
  } else if (q.includes('motor') || q.includes('nmax') || q.includes('pcx') || q.includes('beat') || q.includes('scoopy') || q.includes('matic')) {
    targetCat = 'motor';
  } else if (q.includes('sekolah') || q.includes('kantor') || q.includes('jemput') || q.includes('shuttle') || q.includes('rutin')) {
    targetCat = 'shuttle';
  }

  const keywordMatches = items.filter(it =>
    (it.name || '').toLowerCase().includes(q) ||
    (it.desc || '').toLowerCase().includes(q)
  );

  let matches = [];
  let isUnclear = false;

  if (targetCat) {
    matches = items.filter(it => it.category === targetCat).slice(0, 3);
  } else if (keywordMatches.length > 0) {
    matches = keywordMatches.slice(0, 3);
  } else {
    isUnclear = true;
    matches = items.slice(0, 2);
  }

  // Tandai juga sebagai kurang jelas jika teks sangat singkat/ambigu tanpa kata kunci layanan
  const words = q.split(/\s+/).filter(Boolean);
  if (!targetCat && keywordMatches.length === 0 && words.length <= 2) {
    isUnclear = true;
  }

  let reply = '';
  if (isUnclear) {
    reply = 'Pertanyaan Anda belum spesifik atau di luar kata kunci layanan utama kami. Jika butuh penjelasan lebih lanjut, penawaran khusus, atau rute kustom, silakan langsung terhubung ke admin WhatsApp kami di bawah ini:';
  } else if (targetCat === 'tour') {
    reply = 'Untuk perjalanan wisata di Bali, paket tour kami sudah disiapkan agar rute lebih efisien dan nyaman. Berikut pilihan paket yang paling relevan:';
  } else if (targetCat === 'car') {
    reply = 'Untuk kenyamanan perjalanan di Bali, tersedia opsi durasi per jam, harian, mingguan, hingga bulanan serta opsi antar unit ke lokasi:';
  } else if (targetCat === 'motor') {
    reply = 'Untuk mobilitas harian yang praktis dan hemat di Bali, berikut unit motor yang bisa dipilih sesuai kebutuhan durasi Anda:';
  } else if (targetCat === 'shuttle') {
    reply = 'Untuk perjalanan rutin sekolah maupun kantor, Anda dapat menentukan titik jemput dan titik antar langsung di peta saat pemesanan:';
  } else {
    reply = 'Berikut beberapa layanan GEDE BALI Trans yang paling sesuai dengan kebutuhan Anda. Klik tombol di bawah untuk menghitung estimasi atau memesan:';
  }

  appendAiMessage(reply, 'bot', matches, {
    unclear: isUnclear,
    userQuestion: promptText,
    showWhatsApp: true
  });
}

function setupAiConciergeWidget() {
  const fabBtn = document.getElementById('btn-open-ai-concierge');
  const drawer = document.getElementById('ai-concierge-drawer');
  const closeBtn = document.getElementById('btn-close-ai-concierge');
  const form = document.getElementById('ai-chat-form');
  const input = document.getElementById('ai-chat-input');
  const quickChipsBox = document.getElementById('ai-quick-prompts');

  if (!fabBtn || !drawer) return;

  if (quickChipsBox && !quickChipsBox.querySelector('[data-ai-wa-chip="1"]')) {
    const waChip = document.createElement('button');
    waChip.type = 'button';
    waChip.className = 'ai-chip-btn';
    waChip.dataset.aiWaChip = '1';
    waChip.textContent = '💬 Tanya Admin WA';
    waChip.addEventListener('click', () => {
      window.open(getWhatsAppConsultUrl(''), '_blank', 'noopener,noreferrer');
    });
    quickChipsBox.appendChild(waChip);
  }

  fabBtn.addEventListener('click', () => {
    const willOpen = !drawer.classList.contains('open');
    drawer.classList.toggle('open', willOpen);
    drawer.setAttribute('aria-hidden', String(!willOpen));
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
    });
  }

  document.querySelectorAll('#ai-quick-prompts .ai-chip-btn:not([data-ai-wa-chip="1"])').forEach(btn => {
    btn.addEventListener('click', () => {
      handleAiConciergePrompt(btn.dataset.aiPrompt || btn.textContent);
    });
  });

  if (form && input) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) return;
      input.value = '';
      handleAiConciergePrompt(val);
    });
  }
}
