const STORAGE_KEY = 'gede_bali_trans_data_v9';
const SESSION_ADMIN_KEY = 'gede_bali_admin_auth_v9';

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

const SUPABASE_CFG = window.GEDE_BALI_SUPABASE_CONFIG || window.GEDE_BALI_SUPA_CONFIG || {};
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

function buildWhatsAppQuestionMessage(userQuestion = '') {
  const tagline = (appData.settings && appData.settings.tagline) || 'Melangkah Demi Masa Depan';
  const questionPart = userQuestion
    ? `\n\n*Pertanyaan saya:* "${userQuestion}"`
    : '\n\nSaya ingin berkonsultasi lebih lanjut mengenai layanan Tour / Rental / Antar Jemput di Bali.';
  return `Halo Admin *GEDE BALI Trans* ("${tagline}"), saya menyapa dari *Asisten AI Bali* di website dan ingin menanyakan detail perjalanan saya:${questionPart}`;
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
          <button type="button" class="btn btn-primary btn-sm ai-pick-item">Lihat Detail &amp; Hitung Tarif</button>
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
      btn.innerHTML = `
        <span><i class="fa-brands fa-whatsapp"></i> Chat ${adm.name}</span>
        <small>${adm.role || 'Aktif'}</small>
      `;
      btn.addEventListener('click', () => {
        const msg = buildWhatsAppQuestionMessage(waEscalationQuestion);
        triggerWhatsAppChat(msg, adm.number);
      });
      waWrap.appendChild(btn);
    });

    div.appendChild(waWrap);
  }

  msgBox.appendChild(div);
  msgBox.scrollTop = msgBox.scrollHeight;
}

const AI_EDGE_FUNCTION_NAME = 'Bali-Ai-Chat';
const gbtAiConversationHistory = [];

function getGbtVisitorSessionId() {
  let vid = localStorage.getItem('gbt_ai_visitor_id');
  if (!vid) {
    vid = 'visitor_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    localStorage.setItem('gbt_ai_visitor_id', vid);
  }
  return vid;
}

function getResolvedSupabaseUrlAndKey() {
  const cfg = window.GEDE_BALI_SUPABASE_CONFIG || window.GEDE_BALI_SUPA_CONFIG || {};
  const url = (cfg.url || 'https://pwzlakcwhpqfqpvuotp.supabase.co').replace(/\/$/, '');
  const key = cfg.anonKey || '';
  return { url, key };
}

function findMatchingCatalogItems(promptText) {
  const q = (promptText || '').toLowerCase();
  const items = Array.isArray(appData.items) ? appData.items : [];
  if (items.length === 0) return [];

  let targetCat = null;
  if (/\b(tour|ubud|kintamani|penida|wisata|liburan|uluwatu|melasti|trip)\b/i.test(q)) {
    targetCat = 'tour';
  } else if (/\b(mobil|avanza|innova|brio|xpander|keluarga|car)\b/i.test(q)) {
    targetCat = 'car';
  } else if (/\b(motor|nmax|pcx|beat|scoopy|matic|bike|motorbike)\b/i.test(q)) {
    targetCat = 'motor';
  } else if (/\b(sekolah|kantor|jemput|shuttle|rutin|bandara|airport)\b/i.test(q)) {
    targetCat = 'shuttle';
  }

  const keywordMatches = items.filter(it =>
    (it.name || '').toLowerCase().includes(q) ||
    (it.desc || '').toLowerCase().includes(q)
  );

  const matches = targetCat
    ? items.filter(it => it.category === targetCat)
    : keywordMatches;

  return matches.slice(0, 3);
}

function createAiTypingIndicator() {
  const msgBox = document.getElementById('ai-chat-messages');
  if (!msgBox) return null;
  const typingEl = document.createElement('div');
  typingEl.className = 'ai-msg ai-msg-bot ai-typing-indicator';
  typingEl.innerHTML = '<p>Asisten AI sedang mengetik...</p>';
  msgBox.appendChild(typingEl);
  msgBox.scrollTop = msgBox.scrollHeight;
  return typingEl;
}

async function handleAiConciergePrompt(rawPrompt) {
  const promptText = (rawPrompt || 
