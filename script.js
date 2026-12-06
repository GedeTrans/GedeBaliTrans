window.addEventListener('error', (event) => {
  console.warn('Global error ditangkap:', event.message, event.filename, event.lineno);
});

const STORAGE_KEY = 'gede_bali_trans_data_v10';
const SESSION_ADMIN_KEY = 'gede_bali_admin_auth_v10';
const AI_EDGE_FUNCTION_NAME = 'Bali-Ai-Chat';
const gbtAiConversationHistory = [];

const FALLBACK_SITE_DATA = {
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
    motoDeliveryFee: 35000,
    visitorsTotal: 12480,
    visitorsToday: 148
  },
  categories: {
    tour: { id: 'tour', name: 'Paket Tour Travel', icon: 'fa-map-location-dot', active: true },
    car: { id: 'car', name: 'Rental Mobil', icon: 'fa-car', active: true },
    motor: { id: 'motor', name: 'Rental Motor', icon: 'fa-motorcycle', active: true },
    shuttle: { id: 'shuttle', name: 'Antar Jemput Kantor / Anak Sekolah', icon: 'fa-school', active: true }
  },
  items: [
    {
      id: 'tour-ubud-kintamani',
      category: 'tour',
      name: 'Tour Ubud & Kintamani Full Day',
      desc: 'Paket wisata 1 hari menjelajahi Ubud dan Kintamani termasuk armada ber-AC dan driver lokal.',
      durationLabel: '1 Hari (10 Jam)',
      price: 650000,
      images: ['https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85']
    },
    {
      id: 'car-avanza',
      category: 'car',
      name: 'Toyota Avanza / Xenia MPV',
      desc: 'Sewa mobil keluarga nyaman ber-AC untuk harian, mingguan, maupun bulanan di Bali.',
      durationLabel: '1 Hari',
      price: 350000,
      priceHour: 60000,
      priceDay: 350000,
      priceWeek: 2100000,
      priceMonth: 6200000,
      images: ['https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=85']
    },
    {
      id: 'motor-nmax',
      category: 'motor',
      name: 'Yamaha NMAX 155 Connected',
      desc: 'Sewa motor matic nyaman dengan helm dan jas hujan untuk harian maupun bulanan.',
      durationLabel: '1 Hari',
      price: 120000,
      priceHour: 25000,
      priceDay: 120000,
      priceWeek: 700000,
      priceMonth: 1850000,
      images: ['https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=85']
    },
    {
      id: 'shuttle-sekolah-kantor',
      category: 'shuttle',
      name: 'Antar Jemput Rutin Anak Sekolah & Kantor',
      desc: 'Layanan antar jemput rutin dengan pengaturan titik jemput dan titik antar.',
      durationLabel: '1 Bulan Rutin',
      price: 150000,
      priceHour: 50000,
      priceDay: 150000,
      priceWeek: 850000,
      priceMonth: 2200000,
      images: ['https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=85']
    }
  ],
  portfolios: [],
  reviews: []
};

const baseSiteData = (typeof window.GEDE_BALI_SITE_DATA === 'object' && window.GEDE_BALI_SITE_DATA !== null)
  ? window.GEDE_BALI_SITE_DATA
  : FALLBACK_SITE_DATA;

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
  const source = (data && typeof data === 'object') ? data : {};
  const merged = {
    settings: Object.assign({}, FALLBACK_SITE_DATA.settings, source.settings || {}),
    categories: Object.assign({}, FALLBACK_SITE_DATA.categories, source.categories || {}),
    items: (Array.isArray(source.items) && source.items.length > 0) ? source.items : FALLBACK_SITE_DATA.items,
    portfolios: Array.isArray(source.portfolios) ? source.portfolios : [],
    reviews: Array.isArray(source.reviews) ? source.reviews : []
  };

  if (!merged.settings.logo || String(merged.settings.logo).startsWith('data:image')) {
    merged.settings.logo = 'logo.png';
  }
  if (!Array.isArray(merged.settings.whatsappAdmins) || merged.settings.whatsappAdmins.length === 0) {
    const fallbackNum = merged.settings.whatsapp || '6287830373084';
    merged.settings.whatsappAdmins = [
      {
        id: 'wa-admin-1',
        name: 'Admin Utama GEDE BALI Trans',
        number: fallbackNum,
        role: 'Reservasi & Konsultasi 24 Jam',
        active: true
      }
    ];
  }

  merged.items.forEach(item => {
    if (!item || typeof item !== 'object') return;
    if (!Array.isArray(item.images) || item.images.length === 0) {
      item.images = item.image
        ? [item.image]
        : ['https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=85'];
    }
  });

  merged.portfolios.forEach(pf => {
    if (!pf || typeof pf !== 'object') return;
    if (!Array.isArray(pf.images) || pf.images.length === 0) {
      pf.images = ['https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85'];
    }
  });

  return merged;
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
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    }
  } catch (e) {}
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

const SUPABASE_CFG = window.GEDE_BALI_SUPABASE_CONFIG || window.GEDE_BALI_SUPA_CONFIG || {};
let isSupabaseConnected = false;
let searchKeyword = '';
let sortMode = 'default';

function hasSupabaseCredentials() {
  return Boolean(
    SUPABASE_CFG.url &&
    SUPABASE_CFG.anonKey &&
    !String(SUPABASE_CFG.url).includes('YOUR_') &&
    !String(SUPABASE_CFG.anonKey).includes('YOUR_')
  );
}

async function supabaseRequest(table, method = 'GET', queryOrBody = null, filterQuery = '') {
  if (!hasSupabaseCredentials()) return null;
  const baseUrl = String(SUPABASE_CFG.url).replace(/\/$/, '');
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

function getGbtVisitorSessionId() {
  try {
    let vid = localStorage.getItem('gbt_ai_visitor_id');
    if (!vid) {
      vid = 'visitor_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
      localStorage.setItem('gbt_ai_visitor_id', vid);
    }
    return vid;
  } catch (e) {
    return 'visitor_session';
  }
}

function getResolvedSupabaseUrlAndKey() {
  const cfg = window.GEDE_BALI_SUPABASE_CONFIG || window.GEDE_BALI_SUPA_CONFIG || {};
  const url = String(cfg.url || 'https://pwzlakcwhpqfqpvuotp.supabase.co').replace(/\/$/, '');
  const key = String(cfg.anonKey || '');
  return { url, key };
}

function findMatchingCatalogItems(promptText) {
  const q = String(promptText || '').toLowerCase();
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
    it && (
      String(it.name || '').toLowerCase().includes(q) ||
      String(it.desc || '').toLowerCase().includes(q)
    )
  );

  const matches = targetCat
    ? items.filter(it => it && it.category === targetCat)
    : keywordMatches;

  return matches.slice(0, 3);
}

function buildSmartLocalAiFallback(promptText, recommendations) {
  const q = String(promptText || '').toLowerCase();
  const sampleInfo = (recommendations && recommendations.length > 0)
    ? recommendations.map(it => {
        const harga = it.category === 'tour'
          ? `${formatRupiah(it.price || 0)}/paket`
          : `mulai ${formatRupiah(it.priceMonth || it.priceDay || 0)}/bln`;
        return `• ${it.name} (${harga})`;
      }).join('\n')
    : '';

  if (/\b(dados|ring|siki|bli|tiang|napi|kija)\b/i.test(q)) {
    return 'Suksma sampun mataken ring GEDE BALI Trans! Layanan antar jemput, sewa mobil/motor, miwah paket tour ring Bali prasida kaatur. Yening kayun pastika jadwal utawi harga langsung, titiang sampun nyiapang tombol chat Admin WhatsApp ring sor niki:\n' + sampleInfo;
  }

  if (/\b(hello|hi|can i|price|car|motor|bike|tour|shuttle|airport|bali)\b/i.test(q) && !/\b(sewa|mobil|motor|tour|antar|jemput|harga)\b/i.test(q)) {
    return 'Hello! Welcome to GEDE BALI Trans. We provide Bali tour packages, car & motorbike rentals (hourly to monthly), and airport/office/school shuttle services. You can check our recommendations below or chat directly with our WhatsApp admin:\n' + sampleInfo;
  }

  if (sampleInfo) {
    return 'Berikut informasi layanan GEDE BALI Trans yang paling sesuai dengan kebutuhan Anda:\n' + sampleInfo + '\n\nUntuk cek ketersediaan tanggal, nego, atau detail rute, silakan klik detail layanan atau hubungi Admin WhatsApp kami di bawah ini:';
  }

  return 'Terima kasih atas pertanyaan Anda! Layanan GEDE BALI Trans mencakup Paket Tour Wisata, Rental Mobil, Rental Motor, serta Antar Jemput Kantor/Sekolah/Bandara di Bali. Silakan hubungi Admin WhatsApp kami di bawah ini agar pertanyaan Anda dibantu langsung:';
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
  const promptText = String(rawPrompt || '').trim();
  if (!promptText) return;

  setAiDrawerState(true);
  appendAiMessage(promptText, 'user');
  gbtAiConversationHistory.push({ role: 'pengunjung', text: promptText });

  const { url, key } = getResolvedSupabaseUrlAndKey();
  const typingEl = createAiTypingIndicator();
  const recommendations = findMatchingCatalogItems(promptText);

  try {
    if (!url || !key) {
      throw new Error('Konfigurasi Supabase belum lengkap');
    }

    const endpoint = `${url}/functions/v1/${AI_EDGE_FUNCTION_NAME}`;
    const headers = {
      'Content-Type': 'application/json',
      'apikey': key,
      'Authorization': `Bearer ${key}`
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        message: promptText,
        visitorId: getGbtVisitorSessionId(),
        history: gbtAiConversationHistory.slice(-6)
      })
    });

    clearTimeout(timeoutId);

    const rawBody = await response.text();
    let data = {};
    try {
      data = rawBody ? JSON.parse(rawBody) : {};
    } catch (parseErr) {
      throw new Error('Format respons AI bukan JSON');
    }

    if (typingEl && typingEl.parentNode) {
      typingEl.parentNode.removeChild(typingEl);
    }

    const aiReplyText = data.reply || data.response || data.message || data.answer || '';
    if (!response.ok || !aiReplyText) {
      throw new Error(data.error || `HTTP ${response.status}`);
    }

    gbtAiConversationHistory.push({ role: 'asisten_ai', text: aiReplyText });
    appendAiMessage(aiReplyText, 'bot', recommendations, promptText);
  } catch (err) {
    console.warn('Fallback Asisten AI aktif:', err);
    if (typingEl && typingEl.parentNode) {
      typingEl.parentNode.removeChild(typingEl);
    }

    const fallbackReply = buildSmartLocalAiFallback(promptText, recommendations);
    gbtAiConversationHistory.push({ role: 'asisten_ai', text: fallbackReply });
    appendAiMessage(fallbackReply, 'bot', recommendations, promptText);
  }
}

function bootstrapApp() {
  const isAdminPage = document.body && document.body.classList.contains('admin-page-body');
  if (isAdminPage) {
    initAdminStandalonePage();
  } else {
    initVisitorPage();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapApp);
} else {
  bootstrapApp();
}

function initVisitorPage() {
  try { incrementVisitorStats(); } catch (e) { console.error(e); }
  try { applyVisitorBranding(); } catch (e) { console.error(e); }
  try { renderDropdownCategories(); } catch (e) { console.error(e); }
  try { renderServices('all'); } catch (e) { console.error(e); }
  try { renderPortfolios(); } catch (e) { console.error(e); }
  try { renderGalleryShowcase(); } catch (e) { console.error(e); }
  try { renderReviews(); } catch (e) { console.error(e); }
  try { setupVisitorListeners(); } catch (e) { console.error(e); }
  try { setupAiConciergeWidget(); } catch (e) { console.error(e); }

  syncFromSupabaseIfConfigured().then((synced) => {
    if (synced) {
      try { applyVisitorBranding(); } catch (e) {}
      try { renderDropdownCategories(); } catch (e) {}
      try { renderServices(activeFilter); } catch (e) {}
      try { renderPortfolios(); } catch (e) {}
      try { renderGalleryShowcase(); } catch (e) {}
      try { renderReviews(); } catch (e) {}
    }
  }).catch(() => {});
}

function incrementVisitorStats() {
  const visitKey = 'gede_bali_counted_session';
  let total = Number(appData.settings.visitorsTotal || 12480);
  let today = Number(appData.settings.visitorsToday || 148);
  try {
    if (!sessionStorage.getItem(visitKey)) {
      total += 1;
      today += 1;
      sessionStorage.setItem(visitKey, '1');
    }
  } catch (e) {}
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
  const allLink = allLi.querySelector('a');
  if (allLink) {
    allLink.addEventListener('click', (e) => {
      e.preventDefault();
      filterByCategory('all');
      const dd = document.getElementById('service-dropdown');
      if (dd) dd.classList.remove('open');
    });
  }
  navList.appendChild(allLi);

  Object.values(appData.categories || {}).forEach(cat => {
    if (!cat || cat.active === false) return;

    const li = document.createElement('li');
    li.innerHTML = `<a href="#produk-layanan" data-cat="${cat.id}"><i class="fa-solid ${cat.icon || 'fa-layer-group'}"></i> ${cat.name}</a>`;
    const link = li.querySelector('a');
    if (link) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        filterByCategory(cat.id);
        const dd = document.getElementById('service-dropdown');
        if (dd) dd.classList.remove('open');
      });
    }
    navList.appendChild(li);
  });
}

function filterByCategory(catId) {
  activeFilter = catId;
  syncCatalogFilterUI();
  const heading = document.getElementById('active-category-heading');
  const catObj = appData.categories && appData.categories[catId];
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
      if (!item) return false;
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
      deliveryBadge = `<span class="card-delivery-tag"><i class="fa-solid fa-truck-fast"></i> Antar +${formatRupiah(appData.settings.motoDeliveryFee || 35000)}</span>`;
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
        if (mainImgEl) mainImgEl.src = thumb.src;
        card.querySelectorAll('.card-mini-thumbs img').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      });
    });

    const imgWrap = card.querySelector('.card-img-wrap');
    if (imgWrap) imgWrap.addEventListener('click', () => openBookingModal(item));
    const bookBtn = card.querySelector('.btn-book-item');
    if (bookBtn) bookBtn.addEventListener('click', () => openBookingModal(item));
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
    if (!pf) return;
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
        if (mainImg) mainImg.src = thumb.src;
        card.querySelectorAll('.portfolio-thumbs img').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      });
    });

    const mediaWrap = card.querySelector('.portfolio-media-wrap');
    if (mediaWrap) {
      mediaWrap.addEventListener('click', () => {
        openLightbox({
          src: mainImg ? mainImg.src : photos[0],
          catName: pf.category || 'Portofolio Layanan',
          title: pf.title,
          desc: pf.desc || ''
        });
      });
    }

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
    if (!item) return;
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
  const lbImg = document.getElementById('lightbox-img');
  const lbCat = document.getElementById('lightbox-cat');
  const lbTitle = document.getElementById('lightbox-title');
  const descEl = document.getElementById('lightbox-desc');
  const lbModal = document.getElementById('gallery-lightbox');
  if (lbImg) lbImg.src = photo.src;
  if (lbCat) lbCat.textContent = photo.catName;
  if (lbTitle) lbTitle.textContent = photo.title;
  if (descEl) descEl.textContent = photo.desc || '';
  if (lbModal) lbModal.classList.add('open');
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
  const modalImg = document.getElementById('modal-item-img');
  const counterEl = document.getElementById('modal-img-counter');
  if (modalImg) modalImg.src = modalPhotos[modalPhotoIndex];
  if (counterEl) counterEl.textContent = `${modalPhotoIndex + 1} / ${modalPhotos.length}`;

  const prevBtn = document.getElementById('modal-prev-img');
  const nextBtn = document.getElementById('modal-next-img');
  if (prevBtn) prevBtn.style.display = modalPhotos.length > 1 ? 'flex' : 'none';
  if (nextBtn) nextBtn.style.display = modalPhotos.length > 1 ? 'flex' : 'none';

  const thumbsWrap = document.getElementById('modal-thumbs-list');
  if (thumbsWrap) {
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
}

function openBookingModal(item) {
  if (!item) return;
  selectedItem = item;
  modalPhotos = (Array.isArray(item.images) && item.images.length > 0) ? item.images : ['logo.png'];
  modalPhotoIndex = 0;

  const catObj = (appData.categories && appData.categories[item.category]) || { name: item.category };
  const catLabelEl = document.getElementById('modal-category-label');
  const titleEl = document.getElementById('modal-item-title');
  const descEl = document.getElementById('modal-item-desc');
  if (catLabelEl) catLabelEl.textContent = catObj.name;
  if (titleEl) titleEl.textContent = item.name;
  if (descEl) descEl.textContent = item.desc;
  updateModalGallery();

  const isTour = item.category === 'tour';
  const isRental = item.category === 'car' || item.category === 'motor';
  const isShuttle = item.category === 'shuttle';

  const durSec = document.getElementById('duration-section');
  const tourSec = document.getElementById('tour-section');
  const delivSec = document.getElementById('delivery-section');
  const mapSec = document.getElementById('shuttle-map-section');
  if (durSec) durSec.style.display = isTour ? 'none' : 'block';
  if (tourSec) tourSec.style.display = isTour ? 'block' : 'none';
  if (delivSec) delivSec.style.display = isRental ? 'block' : 'none';
  if (mapSec) mapSec.style.display = isShuttle ? 'block' : 'none';

  const bookDeliv = document.getElementById('book-delivery');
  const delivWrap = document.getElementById('delivery-address-wrap');
  if (bookDeliv) bookDeliv.checked = false;
  if (delivWrap) delivWrap.style.display = 'none';

  if (isRental) {
    const fee = item.category === 'car' ? appData.settings.carDeliveryFee : appData.settings.motoDeliveryFee;
    const feeLbl = document.getElementById('delivery-fee-label');
    if (feeLbl) feeLbl.textContent = formatRupiah(fee);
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

  const startEl = document.getElementById('book-start');
  const endEl = document.getElementById('book-end');
  const tourDateEl = document.getElementById('tour-date');
  if (startEl) startEl.value = toLocalInputString(start);
  if (endEl) endEl.value = toLocalInputString(end);
  if (tourDateEl) tourDateEl.value = start.toISOString().split('T')[0];

  const bModal = document.getElementById('booking-modal');
  if (bModal) bModal.classList.add('open');
  if (isShuttle) setTimeout(initShuttleMap, 200);
  calculateBookingPrice();
}

function toLocalInputString(date) {
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function calculateBookingPrice() {
  if (!selectedItem) return { baseTotal: 0, deliveryTotal: 0, grandTotal: 0 };
  const isTour = selectedItem.category === 'tour';
  let baseTotal = 0;
  let deliveryTotal = 0;

  if (isTour) {
    const paxEl = document.getElementById('tour-pax');
    const pax = Math.max(1, parseInt((paxEl && paxEl.value) || '1', 10));
    baseTotal = Number(selectedItem.price || 0) * pax;
    const basePriceEl = document.getElementById('summary-base-price');
    if (basePriceEl) basePriceEl.textContent = `${formatRupiah(selectedItem.price || 0)} x ${pax} Pax`;
  } else {
    const unitEl = document.getElementById('book-unit');
    const startEl = document.getElementById('book-start');
    const endEl = document.getElementById('book-end');
    const unit = (unitEl && unitEl.value) || 'day';
    const startVal = new Date(startEl && startEl.value);
    const endVal = new Date(endEl && endEl.value);

    let diffMs = endVal - startVal;
    if (isNaN(diffMs) || diffMs <= 0) diffMs = 3600 * 1000;

    const totalHours = Math.max(1, Math.ceil(diffMs / (1000 * 3600)));
    const totalDays = Math.max(1, Math.ceil(diffMs / (1000 * 3600 * 24)));
    const totalWeeks = Math.max(1, Math.ceil(totalDays / 7));
    const totalMonths = Math.max(1, Math.ceil(totalDays / 30));

    let qty = 1, unitPrice = Number(selectedItem.priceDay || 0), unitLabel = 'Hari';
    if (unit === 'hour') { qty = totalHours; unitPrice = Number(selectedItem.priceHour || 0); unitLabel = 'Jam'; }
    else if (unit === 'day') { qty = totalDays; unitPrice = Number(selectedItem.priceDay || 0); unitLabel = 'Hari'; }
    else if (unit === 'week') { qty = totalWeeks; unitPrice = Number(selectedItem.priceWeek || 0); unitLabel = 'Minggu'; }
    else if (unit === 'month') { qty = totalMonths; unitPrice = Number(selectedItem.priceMonth || 0); unitLabel = 'Bulan'; }

    baseTotal = unitPrice * qty;
    const durSumEl = document.getElementById('duration-summary');
    const basePriceEl = document.getElementById('summary-base-price');
    if (durSumEl) durSumEl.textContent = `Estimasi Durasi: ${qty} ${unitLabel} (Setara ± ${totalDays} Hari / ${totalHours} Jam)`;
    if (basePriceEl) basePriceEl.textContent = `${formatRupiah(unitPrice)} x ${qty} ${unitLabel}`;

    const isRental = selectedItem.category === 'car' || selectedItem.category === 'motor';
    const bookDeliv = document.getElementById('book-delivery');
    const wantDelivery = isRental && bookDeliv && bookDeliv.checked;
    const delivRow = document.getElementById('summary-delivery-row');
    const delivPriceEl = document.getElementById('summary-delivery-price');
    if (wantDelivery) {
      deliveryTotal = selectedItem.category === 'car' ? Number(appData.settings.carDeliveryFee || 0) : Number(appData.settings.motoDeliveryFee || 0);
      if (delivRow) delivRow.style.display = 'flex';
      if (delivPriceEl) delivPriceEl.textContent = formatRupiah(deliveryTotal);
    } else if (delivRow) {
      delivRow.style.display = 'none';
    }
  }

  const grandTotal = baseTotal + deliveryTotal;
  const totalEl = document.getElementById('summary-total-price');
  if (totalEl) totalEl.textContent = formatRupiah(grandTotal);
  return { baseTotal, deliveryTotal, grandTotal };
}

function initShuttleMap() {
  const mapContainer = document.getElementById('shuttle-map');
  if (!mapContainer) return;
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
        const pickEl = document.getElementById('pickup-location');
        if (pickEl) pickEl.value = coordText;
      } else {
        if (dropoffMarker) shuttleMap.removeLayer(dropoffMarker);
        dropoffMarker = L.marker([lat, lng]).addTo(shuttleMap).bindPopup('Titik Antar').openPopup();
        const dropEl = document.getElementById('dropoff-location');
        if (dropEl) dropEl.value = coordText;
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
  (appData.reviews || []).forEach(rev => {
    if (!rev) return;
    const ratingVal = Math.max(1, Math.min(5, Number(rev.rating || 5)));
    const stars = '★'.repeat(ratingVal) + '☆'.repeat(5 - ratingVal);
    const div = document.createElement('div');
    div.className = 'review-item';
    div.innerHTML = `<div class="review-top"><strong>${rev.name || 'Pelanggan'}</strong><span class="review-stars">${stars}</span></div><span class="review-service-tag">${rev.service || 'Layanan GEDE BALI Trans'}</span><p>${rev.comment || ''}</p>`;
    container.appendChild(div);
  });
}

function setupVisitorListeners() {
  document.addEventListener('click', (e) => {
    const navLink = e.target.closest('.nav-link-item');
    if (navLink) {
      const view = navLink.dataset.view;
      document.querySelectorAll('.nav-link-item').forEach(l => l.classList.remove('active'));
      navLink.classList.add('active');
      if (view === 'about') {
        e.preventDefault();
        showAboutSection(true);
      } else {
        hideAboutSection();
      }
      return;
    }

    const viewTrigger = e.target.closest('[data-view-trigger]');
    if (viewTrigger) {
      const view = viewTrigger.dataset.viewTrigger;
      if (view === 'about') {
        e.preventDefault();
        showAboutSection(true);
      } else {
        hideAboutSection();
      }
      return;
    }

    const ddBtn = e.target.closest('#dropdown-btn');
    const serviceDropdown = document.getElementById('service-dropdown');
    if (ddBtn && serviceDropdown) {
      e.preventDefault();
      e.stopPropagation();
      serviceDropdown.classList.toggle('open');
      return;
    }

    if (serviceDropdown && !serviceDropdown.contains(e.target)) {
      serviceDropdown.classList.remove('open');
    }

    const konsultasiBtn = e.target.closest('#btn-konsultasi-gratis');
    if (konsultasiBtn) {
      e.preventDefault();
      const msg = `Halo *GEDE BALI Trans* ("${appData.settings.tagline}"), saya ingin *Konsultasi Gratis* mengenai layanan Tour / Rental / Antar Jemput di Bali.`;
      triggerWhatsAppChat(msg);
      return;
    }

    const aiFab = e.target.closest('#btn-open-ai-concierge');
    if (aiFab) {
      e.preventDefault();
      e.stopPropagation();
      const drawer = document.getElementById('ai-concierge-drawer');
      const currentlyOpen = drawer && (drawer.classList.contains('open') || drawer.style.display === 'flex');
      setAiDrawerState(!currentlyOpen);
      return;
    }

    const aiClose = e.target.closest('#btn-close-ai-concierge');
    if (aiClose) {
      e.preventDefault();
      e.stopPropagation();
      setAiDrawerState(false);
    }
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
  if (closeLightbox && lightbox) closeLightbox.addEventListener('click', () => lightbox.classList.remove('open'));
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

  const closeBookingBtn = document.getElementById('close-booking-modal');
  const bookingModal = document.getElementById('booking-modal');
  if (closeBookingBtn &&
