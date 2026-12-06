const STORAGE_KEY = 'gede_bali_trans_data_v9';
const SESSION_ADMIN_KEY = 'gede_bali_admin_auth_v9';
const AI_MEMORY_KEY = 'gede_bali_ai_learned_qa_v1';

const baseSiteData = window.GEDE_BALI_SITE_DATA || {
  settings: {
    whatsapp: '6287830373084',
    whatsappAdmins: [
      {
        id: 'wa-admin-1',
        name: 'Admin Utama (Reservasi & Tour)',
        number: '6287830373084',
        role: 'Fast Response 24 Jam',
        active: true
      }
    ],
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
  portfolios: [],
  reviews: []
};

let appData = normalizeAppData(loadAppData());
let aiLearnedMemory = loadAiLearnedMemory();
let activeFilter = 'all';
let selectedItem = null;
let modalPhotos = [];
let modalPhotoIndex = 0;
let editorPhotos = [];
let portfolioEditorPhotos = [];
let pendingWaMessage = '';

let shuttleMap = null;
let pickupMarker = null;
let dropoffMarker = null;
let mapClickMode = 'pickup';

function normalizeAppData(data) {
  if (!data || typeof data !== 'object') {
    data = { settings: {}, categories: {}, items: [], portfolios: [], reviews: [] };
  }
  if (!data.settings) data.settings = {};
  if (!data.settings.logo || data.settings.logo.startsWith('data:image')) {
    data.settings.logo = 'logo.png';
  }
  if (!Array.isArray(data.settings.whatsappAdmins) || data.settings.whatsappAdmins.length === 0) {
    const fallbackNum = data.settings.whatsapp || '6287830373084';
    data.settings.whatsappAdmins = [
      {
        id: 'wa-admin-1',
        name: 'Admin Utama GEDE BALI Trans',
        number: fallbackNum,
        role: 'Reservasi & Konsultasi 24 Jam',
        active: true
      }
    ];
  }
  if (!data.categories || typeof data.categories !== 'object') {
    data.categories = {};
  }
  if (!Array.isArray(data.items)) {
    data.items = [];
  }
  if (!Array.isArray(data.portfolios)) {
    data.portfolios = [];
  }
  if (!Array.isArray(data.reviews)) {
    data.reviews = [];
  }
  data.items.forEach(item => {
    if (!Array.isArray(item.images) || item.images.length === 0) {
      item.images = item.image
        ? [item.image]
        : ['https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=85'];
    }
  });
  data.portfolios.forEach(pf => {
    if (!Array.isArray(pf.images) || pf.images.length === 0) {
      pf.images = ['https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85'];
    }
  });
  return data;
}

function loadAiLearnedMemory() {
  const defaultSeed = [
    {
      id: 'seed-nego-bali',
      question: 'Bisa tiang nego harga sewa?',
      answer: 'Nggih, sane ten dados masalah! Tiang sampun nyatet pitaken druene indik nego harga. Antuk durasi langkung suwe utawi pemesanan khusus, tim admin GEDE BALI Trans prasida ngewantu ngaptiang penawaran sane becik. Ngiring chat langsung Admin WA ring sor niki.',
      lang: 'bal',
      topic: 'nego',
      count: 1,
      updatedAt: new Date().toISOString()
    },
    {
      id: 'seed-please-drop',
      question: 'Please drop to hotel or airport',
      answer: 'Sure! I have noted your request for drop-off/delivery service. We can arrange unit delivery or drop-off to airports, hotels, villas, or your preferred spot in Bali. Please connect with our WhatsApp admin below with your exact location and schedule.',
      lang: 'en',
      topic: 'drop',
      count: 1,
      updatedAt: new Date().toISOString()
    },
    {
      id: 'seed-bisa-ambil',
      question: 'Bisa saya ambil sendiri unitnya?',
      answer: 'Bisa banget! Sudah saya catat pertanyaan Anda mengenai pengambilan unit langsung. Anda bisa mengambil unit langsung maupun memilih layanan antar ke lokasi sesuai kebutuhan. Silakan hubungi Admin WhatsApp kami di bawah ini untuk cek titik pengambilan dan jadwalnya ya.',
      lang: 'id',
      topic: 'pickup_self',
      count: 1,
      updatedAt: new Date().toISOString()
    }
  ];

  try {
    const raw = localStorage.getItem(AI_MEMORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {}

  try {
    localStorage.setItem(AI_MEMORY_KEY, JSON.stringify(defaultSeed));
  } catch (e) {}
  return defaultSeed;
}

function saveAiLearnedMemory() {
  try {
    localStorage.setItem(AI_MEMORY_KEY, JSON.stringify(aiLearnedMemory.slice(0, 150)));
  } catch (e) {}
}

function detectVisitorLanguageStyle(text) {
  const q = (text || '').toLowerCase();

  // Indikator Bahasa Bali / gaya tiang-ampura-nggih
  const balineseScore = [
    /\btiang\b/, /\bnggih\b/, /\bampura\b/, /\bsuksma\b/, /\bngiring\b/,
    /\bnyen\b/, /\bpidan\b/, /\bdija\b/, /\bdija\b/, /\bsekadi\b/,
    /\bsane\b/, /\bten\b/, /\bprasida\b/, /\bmelajah\b/, /\bjalan-jalan\b/
  ].reduce((acc, rx) => acc + (rx.test(q) ? 1 : 0), 0);

  // Indikator Bahasa Inggris / campuran
  const englishScore = [
    /\bplease\b/, /\bdrop\b/, /\bpickup\b/, /\bpick up\b/, /\bcan i\b/,
    /\bcould you\b/, /\bhow much\b/, /\bprice\b/, /\brent\b/, /\bcar\b/,
    /\bmotorbike\b/, /\bscooter\b/, /\btour\b/, /\bairport\b/, /\bhotel\b/,
    /\bavailable\b/, /\bbook\b/, /\bnego\b/
  ].reduce((acc, rx) => acc + (rx.test(q) ? 1 : 0), 0);

  if (balineseScore >= 1 && balineseScore >= englishScore) return 'bal';
  if (englishScore >= 2 || (/\b(please|drop|can i|how much|available|book)\b/i.test(q) && balineseScore === 0)) {
    return 'en';
  }
  return 'id';
}

function tokenizeForSimilarity(str) {
  return (str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2);
}

function findBestLearnedQa(promptText) {
  const promptTokens = new Set(tokenizeForSimilarity(promptText));
  if (promptTokens.size === 0 || !Array.isArray(aiLearnedMemory)) return null;

  let bestEntry = null;
  let bestScore = 0;

  aiLearnedMemory.forEach(entry => {
    const entryTokens = tokenizeForSimilarity(entry.question);
    if (!entryTokens.length) return;
    let overlap = 0;
    entryTokens.forEach(t => {
      if (promptTokens.has(t)) overlap += 1;
    });
    const score = overlap / Math.max(promptTokens.size, entryTokens.length);
    if (overlap >= 2 && score >= 0.45 && score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  });

  return bestEntry;
}

function recordLearnedQa(question, answer, lang, topic = 'general') {
  const cleanQ = (question || '').trim();
  const cleanA = (answer || '').trim();
  if (!cleanQ || !cleanA) return;

  const existingIdx = aiLearnedMemory.findIndex(
    item => (item.question || '').toLowerCase() === cleanQ.toLowerCase()
  );

  if (existingIdx !== -1) {
    aiLearnedMemory[existingIdx] = {
      ...aiLearnedMemory[existingIdx],
      answer: cleanA,
      lang,
      topic,
      count: Number(aiLearnedMemory[existingIdx].count || 1) + 1,
      updatedAt: new Date().toISOString()
    };
    const [updated] = aiLearnedMemory.splice(existingIdx, 1);
    aiLearnedMemory.unshift(updated);
  } else {
    aiLearnedMemory.unshift({
      id: 'qa-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      question: cleanQ,
      answer: cleanA,
      lang,
      topic,
      count: 1,
      updatedAt: new Date().toISOString()
    });
  }

  saveAiLearnedMemory();
}

function getActiveWhatsAppAdmins() {
  const list = Array.isArray(appData.settings.whatsappAdmins) ? appData.settings.whatsappAdmins : [];
  const activeList = list.filter(a => a && a.active !== false && String(a.number || '').trim() !== '');
  if (activeList.length > 0) return activeList;
  return [
    {
      id: 'wa-fallback',
      name: 'Admin GEDE BALI Trans',
      number: appData.settings.whatsapp || '6287830373084',
      role: 'Layanan Pelanggan',
      active: true
    }
  ];
}

function cleanWaNumber(num) {
  let digits = String(num || '').replace(/\D/g, '');
  if (digits.startsWith('0')) digits = '62' + digits.slice(1);
  return digits || '6287830373084';
}

function formatDisplayPhone(num) {
  const digits = cleanWaNumber(num);
  if (digits.startsWith('62')) {
    return '+62 ' + digits.slice(2).replace(/(\d{3})(\d{4})(\d+)/, '$1-$2-$3');
  }
  return '+' + digits;
}

function triggerWhatsAppChat(messageText, specificNumber = null) {
  if (specificNumber) {
    window.open(`https://wa.me/${cleanWaNumber(specificNumber)}?text=${encodeURIComponent(messageText)}`, '_blank');
    return;
  }
  const activeAdmins = getActiveWhatsAppAdmins();
  if (activeAdmins.length === 1) {
    window.open(`https://wa.me/${cleanWaNumber(activeAdmins[0].number)}?text=${encodeURIComponent(messageText)}`, '_blank');
    return;
  }
  openWhatsAppSelectorModal(messageText, activeAdmins);
}

function openWhatsAppSelectorModal(messageText, activeAdmins) {
  pendingWaMessage = messageText;
  const modal = document.getElementById('wa-selector-modal');
  const container = document.getElementById('wa-admin-choices');
  if (!modal || !container) {
    const first = activeAdmins[0];
    if (first) {
      window.open(`https://wa.me/${cleanWaNumber(first.number)}?text=${encodeURIComponent(messageText)}`, '_blank');
    }
    return;
  }

  container.innerHTML = '';
  activeAdmins.forEach(adm => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'wa-admin-card';
    btn.innerHTML = `
      <div class="wa-admin-card-info">
        <strong>${adm.name}</strong>
        <small>${adm.role || 'Admin Layanan'} &bull; ${formatDisplayPhone(adm.number)}</small>
      </div>
      <span class="wa-admin-card-badge"><i class="fa-brands fa-whatsapp"></i> Chat Sekarang</span>
    `;
    btn.addEventListener('click', () => {
      modal.classList.remove('open');
      window.open(`https://wa.me/${cleanWaNumber(adm.number)}?text=${encodeURIComponent(pendingWaMessage)}`, '_blank');
    });
    container.appendChild(btn);
  });

  modal.classList.add('open');
}

function loadAppData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    } catch (e) {}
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

function buildWhatsAppQuestionMessage(userQuestion = '', lang = 'id') {
  const tagline = (appData.settings && appData.settings.tagline) || 'Melangkah Demi Masa Depan';
  if (lang === 'bal') {
    const qPart = userQuestion
      ? `\n\n*Pitaken tiang:* "${userQuestion}"`
      : '\n\nTiang meledeng mataken indik layanan Tour / Rental / Antar Jemput ring Bali.';
    return `Om Swastyastu Admin *GEDE BALI Trans* ("${tagline}"), tiang nyapa saking *Asisten AI Bali* ring website lan meledeng mataken:${qPart}`;
  }
  if (lang === 'en') {
    const qPart = userQuestion
      ? `\n\n*My question:* "${userQuestion}"`
      : '\n\nI would like to ask about Tour / Car & Motor Rental / Shuttle services in Bali.';
    return `Hello *GEDE BALI Trans* Admin ("${tagline}"), I am reaching out from *Asisten AI Bali* on your website regarding:${qPart}`;
  }
  const questionPart = userQuestion
    ? `\n\n*Pertanyaan saya:* "${userQuestion}"`
    : '\n\nSaya ingin berkonsultasi lebih lanjut mengenai layanan Tour / Rental / Antar Jemput di Bali.';
  return `Halo Admin *GEDE BALI Trans* ("${tagline}"), saya menyapa dari *Asisten AI Bali* di website dan ingin menanyakan detail perjalanan saya:${questionPart}`;
}

function appendAiMessage(text, sender = 'bot', recommendations = [], waEscalationQuestion = null, lang = 'id', learnedMeta = null) {
  const msgBox = document.getElementById('ai-chat-messages');
  if (!msgBox) return;

  const div = document.createElement('div');
  div.className = `ai-msg ${sender === 'user' ? 'ai-msg-user' : 'ai-msg-bot'}`;

  if (sender === 'bot' && learnedMeta && learnedMeta.reusedCount > 0) {
    const tag = document.createElement('small');
    tag.style.display = 'block';
    tag.style.opacity = '0.75';
    tag.style.marginBottom = '4px';
    tag.textContent = `Tercatat & dipelajari (${learnedMeta.reusedCount}x ditanyakan)`;
    div.appendChild(tag);
  }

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

      const ctaLabel = lang === 'en'
        ? 'View Details & Estimate'
        : (lang === 'bal' ? 'Cingak Detail & Tarif' : 'Lihat Detail & Hitung Tarif');

      card.innerHTML = `
        <strong>${item.name}</strong>
        <span>${priceStr}</span>
        <div class="ai-rec-actions">
          <button type="button" class="btn btn-primary btn-sm ai-pick-item">${ctaLabel}</button>
        </div>
      `;
      card.querySelector('.ai-pick-item').addEventListener('click', () => {
        openBookingModal(item);
      });
      div.appendChild(card);
    });
  }

  if (sender === 'bot' && waEscalationQuestion !== null) {
    const activeAdmins = getActiveWhatsAppAdmins();
    const waWrap = document.createElement('div');
    waWrap.className = 'ai-wa-options-wrap';

    activeAdmins.forEach(adm => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ai-wa-btn-item';
      const chatLabel = lang === 'en' ? 'Chat' : (lang === 'bal' ? 'Chat sareng' : 'Chat');
      btn.innerHTML = `
        <span><i class="fa-brands fa-whatsapp"></i> ${chatLabel} ${adm.name}</span>
        <small>${adm.role || 'Aktif'}</small>
      `;
      btn.addEventListener('click', () => {
        const msg = buildWhatsAppQuestionMessage(waEscalationQuestion, lang);
        triggerWhatsAppChat(msg, adm.number);
      });
      waWrap.appendChild(btn);
    });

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
  const lang = detectVisitorLanguageStyle(promptText);
  const items = Array.isArray(appData.items) ? appData.items : [];
  const deliveryFee = Number(appData.settings?.carDeliveryFee || appData.settings?.motoDeliveryFee || 50000);

  // 1. Cek memori Q&A yang sudah pernah direkam & dipelajari
  const learnedMatch = findBestLearnedQa(promptText);
  if (learnedMatch) {
    recordLearnedQa(promptText, learnedMatch.answer, lang, learnedMatch.topic || 'learned');
    const updatedEntry = aiLearnedMemory[0];
    appendAiMessage(
      learnedMatch.answer,
      'bot',
      [],
      promptText,
      lang,
      { reusedCount: updatedEntry ? updatedEntry.count : 1 }
    );
    return;
  }

  // 2. Sapaan hangat sesuai bahasa
  if (/^(halo|hai|hi|hello|pagi|siang|sore|malam|permisi|assalamualaikum|om swastiastu|rahajeng|nggih|tiang)\b/i.test(q) && q.split(/\s+/).length <= 5) {
    const greetReply = lang === 'bal'
      ? 'Om Swastyastu! Seneng pisan tiang nyapa druene ring GEDE BALI Trans. 😊 Napi sane jagi karauhin utawi kasewa ring Bali—paket tour, mobil, motor, utawi antar jemput? Tiang sampun nyatet lan siap ngewantu.'
      : (lang === 'en'
        ? 'Hello! Great to welcome you to GEDE BALI Trans. 😊 What kind of trip or ride in Bali are you planning—a tour package, car rental, scooter/motorbike rental, or shuttle? I am here and noting your questions to help smoothly.'
        : 'Halo! Senang sekali menyapa Anda di GEDE BALI Trans. 😊 Ceritakan saja rencana perjalanan atau kebutuhan unit Anda di Bali—tour, sewa mobil, sewa motor, atau antar jemput—saya siap bantu carikan opsi terbaik.');
    recordLearnedQa(promptText, greetReply, lang, 'greeting');
    appendAiMessage(greetReply, 'bot', [], '', lang);
    return;
  }

  // 3. Permintaan negosiasi / harga khusus
  if (/\b(nego|tawar|diskon|promo|murah|kurang|negoisasi|negotiate|discount)\b/i.test(q)) {
    const negoReply = lang === 'bal'
      ? 'Nggih, tiang nyatet indik nego harga druene. Antuk sewa langkung suwe utawi pemesanan khusus, tim admin GEDE BALI Trans luwes ngewantu ngaptiang penawaran sane becik. Ngiring chat langsung Admin WA ring sor niki.'
      : (lang === 'en'
        ? 'Yes, I have noted your request regarding pricing/negotiation. For longer durations or custom bookings, our WhatsApp admin can gladly check flexible options and current offers with you directly.'
        : 'Bisa banget, pertanyaan nego/penawaran harga Anda sudah saya catat! Untuk durasi tertentu atau kebutuhan khusus, tim Admin WhatsApp kami siap membantu diskusikan opsi harga terbaik secara luwes.');
    recordLearnedQa(promptText, negoReply, lang, 'nego');
    appendAiMessage(negoReply, 'bot', [], promptText, lang);
    return;
  }

  // 4. Permintaan drop-off / pengantaran ke lokasi ("please drop", antar ke hotel/bandara)
  if (/\b(drop|antar|kirim|deliver|delivery|bandara|airport|hotel|villa)\b/i.test(q)) {
    const dropReply = lang === 'bal'
      ? `Nggih, tiang nyatet permohonan drop/antar unit druene. Layanan antar ke lokasi prasida kamargiang (biaya antar mulai ${formatRupiah(deliveryFee)} manut ketentuan). Ngiring konfirmasi alamat lan jam ring Admin WA ring sor niki.`
      : (lang === 'en'
        ? `Sure! I have noted your drop-off/delivery request. We offer unit delivery and drop-off around Bali (delivery fee starts from ${formatRupiah(deliveryFee)} depending on arrangement). Please share your drop point and timing with our WhatsApp admin below.`
        : `Siap, permintaan drop/antar unit ke lokasi sudah saya catat! Opsi pengantaran ke lokasi tersedia (biaya antar mulai ${formatRupiah(deliveryFee)}). Silakan lanjutkan ke Admin WhatsApp di bawah ini untuk konfirmasi titik antar dan jadwalnya.`);
    recordLearnedQa(promptText, dropReply, lang, 'drop');
    appendAiMessage(dropReply, 'bot', [], promptText, lang);
    return;
  }

  // 5. Permintaan ambil sendiri ("bisa saya ambil", self pickup / ambil di pool)
  if (/\b(ambil|mengambil|jemput sendiri|ke lokasi|pool|garasi|pick up|pickup|self)\b/i.test(q)) {
    const takeReply = lang === 'bal'
      ? 'Nggih, tiang nyatet pitaken indik ngambil unit. Druene prasida ngambil unit langsung utawi nunas kaanterang. Ngiring chat Admin WA ring sor niki mangda pastika genah lan galahnyane.'
      : (lang === 'en'
        ? 'Yes, I have noted your question about picking up the unit. Self pickup or scheduled delivery can be coordinated with our team. Please message our WhatsApp admin below to confirm the pickup point and time.'
        : 'Bisa! Pertanyaan mengenai pengambilan unit langsung sudah saya catat. Anda bisa mengatur pengambilan unit maupun pengantaran sesuai jadwal—silakan konfirmasi titik & waktu ambilnya langsung ke Admin WhatsApp di bawah ini.');
    recordLearnedQa(promptText, takeReply, lang, 'pickup_self');
    appendAiMessage(takeReply, 'bot', [], promptText, lang);
    return;
  }

  // 6. Langsung terhubung ke WA / Admin
  const wantsHumanWa = /\b(wa|whatsapp|admin|cs|customer service|kontak|telepon|hubungi|manusia|staff|operator|chat langsung)\b/i.test(q);
  if (wantsHumanWa) {
    const waReply = lang === 'bal'
      ? 'Nggih, tiang sampun nyiagayang pitaken druene. Ngiring pilih Admin WhatsApp ring sor niki mangda gelis kagentosin:'
      : (lang === 'en'
        ? 'Of course! I have prepared your question so you can connect right away with our active WhatsApp admin below:'
        : 'Tentu, pertanyaan Anda sudah saya siapkan otomatis. Silakan pilih Admin WhatsApp aktif di bawah ini agar bisa langsung dibantu:');
    recordLearnedQa(promptText, waReply, lang, 'whatsapp');
    appendAiMessage(waReply, 'bot', [], promptText, lang);
    return;
  }

  // 7. Rekomendasi berdasarkan kategori & katalog
  let targetCat = null;
  if (q.includes('tour') || q.includes('ubud') || q.includes('kintamani') || q.includes('penida') || q.includes('wisata') || q.includes('liburan') || q.includes('uluwatu') || q.includes('melasti')) {
    targetCat = 'tour';
  } else if (q.includes('mobil') || q.includes('avanza') || q.includes('innova') || q.includes('brio') || q.includes('xpander') || q.includes('keluarga') || q.includes('car')) {
    targetCat = 'car';
  } else if (q.includes('motor') || q.includes('nmax') || q.includes('pcx') || q.includes('beat') || q.includes('scoopy') || q.includes('matic') || q.includes('scooter')) {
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

  if (!targetCat && keywordMatches.length === 0) {
    const fallbackReply = lang === 'bal'
      ? 'Suksma sampun mataken! Pitaken druene sampun tiang catet mangda prasida melajah. Mangda langkung jangkep tur pastika, ngiring chat langsung Admin WhatsApp ring sor niki:'
      : (lang === 'en'
        ? 'Thank you for asking! I have recorded your question to learn from it. For specific details, custom routes, or live availability, please chat with our WhatsApp admin below:'
        : 'Terima kasih sudah bertanya! Pertanyaan Anda sudah saya rekam agar terus dipelajari. Untuk detail jadwal, rute khusus, atau kepastian unit, silakan lanjutkan ke Admin WhatsApp di bawah ini:');
    recordLearnedQa(promptText, fallbackReply, lang, 'fallback');
    appendAiMessage(fallbackReply, 'bot', items.slice(0, 2), promptText, lang);
    return;
  }

  matches = matches.slice(0, 3);

  let reply = '';
  if (lang === 'bal') {
    reply = 'Nggih, puniki makudang pilihan layanan saking GEDE BALI Trans sane anut sareng pitaken druene. Druene taler prasida mataken utawi nego langsung sareng Admin WA ring sor:';
  } else if (lang === 'en') {
    reply = 'Here are GEDE BALI Trans options matching your request. You can check details here or message our WhatsApp admin below for direct assistance:';
  } else {
    reply = 'Berikut pilihan layanan GEDE BALI Trans yang sesuai dengan kebutuhan Anda. Anda bisa cek simulasi tarifnya atau langsung diskusi dengan Admin WhatsApp di bawah ini:';
  }

  recordLearnedQa(promptText, reply, lang, targetCat || 'catalog');
  appendAiMessage(reply, 'bot', matches, promptText, lang);
}

function initVisitorPage() {
  try { incrementVisitorStats(); } catch (e) { console.error(e); }
  try { applyVisitorBranding(); } catch (e) { console.error(e); }
  try { renderDropdownCategories(); } catch (e) { console.error(e); }
  renderServices('all');
  try { renderPortfolios(); } catch (e) { console.error(e); }
  try { renderGalleryShowcase(); } catch (e) { console.error(e); }
  try { renderReviews(); } catch (e) { console.error(e); }
  try { setupVisitorListeners(); } catch (e) { console.error(e); }
  try { setupAiConciergeWidget(); } catch (e) { console.error(e); }

  syncFromSupabaseIfConfigured().then((synced) => {
    if (synced) {
      applyVisitorBranding();
      renderDropdownCategories();
      renderServices(activeFilter);
      renderPortfolios();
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

  const siteLogo = document.getElementById('site-logo');
  const footerLogo = document.getElementById('footer-logo');
  if (siteLogo) siteLogo.src = logoSrc;
  if (footerLogo) footerLogo.src = logoSrc;

  const heroTag = document.getElementById('hero-tagline-text');
  const footerTag = document.getElementById('footer-tagline');
  if (heroTag) heroTag.textContent = tagline;
  if (footerTag) footerTag.textContent = tagline;

  const footerWaList = document.getElementById('footer-wa-list');
  if (footerWaList) {
    const activeAdmins = getActiveWhatsAppAdmins();
    footerWaList.innerHTML = activeAdmins.map(adm => `
      <p><i class="fa-brands fa-whatsapp"></i> <span>${formatDisplayPhone(adm.number)} (${adm.name})</span></p>
    `).join('');
  }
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

function renderPortfolios() {
  const grid = document.getElementById('portfolio-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const list = Array.isArray(appData.portfolios) ? appData.portfolios : [];
  if (list.length === 0) {
    grid.innerHTML = `<p style="grid-column:1/-1; text-align:center; color:#94a3b8;">Belum ada dokumentasi portofolio yang ditambahkan.</p>`;
    return;
  }

  list.forEach(pf => {
    const photos = (Array.isArray(pf.images) && pf.images.length > 0)
      ? pf.images
      : ['https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85'];

    const thumbsHtml = photos.length > 1
      ? `<div class="portfolio-thumbs">
          ${photos.map((src, idx) => `<img src="${src}" class="${idx === 0 ? 'active' : ''}" alt="Dokumentasi ${idx + 1}" />`).join('')}
        </div>`
      : '';

    const card = document.createElement('article');
    card.className = 'portfolio-card';
    card.innerHTML = `
      <div class="portfolio-media-wrap">
        <img class="pf-main-img" src="${photos[0]}" alt="${pf.title}" />
        <span class="portfolio-cat-pill">${pf.category || 'Dokumentasi Layanan'}</span>
        ${pf.date ? `<span class="portfolio-date-pill"><i class="fa-regular fa-calendar"></i> ${pf.date}</span>` : ''}
      </div>
      <div class="portfolio-body">
        <div class="portfolio-meta">
          ${pf.location ? `<span><i class="fa-solid fa-location-dot"></i> ${pf.location}</span>` : ''}
          ${pf.clientName ? `<span><i class="fa-solid fa-user-check"></i> ${pf.clientName}</span>` : ''}
        </div>
        <h3>${pf.title}</h3>
        <p>${pf.desc || ''}</p>
        ${thumbsHtml}
      </div>
    `;

    const mainImg = card.querySelector('.pf-main-img');
    card.querySelectorAll('.portfolio-thumbs img').forEach(thumb => {
      thumb.addEventListener('click', (e) => {
        e.stopPropagation();
        mainImg.src = thumb.src;
        card.querySelectorAll('.portfolio-thumbs img').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      });
    });

    card.querySelector('.portfolio-media-wrap').addEventListener('click', () => {
      openLightbox({
        src: mainImg.src,
        catName: pf.category || 'Portofolio Layanan',
        title: pf.title,
        desc: pf.desc || ''
      });
    });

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
        catName,
        desc: item.desc || ''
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
  const descEl = document.getElementById('lightbox-desc');
  if (descEl) descEl.textContent = photo.desc || '';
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

  const activeAdmins = getActiveWhatsAppAdmins();
  const adminSelectWrap = document.getElementById('booking-admin-select-wrap');
  const adminSelectEl = document.getElementById('booking-admin-select');
  if (adminSelectWrap && adminSelectEl) {
    if (activeAdmins.length > 1) {
      adminSelectWrap.style.display = 'block';
      adminSelectEl.innerHTML = activeAdmins.map(adm =>
        `<option value="${cleanWaNumber(adm.number)}">${adm.name} (${formatDisplayPhone(adm.number)})</option>`
      ).join('');
    } else {
      adminSelectWrap.style.display = 'none';
      adminSelectEl.innerHTML = activeAdmins.length === 1
        ? `<option value="${cleanWaNumber(activeAdmins[0].number)}">${adm.name}</option>`
        : '';
    }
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

  const waSelectorModal = document.getElementById('wa-selector-modal');
  const closeWaSelector = document.getElementById('close-wa-selector');
  if (closeWaSelector && waSelectorModal) {
    closeWaSelector.addEventListener('click', () => waSelectorModal.classList.remove('open'));
    waSelectorModal.addEventListener('click', (e) => {
      if (e.target === waSelectorModal) waSelectorModal.classList.remove('open');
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
      triggerWhatsAppChat(msg);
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

      const chosenAdminSelect = document.getElementById('booking-admin-select');
      const targetNumber = chosenAdminSelect && chosenAdminSelect.value
        ? chosenAdminSelect.value
        : cleanWaNumber(getActiveWhatsAppAdmins()[0].number);

      const waMessage = `Halo *GEDE BALI Trans*, saya ingin melakukan pemesanan:\n*Kategori:* ${catName}\n*Layanan:* ${selectedItem.name}\n*Nama Pemesan:* ${name}\n*No. HP/WA:* ${phone}\n\n*Detail Pesanan:*\n${detailText}\n\n*Estimasi Total:* ${formatRupiah(calc.grandTotal)}\n\nMohon konfirmasi ketersediaan jadwal/unit. Terima kasih!`;
      triggerWhatsAppChat(waMessage, targetNumber);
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

  if (quickPromptsWrap && !quickPromptsWrap.querySelector('.ai-wa-direct-chip')) {
    const waChip = document.createElement('button');
    waChip.type = 'button';
    waChip.className = 'ai-chip-btn ai-wa-direct-chip';
    waChip.innerHTML = '<i class="fa-brands fa-whatsapp"></i> Chat Admin WA';
    waChip.addEventListener('click', (e) => {
      e.preventDefault();
      triggerWhatsAppChat(buildWhatsAppQuestionMessage(''));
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

/* =========================================================
   ADMIN DASHBOARD LOGIC (LAYANAN, PORTOFOLIO, MULTI-WA)
   ========================================================= */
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
    alert('File data.js berhasil diunduh! Upload/replace file data.js ke GitHub agar semua perubahan layanan, portofolio & admin WhatsApp muncul di semua perangkat.');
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
    appData.settings.whatsapp = cleanWaNumber(document.getElementById('adm-wa-number').value.trim());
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
      alert('Pengaturan umum tersimpan!');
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

    const finalImages = editorPhotos.length > 0 ? [...editorPhotos] : ['https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=85'];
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

  document.getElementById('btn-add-new-portfolio').addEventListener('click', () => openPortfolioEditor(null));
  document.getElementById('btn-cancel-portfolio').addEventListener('click', () => {
    document.getElementById('portfolio-editor-card').style.display = 'none';
  });

  document.getElementById('edit-pf-img-files').addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    files.forEach(file => {
      compressImageFile(file, 800, 0.8, (compressedDataUrl) => {
        portfolioEditorPhotos.push(compressedDataUrl);
        renderPortfolioEditorPhotos();
      });
    });
    e.target.value = '';
  });

  document.getElementById('btn-pf-add-url').addEventListener('click', () => {
    const inp = document.getElementById('edit-pf-add-url');
    const val = inp.value.trim();
    if (!val) return;
    portfolioEditorPhotos.push(val);
    inp.value = '';
    renderPortfolioEditorPhotos();
  });

  document.getElementById('btn-save-portfolio').addEventListener('click', () => {
    const id = document.getElementById('edit-pf-id').value;
    const title = document.getElementById('edit-pf-title').value.trim();
    const category = document.getElementById('edit-pf-cat').value;
    const clientName = document.getElementById('edit-pf-client').value.trim();
    const location = document.getElementById('edit-pf-location').value.trim();
    const date = document.getElementById('edit-pf-date').value;
    const desc = document.getElementById('edit-pf-desc').value.trim();

    if (!title) {
      alert('Judul kegiatan portofolio wajib diisi!');
      return;
    }

    const finalImgs = portfolioEditorPhotos.length > 0
      ? [...portfolioEditorPhotos]
      : ['https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85'];

    const pfPayload = {
      id: id || ('pf-' + Date.now()),
      title,
      category,
      clientName,
      location,
      date,
      desc,
      images: finalImgs
    };

    if (!Array.isArray(appData.portfolios)) appData.portfolios = [];
    if (id) {
      const idx = appData.portfolios.findIndex(x => x.id === id);
      if (idx !== -1) appData.portfolios[idx] = pfPayload;
    } else {
      appData.portfolios.unshift(pfPayload);
    }

    if (saveAppData()) {
      renderAdminPortfolioList();
      document.getElementById('portfolio-editor-card').style.display = 'none';
      alert('Portofolio & dokumentasi layanan berhasil disimpan!');
    }
  });

  document.getElementById('btn-show-add-wa').addEventListener('click', () => openWaAdminEditor(null));
  document.getElementById('btn-cancel-wa-admin').addEventListener('click', () => {
    document.getElementById('wa-editor-card').style.display = 'none';
  });

  document.getElementById('btn-save-wa-admin').addEventListener('click', () => {
    const id = document.getElementById('edit-wa-id').value;
    const name = document.getElementById('edit-wa-name').value.trim();
    const rawNum = document.getElementById('edit-wa-number').value.trim();
    const role = document.getElementById('edit-wa-role').value.trim();

    if (!name || !rawNum) {
      alert('Nama admin dan nomor WhatsApp wajib diisi!');
      return;
    }

    const cleaned = cleanWaNumber(rawNum);
    if (!Array.isArray(appData.settings.whatsappAdmins)) {
      appData.settings.whatsappAdmins = [];
    }

    if (id) {
      const idx = appData.settings.whatsappAdmins.findIndex(x => x.id === id);
      if (idx !== -1) {
        appData.settings.whatsappAdmins[idx] = {
          ...appData.settings.whatsappAdmins[idx],
          name,
          number: cleaned,
          role
        };
      }
    } else {
      appData.settings.whatsappAdmins.push({
        id: 'wa-admin-' + Date.now(),
        name,
        number: cleaned,
        role: role || 'Admin Layanan',
        active: true
      });
    }

    const firstActive = getActiveWhatsAppAdmins()[0];
    if (firstActive) appData.settings.whatsapp = firstActive.number;

    if (saveAppData()) {
      pushSettingsToSupabase();
      renderAdminWhatsAppList();
      document.getElementById('wa-editor-card').style.display = 'none';
      alert('Nomor WhatsApp Admin berhasil disimpan!');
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

function renderPortfolioEditorPhotos() {
  const grid = document.getElementById('pf-editor-photo-gallery');
  if (!grid) return;
  grid.innerHTML = '';
  portfolioEditorPhotos.forEach((src, idx) => {
    const card = document.createElement('div');
    card.className = 'editor-photo-card';
    card.innerHTML = `
      <img src="${src}" alt="Dokumentasi ${idx + 1}" />
      <span class="editor-photo-badge">${idx === 0 ? 'Cover' : 'Foto #' + (idx + 1)}</span>
      <button type="button" class="btn-remove-photo" title="Hapus foto ini"><i class="fa-solid fa-xmark"></i></button>
    `;
    card.querySelector('.btn-remove-photo').addEventListener('click', () => {
      portfolioEditorPhotos.splice(idx, 1);
      renderPortfolioEditorPhotos();
    });
    grid.appendChild(card);
  });
}

function openPortfolioEditor(pf) {
  const card = document.getElementById('portfolio-editor-card');
  card.style.display = 'block';
  document.getElementById('edit-pf-img-files').value = '';
  document.getElementById('edit-pf-add-url').value = '';

  if (pf) {
    document.getElementById('pf-editor-title').textContent = 'Edit Portofolio: ' + pf.title;
    document.getElementById('edit-pf-id').value = pf.id;
    document.getElementById('edit-pf-title').value = pf.title || '';
    document.getElementById('edit-pf-cat').value = pf.category || 'Paket Tour Travel';
    document.getElementById('edit-pf-client').value = pf.clientName || '';
    document.getElementById('edit-pf-location').value = pf.location || '';
    document.getElementById('edit-pf-date').value = pf.date || '';
    document.getElementById('edit-pf-desc').value = pf.desc || '';
    portfolioEditorPhotos = Array.isArray(pf.images) ? [...pf.images] : [];
  } else {
    document.getElementById('pf-editor-title').textContent = 'Tambah Dokumentasi Portofolio Baru';
    document.getElementById('edit-pf-id').value = '';
    document.getElementById('edit-pf-title').value = '';
    document.getElementById('edit-pf-cat').value = 'Paket Tour Travel';
    document.getElementById('edit-pf-client').value = '';
    document.getElementById('edit-pf-location').value = '';
    document.getElementById('edit-pf-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('edit-pf-desc').value = '';
    portfolioEditorPhotos = [];
  }

  renderPortfolioEditorPhotos();
  card.scrollIntoView({ behavior: 'smooth' });
}

function renderAdminPortfolioList() {
  const container = document.getElementById('admin-portfolio-list');
  if (!container) return;
  container.innerHTML = '';

  const list = Array.isArray(appData.portfolios) ? appData.portfolios : [];
  if (list.length === 0) {
    container.innerHTML = `<p style="color:#94a3b8; font-size:0.9rem;">Belum ada portofolio. Klik "+ Tambah Portofolio Baru" untuk mengunggah riwayat layanan.</p>`;
    return;
  }

  list.forEach(pf => {
    const thumb = (pf.images && pf.images.length > 0) ? pf.images[0] : 'logo.png';
    const row = document.createElement('div');
    row.className = 'admin-item-row';
    row.innerHTML = `
      <div class="admin-item-info">
        <img src="${thumb}" alt="${pf.title}" />
        <div>
          <strong>${pf.title}</strong>
          <div style="font-size:0.78rem; color:#94a3b8;">${pf.category} • ${pf.location || 'Bali'} ${pf.date ? '(' + pf.date + ')' : ''} • <span style="color:#4ade80;">${(pf.images || []).length} Foto</span></div>
        </div>
      </div>
      <div class="admin-item-actions">
        <button class="btn btn-admin btn-sm btn-edit-pf"><i class="fa-solid fa-pen"></i> Edit</button>
        <button class="btn btn-primary btn-sm btn-del-pf"><i class="fa-solid fa-trash"></i></button>
      </div>
    `;
    row.querySelector('.btn-edit-pf').addEventListener('click', () => openPortfolioEditor(pf));
    row.querySelector('.btn-del-pf').addEventListener('click', () => {
      if (confirm(`Hapus dokumentasi portofolio "${pf.title}"?`)) {
        appData.portfolios = appData.portfolios.filter(x => x.id !== pf.id);
        saveAppData();
        renderAdminPortfolioList();
      }
    });
    container.appendChild(row);
  });
}

function openWaAdminEditor(adm) {
  const card = document.getElementById('wa-editor-card');
  card.style.display = 'block';
  if (adm) {
    document.getElementById('wa-editor-title').textContent = 'Edit Nomor WhatsApp Admin';
    document.getElementById('edit-wa-id').value = adm.id;
    document.getElementById('edit-wa-name').value = adm.name || '';
    document.getElementById('edit-wa-number').value = adm.number || '';
    document.getElementById('edit-wa-role').value = adm.role || '';
  } else {
    document.getElementById('wa-editor-title').textContent = 'Tambah Nomor WhatsApp Admin Baru';
    document.getElementById('edit-wa-id').value = '';
    document.getElementById('edit-wa-name').value = '';
    document.getElementById('edit-wa-number').value = '';
    document.getElementById('edit-wa-role').value = '';
  }
  card.scrollIntoView({ behavior: 'smooth' });
}

function renderAdminWhatsAppList() {
  const container = document.getElementById('admin-wa-list');
  if (!container) return;
  container.innerHTML = '';

  const admins = Array.isArray(appData.settings.whatsappAdmins) ? appData.settings.whatsappAdmins : [];
  admins.forEach(adm => {
    const row = document.createElement('div');
    row.className = 'toggle-row';
    row.innerHTML = `
      <div>
        <strong><i class="fa-brands fa-whatsapp" style="color:#22c55e; margin-right:8px;"></i> ${adm.name} — ${formatDisplayPhone(adm.number)}</strong>
        <p style="font-size:0.8rem; color:#94a3b8;">${adm.role || 'Admin Layanan'} &bull; Status: <strong style="color:${adm.active ? '#4ade80' : '#f87171'};">${adm.active ? 'AKTIF (Tampil ke Pengunjung & AI)' : 'NONAKTIF (Disembunyikan)'}</strong></p>
      </div>
      <div style="display:flex; align-items:center; gap:10px;">
        <button type="button" class="btn btn-admin btn-sm btn-edit-wa"><i class="fa-solid fa-pen"></i></button>
        <button type="button" class="btn btn-primary btn-sm btn-del-wa"><i class="fa-solid fa-trash"></i></button>
        <label class="switch" title="Aktif / Nonaktifkan Nomor WhatsApp">
          <input type="checkbox" ${adm.active ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>
    `;

    row.querySelector('input[type="checkbox"]').addEventListener('change', (e) => {
      adm.active = e.target.checked;
      const firstActive = getActiveWhatsAppAdmins()[0];
      if (firstActive) appData.settings.whatsapp = firstActive.number;
      saveAppData();
      pushSettingsToSupabase();
      renderAdminWhatsAppList();
    });

    row.querySelector('.btn-edit-wa').addEventListener('click', () => openWaAdminEditor(adm));
    row.querySelector('.btn-del-wa').addEventListener('click', () => {
      if (admins.length <= 1) {
        alert('Minimal harus tersisa 1 nomor WhatsApp admin.');
        return;
      }
      if (confirm(`Hapus nomor WhatsApp "${adm.name}"?`)) {
        appData.settings.whatsappAdmins = admins.filter(x => x.id !== adm.id);
        saveAppData();
        renderAdminWhatsAppList();
      }
    });

    container.appendChild(row);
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
  renderAdminPortfolioList();
  renderAdminWhatsAppList();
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
