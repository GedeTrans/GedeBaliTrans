window.addEventListener('error', (event) => {
  console.warn('Global error ditangkap:', event.message, event.filename, event.lineno);
});

const STORAGE_KEY = 'gede_bali_trans_data_v11';
const SESSION_ADMIN_KEY = 'gede_bali_admin_auth_v11';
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
  if (closeBookingBtn && bookingModal) {
    closeBookingBtn.addEventListener('click', () => bookingModal.classList.remove('open'));
  }

  const prevImgBtn = document.getElementById('modal-prev-img');
  if (prevImgBtn) {
    prevImgBtn.addEventListener('click', () => {
      if (!modalPhotos.length) return;
      modalPhotoIndex = (modalPhotoIndex - 1 + modalPhotos.length) % modalPhotos.length;
      updateModalGallery();
    });
  }

  const nextImgBtn = document.getElementById('modal-next-img');
  if (nextImgBtn) {
    nextImgBtn.addEventListener('click', () => {
      if (!modalPhotos.length) return;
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
      if (!selectedItem) return;
      const calc = calculateBookingPrice();
      const nameEl = document.getElementById('book-name');
      const phoneEl = document.getElementById('book-phone');
      const name = (nameEl && nameEl.value) || '';
      const phone = (phoneEl && phoneEl.value) || '';
      const catName = (appData.categories[selectedItem.category] && appData.categories[selectedItem.category].name) || selectedItem.category;

      let detailText = '';
      if (selectedItem.category === 'tour') {
        const tDateEl = document.getElementById('tour-date');
        const paxEl = document.getElementById('tour-pax');
        const tDate = (tDateEl && tDateEl.value) || '-';
        const pax = (paxEl && paxEl.value) || '1';
        detailText = `• Tanggal Tour: ${tDate}\n• Jumlah Peserta: ${pax} Orang`;
      } else {
        const startEl = document.getElementById('book-start');
        const endEl = document.getElementById('book-end');
        const durSumEl = document.getElementById('duration-summary');
        const start = ((startEl && startEl.value) || '').replace('T', ' ');
        const end = ((endEl && endEl.value) || '').replace('T', ' ');
        const durasi = (durSumEl && durSumEl.textContent) || '';
        detailText = `• Mulai: ${start}\n• Selesai: ${end}\n• ${durasi}`;

        if (selectedItem.category === 'car' || selectedItem.category === 'motor') {
          const bookDeliv = document.getElementById('book-delivery');
          const addrEl = document.getElementById('book-delivery-address');
          const isDeliv = Boolean(bookDeliv && bookDeliv.checked);
          const addr = (addrEl && addrEl.value) || '-';
          detailText += `\n• Antar ke Lokasi: ${isDeliv ? `Ya (+${formatRupiah(calc.deliveryTotal)}) - Alamat: ${addr}` : 'Ambil di Pool'}`;
        }
        if (selectedItem.category === 'shuttle') {
          const pickEl = document.getElementById('pickup-location');
          const dropEl = document.getElementById('dropoff-location');
          const pick = (pickEl && pickEl.value) || '-';
          const drop = (dropEl && dropEl.value) || '-';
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
      const nameEl = document.getElementById('rev-name');
      const servEl = document.getElementById('rev-service');
      const rateEl = document.getElementById('rev-rating');
      const commEl = document.getElementById('rev-comment');
      const newReview = {
        name: (nameEl && nameEl.value) || '',
        service: (servEl && servEl.value) || '',
        rating: parseInt((rateEl && rateEl.value) || '5', 10),
        comment: (commEl && commEl.value) || ''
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
  const drawer = document.getElementById('ai-concierge-drawer');
  const form = document.getElementById('ai-chat-form');
  const input = document.getElementById('ai-chat-input');
  const quickPromptsWrap = document.getElementById('ai-quick-prompts');

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('open')) {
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

  const handleChatSubmit = (e) => {
    e.preventDefault();
    const inputEl = document.getElementById('ai-chat-input');
    const val = ((inputEl && inputEl.value) || '').trim();
    if (!val) return;
    if (inputEl) inputEl.value = '';
    handleAiConciergePrompt(val);
  };

  if (form) {
    form.addEventListener('submit', handleChatSubmit);
  } else {
    document.addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'ai-chat-form') {
        handleChatSubmit(e);
      }
    });
  }

  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const val = input.value.trim();
        if (!val) return;
        input.value = '';
        handleAiConciergePrompt(val);
      }
    });
  }
}

/* =========================================================
   ADMIN DASHBOARD LOGIC (LAYANAN, PORTOFOLIO, MULTI-WA)
   ========================================================= */
function initAdminStandalonePage() {
  updateAdminDbStatusBadge();
  syncFromSupabaseIfConfigured().then((synced) => {
    const dashView = document.getElementById('admin-dashboard-view');
    if (synced && dashView && dashView.style.display !== 'none') {
      loadAdminDashboard();
    }
  }).catch(() => {});

  const admLogo = document.getElementById('admin-site-logo');
  if (admLogo) admLogo.src = appData.settings.logo || 'logo.png';

  const showDashboard = () => {
    const loginView = document.getElementById('admin-login-view');
    const dashView = document.getElementById('admin-dashboard-view');
    const logoutBtn = document.getElementById('btn-admin-logout');
    if (loginView) loginView.style.display = 'none';
    if (dashView) dashView.style.display = 'block';
    if (logoutBtn) logoutBtn.style.display = 'inline-flex';
    loadAdminDashboard();
  };

  try {
    if (sessionStorage.getItem(SESSION_ADMIN_KEY) === 'true') {
      showDashboard();
    }
  } catch (e) {}

  const loginForm = document.getElementById('admin-login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const pinInput = document.getElementById('admin-pin-input');
      const enteredPin = (pinInput && pinInput.value.trim()) || '';
      const validPin = appData.settings.adminPin || '1234';
      if (enteredPin === validPin) {
        try { sessionStorage.setItem(SESSION_ADMIN_KEY, 'true'); } catch (err) {}
        showDashboard();
      } else {
        alert('PIN salah! Gunakan PIN Admin yang benar.');
      }
    });
  }

  const logoutBtn = document.getElementById('btn-admin-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      try { sessionStorage.removeItem(SESSION_ADMIN_KEY); } catch (err) {}
      location.reload();
    });
  }

  const exportBtn = document.getElementById('btn-export-datajs');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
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
  }

  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      const targetPanel = document.getElementById(tab.dataset.tab);
      if (targetPanel) targetPanel.classList.add('active');
    });
  });

  const saveGenBtn = document.getElementById('btn-save-general');
  if (saveGenBtn) {
    saveGenBtn.addEventListener('click', () => {
      const waEl = document.getElementById('adm-wa-number');
      const tagEl = document.getElementById('adm-tagline');
      const carEl = document.getElementById('adm-car-delivery');
      const motoEl = document.getElementById('adm-moto-delivery');
      const pinEl = document.getElementById('adm-new-pin');

      appData.settings.whatsapp = cleanWaNumber((waEl && waEl.value.trim()) || appData.settings.whatsapp);
      appData.settings.tagline = (tagEl && tagEl.value.trim()) || appData.settings.tagline;
      appData.settings.carDeliveryFee = Number((carEl && carEl.value) || 0);
      appData.settings.motoDeliveryFee = Number((motoEl && motoEl.value) || 0);

      const newPin = (pinEl && pinEl.value.trim()) || '';
      if (newPin) {
        appData.settings.adminPin = newPin;
        pinEl.value = '';
      }

      if (saveAppData()) {
        pushSettingsToSupabase();
        alert('Pengaturan umum tersimpan!');
      }
    });
  }

  const resetBtn = document.getElementById('btn-reset-default');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm('Yakin ingin mengembalikan data admin ke data server (data.js)?')) {
        try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
        appData = normalizeAppData(JSON.parse(JSON.stringify(baseSiteData)));
        loadAdminDashboard();
        alert('Data admin dikembalikan sesuai file data.js.');
      }
    });
  }

  const admFilterCat = document.getElementById('admin-filter-cat');
  if (admFilterCat) admFilterCat.addEventListener('change', renderAdminItemsList);

  const addNewItemBtn = document.getElementById('btn-add-new-item');
  if (addNewItemBtn) addNewItemBtn.addEventListener('click', () => openItemEditor(null));

  const editItemCat = document.getElementById('edit-item-cat');
  if (editItemCat) editItemCat.addEventListener('change', toggleEditorPriceFields);

  const cancelItemBtn = document.getElementById('btn-cancel-item');
  if (cancelItemBtn) {
    cancelItemBtn.addEventListener('click', () => {
      const card = document.getElementById('item-editor-card');
      if (card) card.style.display = 'none';
    });
  }

  const editItemFiles = document.getElementById('edit-item-img-files');
  if (editItemFiles) {
    editItemFiles.addEventListener('change', (e) => {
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
  }

  const btnAiDesc = document.getElementById('btn-ai-generate-desc');
  if (btnAiDesc) {
    btnAiDesc.addEventListener('click', () => {
      const catEl = document.getElementById('edit-item-cat');
      const nameEl = document.getElementById('edit-item-name');
      const durEl = document.getElementById('edit-tour-duration');
      const priceEl = document.getElementById('edit-tour-price');
      const monthEl = document.getElementById('edit-price-month');
      const descEl = document.getElementById('edit-item-desc');
      if (descEl) {
        descEl.value = generateSmartAiDescription(
          catEl ? catEl.value : 'car',
          nameEl ? nameEl.value.trim() : '',
          durEl ? durEl.value.trim() : '',
          Number((priceEl && priceEl.value) || 0),
          Number((monthEl && monthEl.value) || 0)
        );
      }
    });
  }

  const addUrlPhotoBtn = document.getElementById('btn-add-url-photo');
  if (addUrlPhotoBtn) {
    addUrlPhotoBtn.addEventListener('click', () => {
      const urlInput = document.getElementById('edit-add-img-url');
      const urlVal = (urlInput && urlInput.value.trim()) || '';
      if (!urlVal) return;
      editorPhotos.push(urlVal);
      urlInput.value = '';
      renderEditorPhotoGallery();
    });
  }

  const saveItemBtn = document.getElementById('btn-save-item');
  if (saveItemBtn) {
    saveItemBtn.addEventListener('click', () => {
      const id = (document.getElementById('edit-item-id') && document.getElementById('edit-item-id').value) || '';
      const cat = (document.getElementById('edit-item-cat') && document.getElementById('edit-item-cat').value) || 'car';
      const name = ((document.getElementById('edit-item-name') && document.getElementById('edit-item-name').value) || '').trim();
      const desc = ((document.getElementById('edit-item-desc') && document.getElementById('edit-item-desc').value) || '').trim();

      if (!name) { alert('Nama layanan wajib diisi!'); return; }

      const finalImages = editorPhotos.length > 0 ? [...editorPhotos] : ['https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=85'];
      const payload = { id: id || ('item-' + Date.now()), category: cat, name, desc, images: finalImages };

      if (cat === 'tour') {
        const durEl = document.getElementById('edit-tour-duration');
        const prcEl = document.getElementById('edit-tour-price');
        payload.durationLabel = (durEl && durEl.value) || '1 Hari';
        payload.price = Number((prcEl && prcEl.value) || 0);
      } else {
        payload.priceHour = Number((document.getElementById('edit-price-hour') && document.getElementById('edit-price-hour').value) || 0);
        payload.priceDay = Number((document.getElementById('edit-price-day') && document.getElementById('edit-price-day').value) || 0);
        payload.priceWeek = Number((document.getElementById('edit-price-week') && document.getElementById('edit-price-week').value) || 0);
        payload.priceMonth = Number((document.getElementById('edit-price-month') && document.getElementById('edit-price-month').value) || 0);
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
        const card = document.getElementById('item-editor-card');
        if (card) card.style.display = 'none';
        alert(`Berhasil menyimpan produk/layanan dengan ${finalImages.length} foto!`);
      }
    });
  }

  const addPfBtn = document.getElementById('btn-add-new-portfolio');
  if (addPfBtn) addPfBtn.addEventListener('click', () => openPortfolioEditor(null));

  const cancelPfBtn = document.getElementById('btn-cancel-portfolio');
  if (cancelPfBtn) {
    cancelPfBtn.addEventListener('click', () => {
      const card = document.getElementById('portfolio-editor-card');
      if (card) card.style.display = 'none';
    });
  }

  const pfFiles = document.getElementById('edit-pf-img-files');
  if (pfFiles) {
    pfFiles.addEventListener('change', (e) => {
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
  }

  const pfAddUrlBtn = document.getElementById('btn-pf-add-url');
  if (pfAddUrlBtn) {
    pfAddUrlBtn.addEventListener('click', () => {
      const inp = document.getElementById('edit-pf-add-url');
      const val = (inp && inp.value.trim()) || '';
      if (!val) return;
      portfolioEditorPhotos.push(val);
      inp.value = '';
      renderPortfolioEditorPhotos();
    });
  }

  const savePfBtn = document.getElementById('btn-save-portfolio');
  if (savePfBtn) {
    savePfBtn.addEventListener('click', () => {
      const id = (document.getElementById('edit-pf-id') && document.getElementById('edit-pf-id').value) || '';
      const title = ((document.getElementById('edit-pf-title') && document.getElementById('edit-pf-title').value) || '').trim();
      const category = (document.getElementById('edit-pf-cat') && document.getElementById('edit-pf-cat').value) || 'Paket Tour Travel';
      const clientName = ((document.getElementById('edit-pf-client') && document.getElementById('edit-pf-client').value) || '').trim();
      const location = ((document.getElementById('edit-pf-location') && document.getElementById('edit-pf-location').value) || '').trim();
      const date = (document.getElementById('edit-pf-date') && document.getElementById('edit-pf-date').value) || '';
      const desc = ((document.getElementById('edit-pf-desc') && document.getElementById('edit-pf-desc').value) || '').trim();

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
        const card = document.getElementById('portfolio-editor-card');
        if (card) card.style.display = 'none';
        alert('Portofolio & dokumentasi layanan berhasil disimpan!');
      }
    });
  }

  const showAddWaBtn = document.getElementById('btn-show-add-wa');
  if (showAddWaBtn) showAddWaBtn.addEventListener('click', () => openWaAdminEditor(null));

  const cancelWaBtn = document.getElementById('btn-cancel-wa-admin');
  if (cancelWaBtn) {
    cancelWaBtn.addEventListener('click', () => {
      const card = document.getElementById('wa-editor-card');
      if (card) card.style.display = 'none';
    });
  }

  const saveWaBtn = document.getElementById('btn-save-wa-admin');
  if (saveWaBtn) {
    saveWaBtn.addEventListener('click', () => {
      const id = (document.getElementById('edit-wa-id') && document.getElementById('edit-wa-id').value) || '';
      const name = ((document.getElementById('edit-wa-name') && document.getElementById('edit-wa-name').value) || '').trim();
      const rawNum = ((document.getElementById('edit-wa-number') && document.getElementById('edit-wa-number').value) || '').trim();
      const role = ((document.getElementById('edit-wa-role') && document.getElementById('edit-wa-role').value) || '').trim();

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
        const card = document.getElementById('wa-editor-card');
        if (card) card.style.display = 'none';
        alert('Nomor WhatsApp Admin berhasil disimpan!');
      }
    });
  }
}

function renderEditorPhotoGallery() {
  const grid = document.getElementById('editor-photo-gallery');
  if (!grid) return;
  grid.innerHTML = '';
  editorPhotos.forEach((src, idx) => {
    const card = document.createElement('div');
    card.className = 'editor-photo-card';
    card.innerHTML = `
      <img src="${src}" alt="Foto ${idx + 1}" />
      <span class="editor-photo-badge">${idx === 0 ? 'Foto Utama' : 'Foto #' + (idx + 1)}</span>
      <button type="button" class="btn-remove-photo" title="Hapus foto ini"><i class="fa-solid fa-xmark"></i></button>
    `;
    const rmBtn = card.querySelector('.btn-remove-photo');
    if (rmBtn) {
      rmBtn.addEventListener('click', () => {
        editorPhotos.splice(idx, 1);
        renderEditorPhotoGallery();
      });
    }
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
    const rmBtn = card.querySelector('.btn-remove-photo');
    if (rmBtn) {
      rmBtn.addEventListener('click', () => {
        portfolioEditorPhotos.splice(idx, 1);
        renderPortfolioEditorPhotos();
      });
    }
    grid.appendChild(card);
  });
}

function openPortfolioEditor(pf) {
  const card = document.getElementById('portfolio-editor-card');
  if (!card) return;
  card.style.display = 'block';
  const fInput = document.getElementById('edit-pf-img-files');
  const uInput = document.getElementById('edit-pf-add-url');
  if (fInput) fInput.value = '';
  if (uInput) uInput.value = '';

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
  if (!card) return;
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
  const waEl = document.getElementById('adm-wa-number');
  const tagEl = document.getElementById('adm-tagline');
  const carEl = document.getElementById('adm-car-delivery');
  const motoEl = document.getElementById('adm-moto-delivery');
  if (waEl) waEl.value = appData.settings.whatsapp;
  if (tagEl) tagEl.value = appData.settings.tagline;
  if (carEl) carEl.value = appData.settings.carDeliveryFee;
  if (motoEl) motoEl.value = appData.settings.motoDeliveryFee;

  const toggleContainer = document.getElementById('admin-category-toggles');
  if (toggleContainer) {
    toggleContainer.innerHTML = '';
    Object.values(appData.categories || {}).forEach(cat => {
      if (!cat) return;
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
  }

  renderAdminItemsList();
  renderAdminPortfolioList();
  renderAdminWhatsAppList();
}

function toggleEditorPriceFields() {
  const catEl = document.getElementById('edit-item-cat');
  const cat = catEl ? catEl.value : 'car';
  const tourGrp = document.getElementById('edit-tour-price-group');
  const rentGrp = document.getElementById('edit-rental-price-group');
  if (tourGrp) tourGrp.style.display = cat === 'tour' ? 'grid' : 'none';
  if (rentGrp) rentGrp.style.display = cat === 'tour' ? 'none' : 'block';
}

function openItemEditor(item) {
  const card = document.getElementById('item-editor-card');
  if (!card) return;
  card.style.display = 'block';
  const fInput = document.getElementById('edit-item-img-files');
  const uInput = document.getElementById('edit-add-img-url');
  if (fInput) fInput.value = '';
  if (uInput) uInput.value = '';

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
  const filterEl = document.getElementById('admin-filter-cat');
  const filter = filterEl ? filterEl.value : 'all';
  const list = document.getElementById('admin-items-list');
  if (!list) return;
  list.innerHTML = '';

  (appData.items || [])
    .filter(item => item && (filter === 'all' || item.category === filter))
    .forEach(item => {
      const priceText = item.category === 'tour'
        ? formatRupiah(item.price)
        : `Bulanan: ${formatRupiah(item.priceMonth)} | Harian: ${formatRupiah(item.priceDay)}`;
      const photos = (item.images && item.images.length > 0) ? item.images : ['logo.png'];
      const catName = (appData.categories && appData.categories[item.category] && appData.categories[item.category].name) || item.category;

      const row = document.createElement('div');
      row.className = 'admin-item-row';
      row.innerHTML = `
        <div class="admin-item-info">
          <img src="${photos[0]}" alt="${item.name}" />
          <div>
            <strong>${item.name}</strong>
            <div style="font-size:0.78rem; color:#94a3b8;">${catName} — ${priceText} • <span style="color:#4ade80;">${photos.length} Foto</span></div>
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

/* Emergency click & AI drawer handlers */
(function attachEmergencyMenuAndAiHandlers() {
  function openAiPanel() {
    const drawer = document.getElementById('ai-concierge-drawer');
    if (!drawer) return;
    drawer.classList.add('open');
    drawer.style.display = 'flex';
    drawer.style.zIndex = '10000';
    drawer.setAttribute('aria-hidden', 'false');
    const input = document.getElementById('ai-chat-input');
    if (input) setTimeout(() => input.focus(), 60);
  }

  function closeAiPanel() {
    const drawer = document.getElementById('ai-concierge-drawer');
    if (!drawer) return;
    drawer.classList.remove('open');
    drawer.style.display = 'none';
    drawer.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('click', (e) => {
    const ddBtn = e.target.closest('#dropdown-btn');
    const ddWrap = document.getElementById('service-dropdown');
    if (ddBtn && ddWrap) {
      e.preventDefault();
      e.stopPropagation();
      ddWrap.classList.toggle('open');
      return;
    }

    const catLink = e.target.closest('#nav-category-list a[data-cat]');
    if (catLink) {
      e.preventDefault();
      const catId = catLink.getAttribute('data-cat') || 'all';
      if (typeof filterByCategory === 'function') {
        filterByCategory(catId);
      } else {
        const sec = document.getElementById('produk-layanan');
        if (sec) sec.scrollIntoView({ behavior: 'smooth' });
      }
      if (ddWrap) ddWrap.classList.remove('open');
      return;
    }

    if (e.target.closest('#btn-open-ai-concierge')) {
      e.preventDefault();
      openAiPanel();
      return;
    }

    if (e.target.closest('#btn-close-ai-concierge')) {
      e.preventDefault();
      closeAiPanel();
      return;
    }

    const chipBtn = e.target.closest('#ai-quick-prompts .ai-chip-btn:not(.ai-wa-direct-chip)');
    if (chipBtn) {
      e.preventDefault();
      openAiPanel();
      const promptText = chipBtn.getAttribute('data-ai-prompt') || chipBtn.textContent.trim();
      if (typeof handleAiConciergePrompt === 'function') {
        handleAiConciergePrompt(promptText);
      }
    }
  });

  document.addEventListener('submit', (e) => {
    if (e.target && e.target.id === 'ai-chat-form') {
      e.preventDefault();
      const input = document.getElementById('ai-chat-input');
      const text = input ? input.value.trim() : '';
      if (!text) return;
      if (input) input.value = '';
      openAiPanel();
      if (typeof handleAiConciergePrompt === 'function') {
        handleAiConciergePrompt(text);
      }
    }
  });
})();
