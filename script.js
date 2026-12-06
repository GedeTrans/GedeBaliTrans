const STORAGE_KEY = 'gede_bali_trans_data_v8';
const SESSION_ADMIN_KEY = 'gede_bali_admin_auth_v8';

const baseSiteData = window.GEDE_BALI_SITE_DATA || {
  settings: {
    whatsapp: '6287830373084',
    tagline: 'Melangkah Demi Masa Depan',
    logo: 'logo.png',
    adminPin: '1234',
    carDeliveryFee: 50000,
    motoDeliveryFee: 50000,
    visitorsTotal: 12480,
    visitorsToday: 148
  },
  categories: {},
  items: [],
  reviews: []
};

let appData = normalizeAppData(loadAppData());
let activeFilter = 'all';
let selectedItem = null;
let modalPhotos = [];
let modalPhotoIndex = 0;
let editorPhotos = [];

let shuttleMap = null;
let pickupMarker = null;
let dropoffMarker = null;
let mapClickMode = 'pickup';

function normalizeAppData(data) {
  if (!data || typeof data !== 'object') {
    data = { settings: {}, categories: {}, items: [], reviews: [] };
  }
  if (!data.settings) data.settings = {};
  if (!data.settings.logo || data.settings.logo.startsWith('data:image')) {
    data.settings.logo = 'logo.png';
  }
  if (!data.categories || typeof data.categories !== 'object') {
    data.categories = {};
  }
  if (!Array.isArray(data.items)) {
    data.items = [];
  }
  if (!Array.isArray(data.reviews)) {
    data.reviews = [];
  }
  data.items.forEach(item => {
    if (!Array.isArray(item.images) || item.images.length === 0) {
      item.images = item.image
        ? [item.image]
        : ['https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80'];
    }
  });
  return data;
}

function loadAppData() {
  const isAdminPage = document.body && document.body.classList.contains('admin-page-body');
  if (isAdminPage) {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
  }
  return JSON.parse(JSON.stringify(baseSiteData));
}

function saveAppData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
    return true;
  } catch (e) {
    alert('Penyimpanan browser penuh. Segera klik "Download File data.js" lalu upload ke GitHub.');
    return false;
  }
}

function compressImageFile(file, maxWidth, quality, callback) {
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let w = img.width;
      let h = img.height;
      if (w > maxWidth) {
        h = Math.round((h * maxWidth) / w);
        w = maxWidth;
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      callback(canvas.toDataURL(outputType, quality));
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function formatRupiah(num) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}

document.addEventListener('DOMContentLoaded', () => {
  const isAdminPage = document.body.classList.contains('admin-page-body');
  if (isAdminPage) {
    initAdminStandalonePage();
  } else {
    initVisitorPage();
  }
});

const SUPABASE_CFG = window.GEDE_BALI_SUPABASE_CONFIG || {};
let isSupabaseConnected = false;
let searchKeyword = '';
let sortMode = 'default';

function hasSupabaseCredentials() {
  return Boolean(
    SUPABASE_CFG.url &&
    SUPABASE_CFG.anonKey &&
    !SUPABASE_CFG.url.includes('YOUR_') &&
    !SUPABASE_CFG.anonKey.includes('YOUR_')
  );
}

async function supabaseRequest(table, method = 'GET', queryOrBody = null, filterQuery = '') {
  if (!hasSupabaseCredentials()) return null;
  const baseUrl = SUPABASE_CFG.url.replace(/\/$/, '');
  const endpoint = `${baseUrl}/rest/v1/${table}${filterQuery}`;
  const headers = {
    'apikey': SUPABASE_CFG.anonKey,
    'Authorization': `Bearer ${SUPABASE_CFG.anonKey}`,
    'Content-Type': 'application/json',
    'Prefer': method === 'POST' ? 'resolution=merge-duplicates,return=representation' : 'return=representation'
  };

  const options = { method, headers };
  if (method !== 'GET' && queryOrBody !== null) {
    options.body = JSON.stringify(queryOrBody);
  }

  const res = await fetch(endpoint, options);
  if (!res.ok) {
    throw new Error(`Supabase ${table} error (${res.status})`);
  }
  if (method === 'DELETE') return true;
  return await res.json();
}

async function syncFromSupabaseIfConfigured() {
  updateAdminDbStatusBadge();
  if (!hasSupabaseCredentials()) return false;

  try {
    const tables = SUPABASE_CFG.tables || {
      settings: 'site_settings',
      categories: 'categories',
      items: 'items',
      reviews: 'reviews'
    };

    const [settingsRows, catRows, itemRows, reviewRows] = await Promise.all([
      supabaseRequest(tables.settings, 'GET', null, '?select=*&limit=1'),
      supabaseRequest(tables.categories, 'GET', null, '?select=*'),
      supabaseRequest(tables.items, 'GET', null, '?select=*'),
      supabaseRequest(tables.reviews, 'GET', null, '?select=*')
    ]);

    if (Array.isArray(settingsRows) && settingsRows.length > 0) {
      const s = settingsRows[0];
      appData.settings = {
        ...appData.settings,
        whatsapp: s.whatsapp || appData.settings.whatsapp,
        tagline: s.tagline || appData.settings.tagline,
        logo: s.logo || appData.settings.logo,
        adminPin: s.admin_pin || s.adminPin || appData.settings.adminPin,
        carDeliveryFee: Number(s.car_delivery_fee ?? s.carDeliveryFee ?? appData.settings.carDeliveryFee),
        motoDeliveryFee: Number(s.moto_delivery_fee ?? s.motoDeliveryFee ?? appData.settings.motoDeliveryFee),
        visitorsTotal: Number(s.visitors_total ?? s.visitorsTotal ?? appData.settings.visitorsTotal),
        visitorsToday: Number(s.visitors_today ?? s.visitorsToday ?? appData.settings.visitorsToday)
      };
    }

    if (Array.isArray(catRows) && catRows.length > 0) {
      const mappedCats = {};
      catRows.forEach(c => {
        if (c && c.id) {
          mappedCats[c.id] = {
            id: c.id,
            name: c.name,
            icon: c.icon || 'fa-layer-group',
            active: c.active !== false
          };
        }
      });
      if (Object.keys(mappedCats).length > 0) {
        appData.categories = mappedCats;
      }
    }

    if (Array.isArray(itemRows) && itemRows.length > 0) {
      appData.items = itemRows.map(it => ({
        id: it.id,
        category: it.category,
        name: it.name,
        desc: it.desc || '',
        durationLabel: it.duration_label || it.durationLabel || '1 Hari',
        price: Number(it.price || 0),
        priceHour: Number(it.price_hour ?? it.priceHour ?? 0),
        priceDay: Number(it.price_day ?? it.priceDay ?? 0),
        priceWeek: Number(it.price_week ?? it.priceWeek ?? 0),
        priceMonth: Number(it.price_month ?? it.priceMonth ?? 0),
        images: Array.isArray(it.images) ? it.images : []
      }));
    }

    if (Array.isArray(reviewRows) && reviewRows.length > 0) {
      appData.reviews = reviewRows.map(r => ({
        name: r.name,
        service: r.service,
        rating: Number(r.rating || 5),
        comment: r.comment || ''
      }));
    }

    appData = normalizeAppData(appData);
    saveAppData();
    isSupabaseConnected = true;
    updateAdminDbStatusBadge();
    return true;
  } catch (err) {
    console.warn('Sinkronisasi Supabase belum aktif / gagal, memakai data lokal:', err.message);
    isSupabaseConnected = false;
    updateAdminDbStatusBadge();
    return false;
  }
}

async function pushItemToSupabase(item) {
  if (!hasSupabaseCredentials() || !item) return;
  const tables = SUPABASE_CFG.tables || { items: 'items' };
  const row = {
    id: item.id,
    category: item.category,
    name: item.name,
    desc: item.desc || '',
    duration_label: item.durationLabel || '1 Hari',
    price: Number(item.price || 0),
    price_hour: Number(item.priceHour || 0),
    price_day: Number(item.priceDay || 0),
    price_week: Number(item.priceWeek || 0),
    price_month: Number(item.priceMonth || 0),
    images: item.images || []
  };
  try {
    await supabaseRequest(tables.items, 'POST', row);
  } catch (e) {
    console.warn('Gagal simpan item ke Supabase:', e.message);
  }
}

async function deleteItemFromSupabase(itemId) {
  if (!hasSupabaseCredentials() || !itemId) return;
  const tables = SUPABASE_CFG.tables || { items: 'items' };
  try {
    await supabaseRequest(tables.items, 'DELETE', null, `?id=eq.${encodeURIComponent(itemId)}`);
  } catch (e) {
    console.warn('Gagal hapus item di Supabase:', e.message);
  }
}

async function pushSettingsToSupabase() {
  if (!hasSupabaseCredentials()) return;
  const tables = SUPABASE_CFG.tables || { settings: 'site_settings' };
  const row = {
    id: 1,
    whatsapp: appData.settings.whatsapp,
    tagline: appData.settings.tagline,
    logo: appData.settings.logo,
    admin_pin: appData.settings.adminPin,
    car_delivery_fee: Number(appData.settings.carDeliveryFee || 0),
    moto_delivery_fee: Number(appData.settings.motoDeliveryFee || 0),
    visitors_total: Number(appData.settings.visitorsTotal || 0),
    visitors_today: Number(appData.settings.visitorsToday || 0)
  };
  try {
    await supabaseRequest(tables.settings, 'POST', row);
  } catch (e) {
    console.warn('Gagal simpan pengaturan ke Supabase:', e.message);
  }
}

async function pushReviewToSupabase(review) {
  if (!hasSupabaseCredentials() || !review) return;
  const tables = SUPABASE_CFG.tables || { reviews: 'reviews' };
  try {
    await supabaseRequest(tables.reviews, 'POST', review);
  } catch (e) {
    console.warn('Gagal kirim ulasan ke Supabase:', e.message);
  }
}

function updateAdminDbStatusBadge() {
  const pill = document.getElementById('admin-db-status-pill');
  if (!pill) return;
  if (isSupabaseConnected || hasSupabaseCredentials()) {
    pill.textContent = 'Supabase Cloud Aktif';
    pill.classList.add('connected');
  } else {
    pill.textContent = 'Mode Lokal / Backup data.js';
    pill.classList.remove('connected');
  }
}

function getComparablePrice(item) {
  if (!item) return 0;
  if (item.category === 'tour') return Number(item.price || 0);
  return Number(item.priceMonth || item.priceDay || item.price || 0);
}

function syncCatalogFilterUI() {
  document.querySelectorAll('#catalog-filter-chips .filter-chip').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filterCat === activeFilter);
  });
}

function generateSmartAiDescription(cat, name, durationLabel, priceVal, priceMonthVal) {
  const cleanName = name || 'Layanan GEDE BALI Trans';
  if (cat === 'tour') {
    const dur = durationLabel || '1 Hari';
    const harga = priceVal ? ` (${formatRupiah(priceVal)})` : '';
    return `Paket perjalanan ${cleanName} durasi ${dur}${harga}. Termasuk kendaraan bersih ber-AC, driver berpengalaman & ramah, rute destinasi populer Bali, serta pendampingan jadwal yang nyaman.`;
  }
  if (cat === 'car') {
    const bulanan = priceMonthVal ? ` Paket bulanan mulai ${formatRupiah(priceMonthVal)}.` : '';
    return `Unit ${cleanName} kondisi prima, kabin bersih, AC dingin, dan perawatan rutin. Cocok untuk harian, wisata, maupun operasional bulanan dengan opsi antar ke lokasi.${bulanan}`;
  }
  if (cat === 'motor') {
    const bulanan = priceMonthVal ? ` Paket bulanan hemat mulai ${formatRupiah(priceMonthVal)}.` : '';
    return `Motor ${cleanName} irit BBM, lincah di lalu lintas Bali, sudah termasuk helm bersih dan perlengkapan berkendara. Tersedia sewa per jam, harian, mingguan, hingga bulanan.${bulanan}`;
  }
  return `Layanan ${cleanName} rutin & terjadwal untuk area Bali dengan driver terverifikasi, ketepatan waktu terjaga, serta penentuan titik jemput dan titik antar yang jelas.`;
}

function openWhatsAppEscalation(userQuestion = '') {
  const waNum = (appData.settings && appData.settings.whatsapp) || '6287830373084';
  const tagline = (appData.settings && appData.settings.tagline) || 'Melangkah Demi Masa Depan';
  const questionPart = userQuestion
    ? `\n\n*Pertanyaan saya:* "${userQuestion}"`
    : '\n\nSaya membutuhkan bantuan admin terkait layanan Tour / Rental / Antar Jemput di Bali.';
  const msg = `Halo Admin *GEDE BALI Trans* ("${tagline}"), saya berkonsultasi melalui *Asisten AI Bali* di website dan ingin menanyakan detail lebih lanjut:${questionPart}`;
  window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`, '_blank');
}

function appendAiMessage(text, sender = 'bot', recommendations = [], waEscalationQuestion = null) {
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

  if (sender === 'bot' && waEscalationQuestion !== null) {
    const waWrap = document.createElement('div');
    waWrap.style.marginTop = '10px';
    const waBtn = document.createElement('button');
    waBtn.type = 'button';
    waBtn.className = 'btn btn-primary btn-sm full-width';
    waBtn.style.background = '#16a34a';
    waBtn.style.borderColor = '#16a34a';
    waBtn.innerHTML = '<i class="fa-brands fa-whatsapp"></i> Lanjut Tanya Admin via WhatsApp';
    waBtn.addEventListener('click', () => openWhatsAppEscalation(waEscalationQuestion));
    waWrap.appendChild(waBtn);
    div.appendChild(waWrap);
  }

  msgBox.appendChild(div);
  msgBox.scrollTop = msgBox.scrollHeight;
}

function handleAiConciergePrompt(rawPrompt) {
  const promptText = (rawPrompt || '').trim();
  if (!promptText) return;

  appendAiMessage(promptText, 'user');

  const q = promptText.toLowerCase();
  const items = Array.isArray(appData.items) ? appData.items : [];

  // Cek jika user secara eksplisit ingin terhubung ke WhatsApp / Admin / CS
  const wantsHumanWa = /\b(wa|whatsapp|admin|cs|customer service|kontak|telepon|hubungi|manusia|staff|operator|chat langsung)\b/i.test(q);
  if (wantsHumanWa) {
    appendAiMessage(
      'Baik! Anda bisa langsung terhubung dengan Admin GEDE BALI Trans di WhatsApp. Pertanyaan Anda sudah kami siapkan otomatis agar cepat dibalas:',
      'bot',
      [],
      promptText
    );
    return;
  }

  // Cek pertanyaan seputar info umum / kontak / pembayaran / syarat / lokasi
  if (/\b(lokasi|alamat|pool|garasi|kantor|dimana|di mana)\b/i.test(q)) {
    appendAiMessage(
      'Operasional & Pool GEDE BALI Trans berlokasi di Bali (melayani area Denpasar, Kuta, Seminyak, Canggu, Ubud, Nusa Dua, dan Bandara Ngurah Rai). Untuk titik lokasi tepat atau permintaan antar unit, silakan hubungi Admin kami di WhatsApp:',
      'bot',
      [],
      promptText
    );
    return;
  }

  if (/\b(syarat|ktp|sim|deposit|jaminan|lepas kunci|driver|supir|bayar|pembayaran|transfer|dp)\b/i.test(q)) {
    appendAiMessage(
      'Untuk layanan sewa dengan driver maupun lepas kunci (KTP & SIM aktif) serta metode pembayaran/DP dapat disesuaikan dengan jadwal Anda. Klik tombol WhatsApp di bawah agar Admin kami mengonfirmasi syarat & ketersediaan unit secara langsung:',
      'bot',
      [],
      promptText
    );
    return;
  }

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

  let matches = targetCat
    ? items.filter(it => it.category === targetCat)
    : keywordMatches;

  // Jika pertanyaan kurang jelas / tidak cocok dengan layanan manapun di katalog
  if (!targetCat && keywordMatches.length === 0) {
    appendAiMessage(
      'Maaf, pertanyaan Anda membutuhkan penjelasan khusus dari tim kami agar informasinya akurat. Silakan klik tombol di bawah untuk langsung terhubung ke WhatsApp Admin GEDE BALI Trans dengan pertanyaan Anda:',
      'bot',
      items.slice(0, 2),
      promptText
    );
    return;
  }

  matches = matches.slice(0, 3);

  let reply = '';
  if (targetCat === 'tour') {
    reply = 'Untuk perjalanan wisata di Bali, paket tour kami sudah disiapkan agar rute lebih efisien dan nyaman. Berikut pilihan paket yang paling relevan (atau konsultasi rute custom lewat WhatsApp di bawah):';
  } else if (targetCat === 'car') {
    reply = 'Untuk kenyamanan perjalanan di Bali, tersedia opsi durasi per jam, harian, mingguan, hingga bulanan serta opsi antar unit ke lokasi:';
  } else if (targetCat === 'motor') {
    reply = 'Untuk mobilitas harian yang praktis dan hemat di Bali, berikut unit motor yang bisa dipilih sesuai kebutuhan durasi Anda:';
  } else if (targetCat === 'shuttle') {
    reply = 'Untuk perjalanan rutin sekolah maupun kantor, Anda dapat menentukan titik jemput dan titik antar langsung di peta saat pemesanan:';
  } else {
    reply = 'Berikut layanan GEDE BALI Trans yang sesuai dengan pencarian Anda. Jika ada pertanyaan tambahan, Anda juga bisa langsung terhubung ke WhatsApp Admin:';
  }

  appendAiMessage(reply, 'bot', matches, promptText);
}

function initVisitorPage() {
  try { incrementVisitorStats(); } catch (e) { console.error(e); }
  try { applyVisitorBranding(); } catch (e) { console.error(e); }
  try { renderDropdownCategories(); } catch (e) { console.error(e); }
  renderServices('all');
  try { renderGalleryShowcase(); } catch (e) { console.error(e); }
  try { renderReviews(); } catch (e) { console.error(e); }
  try { setupVisitorListeners(); } catch (e) { console.error(e); }
  try { setupAiConciergeWidget(); } catch (e) { console.error(e); }

  syncFromSupabaseIfConfigured().then((synced) => {
    if (synced) {
      applyVisitorBranding();
      renderDropdownCategories();
      renderServices(activeFilter);
      renderGalleryShowcase();
      renderReviews();
    }
  });
}

function incrementVisitorStats() {
  const visitKey = 'gede_bali_counted_session';
  let total = Number(appData.settings.visitorsTotal || 12480);
  let today = Number(appData.settings.visitorsToday || 148);
  if (!sessionStorage.getItem(visitKey)) {
    total += 1;
    today += 1;
    sessionStorage.setItem(visitKey, '1');
  }
  const elVis = document.getElementById('stat-visitors');
  const elTod = document.getElementById('stat-today');
  if (elVis) elVis.textContent = total.toLocaleString('id-ID');
  if (elTod) elTod.textContent = today.toLocaleString('id-ID');
}

function applyVisitorBranding() {
  const logoSrc = appData.settings.logo || 'logo.png';
  const tagline = appData.settings.tagline || 'Melangkah Demi Masa Depan';
  const wa = appData.settings.whatsapp || '6287830373084';

  const siteLogo = document.getElementById('site-logo');
  const footerLogo = document.getElementById('footer-logo');
  if (siteLogo) siteLogo.src = logoSrc;
  if (footerLogo) footerLogo.src = logoSrc;

  const heroTag = document.getElementById('hero-tagline-text');
  const footerTag = document.getElementById('footer-tagline');
  const footerWa = document.getElementById('footer-wa-text');
  if (heroTag) heroTag.textContent = tagline;
  if (footerTag) footerTag.textContent = tagline;
  if (footerWa) footerWa.textContent = '+' + wa;
}

function renderDropdownCategories() {
  const navList = document.getElementById('nav-category-list');
  if (!navList) return;
  navList.innerHTML = '';

  const allLi = document.createElement('li');
  allLi.innerHTML = `<a href="#produk-layanan" data-cat="all"><i class="fa-solid fa-border-all"></i> Semua Produk &amp; Layanan</a>`;
  allLi.querySelector('a').addEventListener('click', (e) => {
    e.preventDefault();
    filterByCategory('all');
    const dd = document.getElementById('service-dropdown');
    if (dd) dd.classList.remove('open');
  });
  navList.appendChild(allLi);

  Object.values(appData.categories).forEach(cat => {
    if (!cat || cat.active === false) return;

    const li = document.createElement('li');
    li.innerHTML = `<a href="#produk-layanan" data-cat="${cat.id}"><i class="fa-solid ${cat.icon || 'fa-layer-group'}"></i> ${cat.name}</a>`;
    li.querySelector('a').addEventListener('click', (e) => {
      e.preventDefault();
      filterByCategory(cat.id);
      const dd = document.getElementById('service-dropdown');
      if (dd) dd.classList.remove('open');
    });
    navList.appendChild(li);
  });
}

function filterByCategory(catId) {
  activeFilter = catId;
  syncCatalogFilterUI();
  const heading = document.getElementById('active-category-heading');
  const catObj = appData.categories[catId];
  if (heading) {
    heading.textContent = (catId === 'all' || !catObj)
      ? 'Semua Produk & Layanan GEDE BALI Trans'
      : catObj.name;
  }

  renderServices(catId);
  const section = document.getElementById('produk-layanan');
  if (section) section.scrollIntoView({ behavior: 'smooth' });
}

function renderServices(filterCat = 'all') {
  const grid = document.getElementById('services-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const items = Array.isArray(appData.items) ? appData.items : [];
  const kw = (searchKeyword || '').trim().toLowerCase();
  const visibleItems = items
    .filter(item => {
      const catObj = appData.categories && appData.categories[item.category];
      if (catObj && catObj.active === false) return false;
      const catMatch = filterCat === 'all' || item.category === filterCat;
      if (!catMatch) return false;
      if (!kw) return true;
      const hay = `${item.name || ''} ${item.desc || ''} ${catObj ? catObj.name : ''}`.toLowerCase();
      return hay.includes(kw);
    })
    .sort((a, b) => {
      if (sortMode === 'price-asc') return getComparablePrice(a) - getComparablePrice(b);
      if (sortMode === 'price-desc') return getComparablePrice(b) - getComparablePrice(a);
      return 0;
    });

  if (visibleItems.length === 0) {
    grid.innerHTML = `<p style="grid-column:1/-1; text-align:center; color:#94a3b8;">Belum ada layanan aktif pada kategori ini.</p>`;
    return;
  }

  visibleItems.forEach(item => {
    const catObj = (appData.categories && appData.categories[item.category]) || {
      name: item.category || 'Layanan',
      icon: 'fa-layer-group'
    };
    const isTour = item.category === 'tour';
    const displayPrice = isTour ? (item.price || 0) : (item.priceMonth || item.priceDay || item.price || 0);
    const priceLabel = isTour ? `Paket Tour (${item.durationLabel || 'Paket'})` : 'Mulai Paket Bulanan';
    const priceSuffix = isTour ? '/ paket' : '/ bulan';
    const photos = (Array.isArray(item.images) && item.images.length > 0)
      ? item.images
      : (item.image ? [item.image] : ['logo.png']);

    let deliveryBadge = '';
    if (item.category === 'car') {
      deliveryBadge = `<span class="card-delivery-tag"><i class="fa-solid fa-truck-fast"></i> Antar +${formatRupiah(appData.settings.carDeliveryFee || 50000)}</span>`;
    } else if (item.category === 'motor') {
      deliveryBadge = `<span class="card-delivery-tag"><i class="fa-solid fa-truck-fast"></i> Antar +${formatRupiah(appData.settings.motoDeliveryFee || 50000)}</span>`;
    } else if (item.category === 'shuttle') {
      deliveryBadge = `<span class="card-delivery-tag"><i class="fa-solid fa-map-pin"></i> Pilih Titik Maps</span>`;
    }

    const photoCountBadge = photos.length > 1
      ? `<span class="card-photo-count"><i class="fa-solid fa-images"></i> ${photos.length} Foto</span>`
      : '';

    const miniThumbsHtml = photos.length > 1
      ? `<div class="card-mini-thumbs">
          ${photos.map((src, idx) => `<img src="${src}" class="${idx === 0 ? 'active' : ''}" data-idx="${idx}" alt="Foto ${idx + 1}" />`).join('')}
        </div>`
      : '';

    const card = document.createElement('div');
    card.className = 'service-card';
    card.innerHTML = `
      <div class="card-img-wrap">
        <img class="card-main-img" src="${photos[0]}" alt="${item.name || 'Layanan'}" />
        <span class="card-badge"><i class="fa-solid ${catObj.icon}"></i> ${catObj.name}</span>
        ${photoCountBadge}
        ${deliveryBadge}
      </div>
      ${miniThumbsHtml}
      <div class="card-body">
        <h3>${item.name || 'Layanan GEDE BALI Trans'}</h3>
        <p>${item.desc || ''}</p>
        <div class="card-price-box">
          <span class="price-label">${priceLabel}</span>
          <div class="price-value">${formatRupiah(displayPrice)} <small>${priceSuffix}</small></div>
        </div>
        <button type="button" class="btn btn-primary full-width btn-book-item" data-id="${item.id || ''}">
          <i class="fa-brands fa-whatsapp"></i> ${isTour ? 'Pesan Paket Tour' : 'Hitung Tarif & Pesan'}
        </button>
      </div>
    `;

    const mainImgEl = card.querySelector('.card-main-img');
    card.querySelectorAll('.card-mini-thumbs img').forEach(thumb => {
      thumb.addEventListener('click', (e) => {
        e.stopPropagation();
        mainImgEl.src = thumb.src;
        card.querySelectorAll('.card-mini-thumbs img').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      });
    });

    card.querySelector('.card-img-wrap').addEventListener('click', () => openBookingModal(item));
    card.querySelector('.btn-book-item').addEventListener('click', () => openBookingModal(item));
    grid.appendChild(card);
  });
}

let galleryAllPhotos = [];
let gallerySlotOffsets = [];
let galleryAutoplayTimer = null;
let galleryIsPlaying = true;
let galleryIsHovered = false;
let galleryTickIndex = 0;

function collectAllGalleryPhotos() {
  const list = [];
  (appData.items || []).forEach(item => {
    const catObj = appData.categories && appData.categories[item.category];
    if (catObj && catObj.active === false) return;
    const catName = catObj ? catObj.name : item.category;
    const imgs = Array.isArray(item.images) ? item.images : [];
    imgs.forEach((src, i) => {
      list.push({
        src,
        title: `${item.name}${imgs.length > 1 ? ' (Foto ' + (i + 1) + ')' : ''}`,
        catName
      });
    });
  });
  return list;
}

function updateSingleGalleryTile(tileEl, photo, slotIndex, animate = false) {
  if (!tileEl || !photo) return;
  const imgEl = tileEl.querySelector('img');
  const catEl = tileEl.querySelector('.gallery-tile-cat');
  const titleEl = tileEl.querySelector('.gallery-tile-title');
  const badgeEl = tileEl.querySelector('.gallery-live-badge');

  if (animate) {
    tileEl.classList.remove('slide-swap');
    void tileEl.offsetWidth;
    tileEl.classList.add('slide-swap');
  }

  if (imgEl) {
    imgEl.src = photo.src;
    imgEl.alt = photo.title;
  }
  if (catEl) catEl.textContent = photo.catName;
  if (titleEl) titleEl.textContent = photo.title;
  if (badgeEl) badgeEl.textContent = `Slot #${slotIndex + 1}`;

  tileEl.onclick = () => openLightbox(photo);
}

function renderGalleryShowcase() {
  const galleryGrid = document.getElementById('gallery-showcase-grid');
  if (!galleryGrid) return;

  galleryAllPhotos = collectAllGalleryPhotos();
  if (galleryAllPhotos.length === 0) {
    galleryGrid.innerHTML = `<p style="grid-column:1/-1; text-align:center; color:#94a3b8;">Belum ada foto galeri aktif.</p>`;
    return;
  }

  const slotCount = Math.min(8, galleryAllPhotos.length);
  if (gallerySlotOffsets.length !== slotCount) {
    gallerySlotOffsets = Array.from({ length: slotCount }, (_, idx) => idx % galleryAllPhotos.length);
  }

  galleryGrid.innerHTML = '';
  for (let i = 0; i < slotCount; i++) {
    const photoIdx = gallerySlotOffsets[i] % galleryAllPhotos.length;
    const photo = galleryAllPhotos[photoIdx];

    const tile = document.createElement('div');
    tile.className = 'gallery-tile';
    tile.dataset.slot = String(i);
    tile.innerHTML = `
      <img src="${photo.src}" alt="${photo.title}" />
      <span class="gallery-live-badge">Slot #${i + 1}</span>
      <span class="gallery-zoom-icon"><i class="fa-solid fa-magnifying-glass-plus"></i></span>
      <div class="gallery-tile-overlay">
        <span class="gallery-tile-cat">${photo.catName}</span>
        <div class="gallery-tile-title">${photo.title}</div>
      </div>
    `;
    tile.addEventListener('click', () => openLightbox(photo));
    tile.addEventListener('mouseenter', () => { galleryIsHovered = true; });
    tile.addEventListener('mouseleave', () => { galleryIsHovered = false; });
    galleryGrid.appendChild(tile);
  }

  startGalleryAutoplay();
}

function rotateNextGallerySlot() {
  if (!galleryIsPlaying || galleryIsHovered || galleryAllPhotos.length <= 1) return;
  const galleryGrid = document.getElementById('gallery-showcase-grid');
  if (!galleryGrid) return;

  const tiles = galleryGrid.querySelectorAll('.gallery-tile');
  if (!tiles.length) return;

  const activeSlot = galleryTickIndex % tiles.length;
  gallerySlotOffsets[activeSlot] = (gallerySlotOffsets[activeSlot] + 1) % galleryAllPhotos.length;
  const nextPhoto = galleryAllPhotos[gallerySlotOffsets[activeSlot]];

  updateSingleGalleryTile(tiles[activeSlot], nextPhoto, activeSlot, true);
  galleryTickIndex = (galleryTickIndex + 1) % tiles.length;
}

function startGalleryAutoplay() {
  if (galleryAutoplayTimer) {
    clearInterval(galleryAutoplayTimer);
  }
  galleryAutoplayTimer = setInterval(rotateNextGallerySlot, 1800);
}

function shuffleGalleryPhotos() {
  if (galleryAllPhotos.length <= 1) return;
  for (let i = galleryAllPhotos.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [galleryAllPhotos[i], galleryAllPhotos[j]] = [galleryAllPhotos[j], galleryAllPhotos[i]];
  }
  const galleryGrid = document.getElementById('gallery-showcase-grid');
  if (!galleryGrid) return;
  const tiles = galleryGrid.querySelectorAll('.gallery-tile');
  tiles.forEach((tile, idx) => {
    gallerySlotOffsets[idx] = idx % galleryAllPhotos.length;
    updateSingleGalleryTile(tile, galleryAllPhotos[gallerySlotOffsets[idx]], idx, true);
  });
}

function openLightbox(photo) {
  document.getElementById('lightbox-img').src = photo.src;
  document.getElementById('lightbox-cat').textContent = photo.catName;
  document.getElementById('lightbox-title').textContent = photo.title;
  document.getElementById('gallery-lightbox').classList.add('open');
}

function showAboutSection(shouldScroll = true) {
  const aboutEl = document.getElementById('tentang-kami');
  if (!aboutEl) return;
  aboutEl.style.display = 'block';
  if (shouldScroll) {
    aboutEl.scrollIntoView({ behavior: 'smooth' });
  }
}

function hideAboutSection() {
  const aboutEl = document.getElementById('tentang-kami');
  if (aboutEl) aboutEl.style.display = 'none';
}

function updateModalGallery() {
  if (!modalPhotos.length) return;
  document.getElementById('modal-item-img').src = modalPhotos[modalPhotoIndex];
  document.getElementById('modal-img-counter').textContent = `${modalPhotoIndex + 1} / ${modalPhotos.length}`;

  const prevBtn = document.getElementById('modal-prev-img');
  const nextBtn = document.getElementById('modal-next-img');
  prevBtn.style.display = modalPhotos.length > 1 ? 'flex' : 'none';
  nextBtn.style.display = modalPhotos.length > 1 ? 'flex' : 'none';

  const thumbsWrap = document.getElementById('modal-thumbs-list');
  thumbsWrap.innerHTML = '';
  if (modalPhotos.length > 1) {
    modalPhotos.forEach((src, idx) => {
      const img = document.createElement('img');
      img.src = src;
      if (idx === modalPhotoIndex) img.classList.add('active');
      img.addEventListener('click', () => {
        modalPhotoIndex = idx;
        updateModalGallery();
      });
      thumbsWrap.appendChild(img);
    });
  }
}

function openBookingModal(item) {
  selectedItem = item;
  modalPhotos = (Array.isArray(item.images) && item.images.length > 0) ? item.images : ['logo.png'];
  modalPhotoIndex = 0;

  const catObj = (appData.categories && appData.categories[item.category]) || { name: item.category };
  document.getElementById('modal-category-label').textContent = catObj.name;
  document.getElementById('modal-item-title').textContent = item.name;
  document.getElementById('modal-item-desc').textContent = item.desc;
  updateModalGallery();

  const isTour = item.category === 'tour';
  const isRental = item.category === 'car' || item.category === 'motor';
  const isShuttle = item.category === 'shuttle';

  document.getElementById('duration-section').style.display = isTour ? 'none' : 'block';
  document.getElementById('tour-section').style.display = isTour ? 'block' : 'none';
  document.getElementById('delivery-section').style.display = isRental ? 'block' : 'none';
  document.getElementById('shuttle-map-section').style.display = isShuttle ? 'block' : 'none';

  document.getElementById('book-delivery').checked = false;
  document.getElementById('delivery-address-wrap').style.display = 'none';

  if (isRental) {
    const fee = item.category === 'car' ? appData.settings.carDeliveryFee : appData.settings.motoDeliveryFee;
    document.getElementById('delivery-fee-label').textContent = formatRupiah(fee);
  }

  const now = new Date();
  now.setMinutes(0, 0, 0);
  const start = new Date(now.getTime() + 24 * 3600 * 1000);
  const end = new Date(start.getTime() + 24 * 3600 * 1000);

  document.getElementById('book-start').value = toLocalInputString(start);
  document.getElementById('book-end').value = toLocalInputString(end);
  document.getElementById('tour-date').value = start.toISOString().split('T')[0];

  document.getElementById('booking-modal').classList.add('open');
  if (isShuttle) setTimeout(initShuttleMap, 200);
  calculateBookingPrice();
}

function toLocalInputString(date) {
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function calculateBookingPrice() {
  if (!selectedItem) return;
  const isTour = selectedItem.category === 'tour';
  let baseTotal = 0;
  let deliveryTotal = 0;

  if (isTour) {
    const pax = Math.max(1, parseInt(document.getElementById('tour-pax').value || '1', 10));
    baseTotal = selectedItem.price * pax;
    document.getElementById('summary-base-price').textContent = `${formatRupiah(selectedItem.price)} x ${pax} Pax`;
  } else {
    const unit = document.getElementById('book-unit').value;
    const startVal = new Date(document.getElementById('book-start').value);
    const endVal = new Date(document.getElementById('book-end').value);

    let diffMs = endVal - startVal;
    if (isNaN(diffMs) || diffMs <= 0) diffMs = 3600 * 1000;

    const totalHours = Math.max(1, Math.ceil(diffMs / (1000 * 3600)));
    const totalDays = Math.max(1, Math.ceil(diffMs / (1000 * 3600 * 24)));
    const totalWeeks = Math.max(1, Math.ceil(totalDays / 7));
    const totalMonths = Math.max(1, Math.ceil(totalDays / 30));

    let qty = 1, unitPrice = selectedItem.priceDay, unitLabel = 'Hari';
    if (unit === 'hour') { qty = totalHours; unitPrice = selectedItem.priceHour; unitLabel = 'Jam'; }
    else if (unit === 'day') { qty = totalDays; unitPrice = selectedItem.priceDay; unitLabel = 'Hari'; }
    else if (unit === 'week') { qty = totalWeeks; unitPrice = selectedItem.priceWeek; unitLabel = 'Minggu'; }
    else if (unit === 'month') { qty = totalMonths; unitPrice = selectedItem.priceMonth; unitLabel = 'Bulan'; }

    baseTotal = unitPrice * qty;
    document.getElementById('duration-summary').textContent = `Estimasi Durasi: ${qty} ${unitLabel} (Setara ± ${totalDays} Hari / ${totalHours} Jam)`;
    document.getElementById('summary-base-price').textContent = `${formatRupiah(unitPrice)} x ${qty} ${unitLabel}`;

    const isRental = selectedItem.category === 'car' || selectedItem.category === 'motor';
    const wantDelivery = isRental && document.getElementById('book-delivery').checked;
    if (wantDelivery) {
      deliveryTotal = selectedItem.category === 'car' ? Number(appData.settings.carDeliveryFee) : Number(appData.settings.motoDeliveryFee);
      document.getElementById('summary-delivery-row').style.display = 'flex';
      document.getElementById('summary-delivery-price').textContent = formatRupiah(deliveryTotal);
    } else {
      document.getElementById('summary-delivery-row').style.display = 'none';
    }
  }

  const grandTotal = baseTotal + deliveryTotal;
  document.getElementById('summary-total-price').textContent = formatRupiah(grandTotal);
  return { baseTotal, deliveryTotal, grandTotal };
}

function initShuttleMap() {
  const defaultBali = [-8.6500, 115.2167];
  if (!shuttleMap && typeof L !== 'undefined') {
    shuttleMap = L.map('shuttle-map').setView(defaultBali, 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap' }).addTo(shuttleMap);
    shuttleMap.on('click', (e) => {
      const { lat, lng } = e.latlng;
      const coordText = `Koordinat (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
      if (mapClickMode === 'pickup') {
        if (pickupMarker) shuttleMap.removeLayer(pickupMarker);
        pickupMarker = L.marker([lat, lng]).addTo(shuttleMap).bindPopup('Titik Jemput').openPopup();
        document.getElementById('pickup-location').value = coordText;
      } else {
        if (dropoffMarker) shuttleMap.removeLayer(dropoffMarker);
        dropoffMarker = L.marker([lat, lng]).addTo(shuttleMap).bindPopup('Titik Antar').openPopup();
        document.getElementById('dropoff-location').value = coordText;
      }
    });
  } else if (shuttleMap) {
    shuttleMap.invalidateSize();
  }
}

function renderReviews() {
  const container = document.getElementById('reviews-container');
  if (!container) return;
  container.innerHTML = '';
  appData.reviews.forEach(rev => {
    const stars = '★'.repeat(rev.rating) + '☆'.repeat(5 - rev.rating);
    const div = document.createElement('div');
    div.className = 'review-item';
    div.innerHTML = `<div class="review-top"><strong>${rev.name}</strong><span class="review-stars">${stars}</span></div><span class="review-service-tag">${rev.service}</span><p>${rev.comment}</p>`;
    container.appendChild(div);
  });
}

function setupVisitorListeners() {
  document.querySelectorAll('.nav-link-item').forEach(link => {
    link.addEventListener('click', (e) => {
      const view = link.dataset.view;
      document.querySelectorAll('.nav-link-item').forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      if (view === 'about') {
        e.preventDefault();
        showAboutSection(true);
      } else {
        hideAboutSection();
      }
    });
  });

  document.querySelectorAll('[data-view-trigger]').forEach(el => {
    el.addEventListener('click', (e) => {
      const view = el.dataset.viewTrigger;
      if (view === 'about') {
        e.preventDefault();
        showAboutSection(true);
      } else {
        hideAboutSection();
      }
    });
  });

  const btnCloseAbout = document.getElementById('btn-close-about');
  if (btnCloseAbout) {
    btnCloseAbout.addEventListener('click', () => {
      hideAboutSection();
      document.querySelectorAll('.nav-link-item').forEach(l => l.classList.remove('active'));
      const homeNav = document.querySelector('.nav-link-item[data-view="home"]');
      if (homeNav) homeNav.classList.add('active');
    });
  }

  const btnToggleAutoplay = document.getElementById('btn-toggle-gallery-autoplay');
  if (btnToggleAutoplay) {
    btnToggleAutoplay.addEventListener('click', () => {
      galleryIsPlaying = !galleryIsPlaying;
      btnToggleAutoplay.innerHTML = galleryIsPlaying
        ? '<i class="fa-solid fa-pause"></i> Jeda Rotasi'
        : '<i class="fa-solid fa-play"></i> Lanjutkan Rotasi';
    });
  }

  const btnShuffleGallery = document.getElementById('btn-shuffle-gallery');
  if (btnShuffleGallery) {
    btnShuffleGallery.addEventListener('click', shuffleGalleryPhotos);
  }

  const lightbox = document.getElementById('gallery-lightbox');
  const closeLightbox = document.getElementById('close-lightbox');
  if (closeLightbox) closeLightbox.addEventListener('click', () => lightbox.classList.remove('open'));
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.classList.remove('open');
    });
  }

  const dropdownBtn = document.getElementById('dropdown-btn');
  const serviceDropdown = document.getElementById('service-dropdown');
  if (dropdownBtn && serviceDropdown) {
    dropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      serviceDropdown.classList.toggle('open');
    });
    document.addEventListener('click', () => serviceDropdown.classList.remove('open'));
  }

  const btnKonsultasi = document.getElementById('btn-konsultasi-gratis');
  if (btnKonsultasi) {
    btnKonsultasi.addEventListener('click', () => {
      const msg = `Halo *GEDE BALI Trans* ("${appData.settings.tagline}"), saya ingin *Konsultasi Gratis* mengenai layanan Tour / Rental / Antar Jemput di Bali.`;
      window.open(`https://wa.me/${appData.settings.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
    });
  }

  const closeBookingBtn = document.getElementById('close-booking-modal');
  const bookingModal = document.getElementById('booking-modal');
  if (closeBookingBtn && bookingModal) {
    closeBookingBtn.addEventListener('click', () => bookingModal.classList.remove('open'));
  }

  const prevImgBtn = document.getElementById('modal-prev-img');
  if (prevImgBtn) {
    prevImgBtn.addEventListener('click', () => {
      modalPhotoIndex = (modalPhotoIndex - 1 + modalPhotos.length) % modalPhotos.length;
      updateModalGallery();
    });
  }

  const nextImgBtn = document.getElementById('modal-next-img');
  if (nextImgBtn) {
    nextImgBtn.addEventListener('click', () => {
      modalPhotoIndex = (modalPhotoIndex + 1) % modalPhotos.length;
      updateModalGallery();
    });
  }

  ['book-unit', 'book-start', 'book-end', 'tour-pax'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('change', calculateBookingPrice);
      el.addEventListener('input', calculateBookingPrice);
    }
  });

  const bookDeliveryEl = document.getElementById('book-delivery');
  if (bookDeliveryEl) {
    bookDeliveryEl.addEventListener('change', (e) => {
      const wrap = document.getElementById('delivery-address-wrap');
      if (wrap) wrap.style.display = e.target.checked ? 'block' : 'none';
      calculateBookingPrice();
    });
  }

  const modePickup = document.getElementById('mode-pickup');
  const modeDropoff = document.getElementById('mode-dropoff');
  if (modePickup && modeDropoff) {
    modePickup.addEventListener('click', () => {
      mapClickMode = 'pickup';
      modePickup.classList.add('active');
      modeDropoff.classList.remove('active');
    });

    modeDropoff.addEventListener('click', () => {
      mapClickMode = 'dropoff';
      modeDropoff.classList.add('active');
      modePickup.classList.remove('active');
    });
  }

  const bookingForm = document.getElementById('booking-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const calc = calculateBookingPrice();
      const name = document.getElementById('book-name').value;
      const phone = document.getElementById('book-phone').value;
      const catName = (appData.categories[selectedItem.category] && appData.categories[selectedItem.category].name) || selectedItem.category;

      let detailText = '';
      if (selectedItem.category === 'tour') {
        const tDate = document.getElementById('tour-date').value;
        const pax = document.getElementById('tour-pax').value;
        detailText = `• Tanggal Tour: ${tDate}\n• Jumlah Peserta: ${pax} Orang`;
      } else {
        const start = document.getElementById('book-start').value.replace('T', ' ');
        const end = document.getElementById('book-end').value.replace('T', ' ');
        const durasi = document.getElementById('duration-summary').textContent;
        detailText = `• Mulai: ${start}\n• Selesai: ${end}\n• ${durasi}`;

        if (selectedItem.category === 'car' || selectedItem.category === 'motor') {
          const isDeliv = document.getElementById('book-delivery').checked;
          const addr = document.getElementById('book-delivery-address').value || '-';
          detailText += `\n• Antar ke Lokasi: ${isDeliv ? `Ya (+${formatRupiah(calc.deliveryTotal)}) - Alamat: ${addr}` : 'Ambil di Pool'}`;
        }
        if (selectedItem.category === 'shuttle') {
          const pick = document.getElementById('pickup-location').value || '-';
          const drop = document.getElementById('dropoff-location').value || '-';
          detailText += `\n• Titik Jemput: ${pick}\n• Titik Antar: ${drop}`;
        }
      }

      const waMessage = `Halo *GEDE BALI Trans*, saya ingin melakukan pemesanan:\n*Kategori:* ${catName}\n*Layanan:* ${selectedItem.name}\n*Nama Pemesan:* ${name}\n*No. HP/WA:* ${phone}\n\n*Detail Pesanan:*\n${detailText}\n\n*Estimasi Total:* ${formatRupiah(calc.grandTotal)}\n\nMohon konfirmasi ketersediaan jadwal/unit. Terima kasih!`;
      window.open(`https://wa.me/${appData.settings.whatsapp}?text=${encodeURIComponent(waMessage)}`, '_blank');
    });
  }

  document.querySelectorAll('#star-selector i').forEach(star => {
    star.addEventListener('click', () => {
      const val = parseInt(star.dataset.val, 10);
      const ratingInput = document.getElementById('rev-rating');
      if (ratingInput) ratingInput.value = val;
      document.querySelectorAll('#star-selector i').forEach(s => s.classList.toggle('active', parseInt(s.dataset.val, 10) <= val));
    });
  });

  document.querySelectorAll('#catalog-filter-chips .filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      activeFilter = chip.dataset.filterCat || 'all';
      syncCatalogFilterUI();
      const heading = document.getElementById('active-category-heading');
      const catObj = appData.categories && appData.categories[activeFilter];
      if (heading) {
        heading.textContent = (activeFilter === 'all' || !catObj)
          ? 'Semua Produk & Layanan GEDE BALI Trans'
          : catObj.name;
      }
      renderServices(activeFilter);
    });
  });

  const searchInputEl = document.getElementById('catalog-search-input');
  if (searchInputEl) {
    searchInputEl.addEventListener('input', (e) => {
      searchKeyword = e.target.value || '';
      renderServices(activeFilter);
    });
  }

  const sortSelectEl = document.getElementById('catalog-sort-select');
  if (sortSelectEl) {
    sortSelectEl.addEventListener('change', (e) => {
      sortMode = e.target.value || 'default';
      renderServices(activeFilter);
    });
  }

  const reviewForm = document.getElementById('review-form');
  if (reviewForm) {
    reviewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const newReview = {
        name: document.getElementById('rev-name').value,
        service: document.getElementById('rev-service').value,
        rating: parseInt(document.getElementById('rev-rating').value, 10),
        comment: document.getElementById('rev-comment').value
      };
      appData.reviews.unshift(newReview);
      saveAppData();
      pushReviewToSupabase(newReview);
      renderReviews();
      e.target.reset();
      alert('Terima kasih! Penilaian Anda berhasil ditampilkan.');
    });
  }
}

function setAiDrawerState(isOpen) {
  const drawer = document.getElementById('ai-concierge-drawer');
  if (!drawer) return;
  drawer.classList.toggle('open', isOpen);
  drawer.style.display = isOpen ? 'flex' : 'none';
  drawer.setAttribute('aria-hidden', String(!isOpen));
  if (isOpen) {
    const input = document.getElementById('ai-chat-input');
    if (input) setTimeout(() => input.focus(), 50);
  }
}

function setupAiConciergeWidget() {
  const fabBtn = document.getElementById('btn-open-ai-concierge');
  const drawer = document.getElementById('ai-concierge-drawer');
  const closeBtn = document.getElementById('btn-close-ai-concierge');
  const form = document.getElementById('ai-chat-form');
  const input = document.getElementById('ai-chat-input');
  const quickPromptsWrap = document.getElementById('ai-quick-prompts');

  if (!fabBtn || !drawer) return;

  fabBtn.style.pointerEvents = 'auto';
  fabBtn.style.cursor = 'pointer';

  fabBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const currentlyOpen = drawer.classList.contains('open') || drawer.style.display === 'flex';
    setAiDrawerState(!currentlyOpen);
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setAiDrawerState(false);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) {
      setAiDrawerState(false);
    }
  });

  // Tambahkan tombol pintas WhatsApp langsung di bar quick prompts
  if (quickPromptsWrap && !quickPromptsWrap.querySelector('.ai-wa-direct-chip')) {
    const waChip = document.createElement('button');
    waChip.type = 'button';
    waChip.className = 'ai-chip-btn ai-wa-direct-chip';
    waChip.innerHTML = '<i class="fa-brands fa-whatsapp"></i> Chat Admin WA';
    waChip.addEventListener('click', (e) => {
      e.preventDefault();
      openWhatsAppEscalation('');
    });
    quickPromptsWrap.appendChild(waChip);
  }

  document.querySelectorAll('#ai-quick-prompts .ai-chip-btn:not(.ai-wa-direct-chip)').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      setAiDrawerState(true);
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

function initAdminStandalonePage() {
  updateAdminDbStatusBadge();
  syncFromSupabaseIfConfigured().then((synced) => {
    if (synced && document.getElementById('admin-dashboard-view').style.display !== 'none') {
      loadAdminDashboard();
    }
  });
  document.getElementById('admin-site-logo').src = appData.settings.logo || 'logo.png';

  const showDashboard = () => {
    document.getElementById('admin-login-view').style.display = 'none';
    document.getElementById('admin-dashboard-view').style.display = 'block';
    document.getElementById('btn-admin-logout').style.display = 'inline-flex';
    loadAdminDashboard();
  };

  if (sessionStorage.getItem(SESSION_ADMIN_KEY) === 'true') {
    showDashboard();
  }

  document.getElementById('admin-login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const enteredPin = document.getElementById('admin-pin-input').value.trim();
    const validPin = appData.settings.adminPin || '1234';
    if (enteredPin === validPin) {
      sessionStorage.setItem(SESSION_ADMIN_KEY, 'true');
      showDashboard();
    } else {
      alert('PIN salah! Gunakan PIN Admin yang benar.');
    }
  });

  document.getElementById('btn-admin-logout').addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_ADMIN_KEY);
    location.reload();
  });

  document.getElementById('btn-export-datajs').addEventListener('click', () => {
    const fileContent = 'window.GEDE_BALI_SITE_DATA = ' + JSON.stringify(appData, null, 2) + ';\n';
    const blob = new Blob([fileContent], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.js';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    alert('File data.js berhasil diunduh! Upload/replace file data.js ke GitHub agar semua foto layanan & galeri muncul di semua perangkat.');
  });

  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.tab).classList.add('active');
    });
  });

  document.getElementById('btn-save-general').addEventListener('click', () => {
    appData.settings.whatsapp = document.getElementById('adm-wa-number').value.trim();
    appData.settings.tagline = document.getElementById('adm-tagline').value.trim();
    appData.settings.carDeliveryFee = Number(document.getElementById('adm-car-delivery').value || 0);
    appData.settings.motoDeliveryFee = Number(document.getElementById('adm-moto-delivery').value || 0);

    const newPin = document.getElementById('adm-new-pin').value.trim();
    if (newPin) {
      appData.settings.adminPin = newPin;
      document.getElementById('adm-new-pin').value = '';
    }

    if (saveAppData()) {
      pushSettingsToSupabase();
      alert('Pengaturan tersimpan!');
    }
  });

  document.getElementById('btn-reset-default').addEventListener('click', () => {
    if (confirm('Yakin ingin mengembalikan data admin ke data server (data.js)?')) {
      localStorage.removeItem(STORAGE_KEY);
      appData = normalizeAppData(JSON.parse(JSON.stringify(baseSiteData)));
      loadAdminDashboard();
      alert('Data admin dikembalikan sesuai file data.js.');
    }
  });

  document.getElementById('admin-filter-cat').addEventListener('change', renderAdminItemsList);
  document.getElementById('btn-add-new-item').addEventListener('click', () => openItemEditor(null));
  document.getElementById('edit-item-cat').addEventListener('change', toggleEditorPriceFields);
  document.getElementById('btn-cancel-item').addEventListener('click', () => document.getElementById('item-editor-card').style.display = 'none');

  document.getElementById('edit-item-img-files').addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    files.forEach(file => {
      compressImageFile(file, 720, 0.78, (compressedDataUrl) => {
        editorPhotos.push(compressedDataUrl);
        renderEditorPhotoGallery();
      });
    });
    e.target.value = '';
  });

  const btnAiDesc = document.getElementById('btn-ai-generate-desc');
  if (btnAiDesc) {
    btnAiDesc.addEventListener('click', () => {
      const catVal = document.getElementById('edit-item-cat').value;
      const nameVal = document.getElementById('edit-item-name').value.trim();
      const durVal = document.getElementById('edit-tour-duration').value.trim();
      const priceVal = Number(document.getElementById('edit-tour-price').value || 0);
      const monthVal = Number(document.getElementById('edit-price-month').value || 0);
      document.getElementById('edit-item-desc').value = generateSmartAiDescription(catVal, nameVal, durVal, priceVal, monthVal);
    });
  }

  document.getElementById('btn-add-url-photo').addEventListener('click', () => {
    const urlInput = document.getElementById('edit-add-img-url');
    const urlVal = urlInput.value.trim();
    if (!urlVal) return;
    editorPhotos.push(urlVal);
    urlInput.value = '';
    renderEditorPhotoGallery();
  });

  document.getElementById('btn-save-item').addEventListener('click', () => {
    const id = document.getElementById('edit-item-id').value;
    const cat = document.getElementById('edit-item-cat').value;
    const name = document.getElementById('edit-item-name').value.trim();
    const desc = document.getElementById('edit-item-desc').value.trim();

    if (!name) { alert('Nama layanan wajib diisi!'); return; }

    const finalImages = editorPhotos.length > 0 ? [...editorPhotos] : ['https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80'];
    const payload = { id: id || ('item-' + Date.now()), category: cat, name, desc, images: finalImages };

    if (cat === 'tour') {
      payload.durationLabel = document.getElementById('edit-tour-duration').value || '1 Hari';
      payload.price = Number(document.getElementById('edit-tour-price').value || 0);
    } else {
      payload.priceHour = Number(document.getElementById('edit-price-hour').value || 0);
      payload.priceDay = Number(document.getElementById('edit-price-day').value || 0);
      payload.priceWeek = Number(document.getElementById('edit-price-week').value || 0);
      payload.priceMonth = Number(document.getElementById('edit-price-month').value || 0);
    }

    if (id) {
      const idx = appData.items.findIndex(x => x.id === id);
      if (idx !== -1) appData.items[idx] = payload;
    } else {
      appData.items.unshift(payload);
    }

    if (saveAppData()) {
      pushItemToSupabase(payload);
      renderAdminItemsList();
      document.getElementById('item-editor-card').style.display = 'none';
      alert(`Berhasil menyimpan produk/layanan dengan ${finalImages.length} foto!`);
    }
  });
}

function renderEditorPhotoGallery() {
  const grid = document.getElementById('editor-photo-gallery');
  grid.innerHTML = '';
  editorPhotos.forEach((src, idx) => {
    const card = document.createElement('div');
    card.className = 'editor-photo-card';
    card.innerHTML = `
      <img src="${src}" alt="Foto ${idx + 1}" />
      <span class="editor-photo-badge">${idx === 0 ? 'Foto Utama' : 'Foto #' + (idx + 1)}</span>
      <button type="button" class="btn-remove-photo" title="Hapus foto ini"><i class="fa-solid fa-xmark"></i></button>
    `;
    card.querySelector('.btn-remove-photo').addEventListener('click', () => {
      editorPhotos.splice(idx, 1);
      renderEditorPhotoGallery();
    });
    grid.appendChild(card);
  });
}

function loadAdminDashboard() {
  document.getElementById('adm-wa-number').value = appData.settings.whatsapp;
  document.getElementById('adm-tagline').value = appData.settings.tagline;
  document.getElementById('adm-car-delivery').value = appData.settings.carDeliveryFee;
  document.getElementById('adm-moto-delivery').value = appData.settings.motoDeliveryFee;

  const toggleContainer = document.getElementById('admin-category-toggles');
  toggleContainer.innerHTML = '';
  Object.values(appData.categories).forEach(cat => {
    const row = document.createElement('div');
    row.className = 'toggle-row';
    row.innerHTML = `
      <div>
        <strong><i class="fa-solid ${cat.icon}" style="color:#e11d24; margin-right:8px;"></i> ${cat.name}</strong>
        <p style="font-size:0.8rem; color:#94a3b8;">Status saat ini: <strong>${cat.active ? 'AKTIF (Tampil di Website)' : 'NONAKTIF (Disembunyikan)'}</strong></p>
      </div>
      <label class="switch"><input type="checkbox" ${cat.active ? 'checked' : ''} /><span class="slider"></span></label>
    `;
    row.querySelector('input').addEventListener('change', (e) => {
      appData.categories[cat.id].active = e.target.checked;
      saveAppData();
      loadAdminDashboard();
    });
    toggleContainer.appendChild(row);
  });
  renderAdminItemsList();
}

function toggleEditorPriceFields() {
  const cat = document.getElementById('edit-item-cat').value;
  document.getElementById('edit-tour-price-group').style.display = cat === 'tour' ? 'grid' : 'none';
  document.getElementById('edit-rental-price-group').style.display = cat === 'tour' ? 'none' : 'block';
}

function openItemEditor(item) {
  const card = document.getElementById('item-editor-card');
  card.style.display = 'block';
  document.getElementById('edit-item-img-files').value = '';
  document.getElementById('edit-add-img-url').value = '';

  if (item) {
    document.getElementById('editor-title').textContent = 'Edit Layanan: ' + item.name;
    document.getElementById('edit-item-id').value = item.id;
    document.getElementById('edit-item-cat').value = item.category;
    document.getElementById('edit-item-name').value = item.name;
    document.getElementById('edit-item-desc').value = item.desc;
    editorPhotos = Array.isArray(item.images) ? [...item.images] : (item.image ? [item.image] : []);
    document.getElementById('edit-tour-duration').value = item.durationLabel || '';
    document.getElementById('edit-tour-price').value = item.price || 0;
    document.getElementById('edit-price-hour').value = item.priceHour || 0;
    document.getElementById('edit-price-day').value = item.priceDay || 0;
    document.getElementById('edit-price-week').value = item.priceWeek || 0;
    document.getElementById('edit-price-month').value = item.priceMonth || 0;
  } else {
    document.getElementById('editor-title').textContent = 'Tambah Produk / Layanan Baru';
    document.getElementById('edit-item-id').value = '';
    document.getElementById('edit-item-cat').value = 'car';
    document.getElementById('edit-item-name').value = '';
    document.getElementById('edit-item-desc').value = '';
    editorPhotos = [];
    document.getElementById('edit-tour-duration').value = '1 Hari';
    document.getElementById('edit-tour-price').value = 500000;
    document.getElementById('edit-price-hour').value = 50000;
    document.getElementById('edit-price-day').value = 300000;
    document.getElementById('edit-price-week').value = 1800000;
    document.getElementById('edit-price-month').value = 5500000;
  }
  renderEditorPhotoGallery();
  toggleEditorPriceFields();
  card.scrollIntoView({ behavior: 'smooth' });
}

function renderAdminItemsList() {
  const filter = document.getElementById('admin-filter-cat').value;
  const list = document.getElementById('admin-items-list');
  list.innerHTML = '';

  appData.items
    .filter(item => filter === 'all' || item.category === filter)
    .forEach(item => {
      const priceText = item.category === 'tour'
        ? formatRupiah(item.price)
        : `Bulanan: ${formatRupiah(item.priceMonth)} | Harian: ${formatRupiah(item.priceDay)}`;
      const photos = (item.images && item.images.length > 0) ? item.images : ['logo.png'];

      const row = document.createElement('div');
      row.className = 'admin-item-row';
      row.innerHTML = `
        <div class="admin-item-info">
          <img src="${photos[0]}" alt="${item.name}" />
          <div>
            <strong>${item.name}</strong>
            <div style="font-size:0.78rem; color:#94a3b8;">${appData.categories[item.category].name} — ${priceText} • <span style="color:#4ade80;">${photos.length} Foto</span></div>
          </div>
        </div>
        <div class="admin-item-actions">
          <button class="btn btn-admin btn-sm btn-edit"><i class="fa-solid fa-pen"></i> Edit</button>
          <button class="btn btn-primary btn-sm btn-del"><i class="fa-solid fa-trash"></i></button>
        </div>
      `;
      row.querySelector('.btn-edit').addEventListener('click', () => openItemEditor(item));
      row.querySelector('.btn-del').addEventListener('click', () => {
        if (confirm(`Hapus layanan "${item.name}"?`)) {
          appData.items = appData.items.filter(x => x.id !== item.id);
          saveAppData();
          deleteItemFromSupabase(item.id);
          renderAdminItemsList();
        }
      });
      list.appendChild(row);
    });
}
