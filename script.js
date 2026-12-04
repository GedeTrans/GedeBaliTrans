const STORAGE_KEY = 'gede_bali_trans_data_v2';
const SESSION_ADMIN_KEY = 'gede_bali_admin_auth';

const defaultData = {
  settings: {
    whatsapp: '6287830373084',
    tagline: 'Melangkah Demi Masa Depan',
    logo: 'logo.png',
    adminPin: 'Ari1234',
    carDeliveryFee: 50000,
    motoDeliveryFee: 50000,
    visitorsTotal: 12480,
    visitorsToday: 148
  },
  categories: {
    tour: { id: 'tour', name: 'Paket Tour Travel', icon: 'fa-map-marked-alt', active: true },
    car: { id: 'car', name: 'Rental Mobil', icon: 'fa-car', active: true },
    motor: { id: 'motor', name: 'Rental Motor', icon: 'fa-motorcycle', active: true },
    shuttle: { id: 'shuttle', name: 'Antar Jemput Kantor / Anak Sekolah', icon: 'fa-school', active: true }
  },
  items: [
    {
      id: 'tour-1',
      category: 'tour',
      name: 'Paket Tour Harian: Kintamani & Ubud Heritage (1 Hari)',
      desc: 'Full Day Tour 10 Jam: Desa Penglipuran, Gunung & Danau Batur Kintamani, Tirta Empul, dan Tegallalang Rice Terrace. Termasuk Mobil AC, BBM & Driver.',
      durationLabel: '1 Hari (Full Day)',
      price: 650000,
      image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'tour-2',
      category: 'tour',
      name: 'Paket Tour Nusa Penida West + East Trip (1 Hari)',
      desc: 'Fast Boat PP Sanur - Nusa Penida, Kelingking Beach, Broken Beach, Angel Billabong, Diamond Beach, Makan Siang & Private Car.',
      durationLabel: '1 Hari (One Day Trip)',
      price: 750000,
      image: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'tour-3',
      category: 'tour',
      name: 'Paket Liburan Bali 3 Hari 2 Malam (3H2M) All-In',
      desc: 'Kuta, Tanah Lot, Bedugul Ulun Danu, GWK, Pantai Melasti, Tari Kecak Uluwatu, Antar Jemput Bandara & Transport Privat.',
      durationLabel: '3 Hari 2 Malam',
      price: 2150000,
      image: 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'tour-4',
      category: 'tour',
      name: 'Paket Eksklusif Bali 1 Minggu (7 Hari 6 Malam)',
      desc: 'Keliling Bali Selatan, Tengah, Utara (Lovina Dolphin) & Timur (Lempuyang). Cocok untuk liburan keluarga besar / honeymoon.',
      durationLabel: '1 Minggu (7H6M)',
      price: 5400000,
      image: 'https://images.unsplash.com/photo-1573790387438-4da905039392?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'tour-5',
      category: 'tour',
      name: 'Paket Workation & Long Stay Tour Bali (1 Bulan)',
      desc: 'Paket wisata & mobilitas pribadi selama 30 hari di Bali. Bebas atur jadwal kunjungan wisata akhir pekan + antar jemput bandara.',
      durationLabel: '1 Bulan (30 Hari)',
      price: 14500000,
      image: 'https://images.unsplash.com/photo-1539367628448-4bc5c9d171c8?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'car-1',
      category: 'car',
      name: 'Toyota All New Avanza / Veloz',
      desc: 'Kapasitas 7 Penumpang, AC Double Blower, Audio Touchscreen, Kondisi Prima & Bersih. Lepas Kunci atau Dengan Driver.',
      priceHour: 65000,
      priceDay: 350000,
      priceWeek: 2100000,
      priceMonth: 6500000,
      image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'car-2',
      category: 'car',
      name: 'Honda Brio RS / City Hatchback',
      desc: 'City car lincah dan irit BBM untuk mobilitas di Denpasar, Kuta, Seminyak, dan Canggu. Transmisi Matic responsif.',
      priceHour: 55000,
      priceDay: 300000,
      priceWeek: 1800000,
      priceMonth: 5500000,
      image: 'https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'car-3',
      category: 'car',
      name: 'Toyota Innova Reborn / Zenix',
      desc: 'Kenyamanan kelas eksekutif untuk perjalanan bisnis, tamu VIP, dan wisata keluarga jarak jauh di Bali.',
      priceHour: 110000,
      priceDay: 600000,
      priceWeek: 3750000,
      priceMonth: 11500000,
      image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'moto-1',
      category: 'motor',
      name: 'Honda Beat / Scoopy Stylish',
      desc: 'Matic ringan dan super irit. Sudah termasuk 2 Helm SNI bersih, jas hujan, dan phone holder.',
      priceHour: 20000,
      priceDay: 85000,
      priceWeek: 500000,
      priceMonth: 1450000,
      image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'moto-2',
      category: 'motor',
      name: 'Yamaha NMAX 155 Connected',
      desc: 'Skutik maxi nyaman dengan bagasi luas, cocok untuk touring keliling Bali maupun pemakaian harian bulanan.',
      priceHour: 35000,
      priceDay: 150000,
      priceWeek: 900000,
      priceMonth: 2500000,
      image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'moto-3',
      category: 'motor',
      name: 'Honda PCX 160 ABS',
      desc: 'Desain elegan dan suspensi empuk untuk perjalanan jarak jauh maupun aktivitas kerja harian.',
      priceHour: 35000,
      priceDay: 150000,
      priceWeek: 900000,
      priceMonth: 2550000,
      image: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'shuttle-1',
      category: 'shuttle',
      name: 'Antar Jemput Anak Sekolah (PP / Sekali Jalan)',
      desc: 'Layanan antar jemput siswa SD, SMP, SMA di area Denpasar, Badung & Gianyar. Driver ramah, terverifikasi & tepat waktu.',
      priceHour: 50000,
      priceDay: 100000,
      priceWeek: 550000,
      priceMonth: 1850000,
      image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'shuttle-2',
      category: 'shuttle',
      name: 'Antar Jemput Karyawan Kantor & Instansi',
      desc: 'Solusi transportasi rutin pulang-pergi kantor tanpa macet dan pusing parkir. Tersedia paket per jam, harian, mingguan, hingga bulanan.',
      priceHour: 60000,
      priceDay: 130000,
      priceWeek: 700000,
      priceMonth: 2400000,
      image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=800&q=80'
    }
  ],
  reviews: [
    { name: 'Komang Adi Putra', service: 'Rental Mobil', rating: 5, comment: 'Sewa Innova bulanan untuk operasional kantor di Denpasar. Unit sangat bersih, diantar tepat waktu ke lokasi, admin fast response!' },
    { name: 'Ni Luh Putu Sari', service: 'Antar Jemput Kantor / Anak Sekolah', rating: 5, comment: 'Sangat terbantu dengan layanan antar jemput anak sekolah. Driver sabar, sopan, dan selalu mengabari saat anak sudah sampai.' },
    { name: 'Rizky Pratama', service: 'Paket Tour Travel', rating: 5, comment: 'Ambil paket tour 3H2M bareng keluarga. Itinerary rapi, harga jujur tanpa biaya tersembunyi.' }
  ]
};

let appData = loadAppData();
let activeFilter = 'all';
let selectedItem = null;
let shuttleMap = null;
let pickupMarker = null;
let dropoffMarker = null;
let mapClickMode = 'pickup';

function loadAppData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try { return JSON.parse(saved); } catch (e) { return JSON.parse(JSON.stringify(defaultData)); }
  }
  return JSON.parse(JSON.stringify(defaultData));
}

function saveAppData() { localStorage.setItem(STORAGE_KEY, JSON.stringify(appData)); }
function formatRupiah(num) { return 'Rp ' + Number(num || 0).toLocaleString('id-ID'); }

document.addEventListener('DOMContentLoaded', () => {
  const isAdminPage = document.body.classList.contains('admin-page-body');
  if (isAdminPage) {
    initAdminStandalonePage();
  } else {
    initVisitorPage();
  }
});

/* =========================================================
   HALAMAN PENGUNJUNG (index.html)
   ========================================================= */
function initVisitorPage() {
  incrementVisitorStats();
  applyVisitorBranding();
  renderNavigationAndTabs();
  renderServices();
  renderReviews();
  setupVisitorListeners();
}

function incrementVisitorStats() {
  appData.settings.visitorsTotal += 1;
  appData.settings.visitorsToday += 1;
  saveAppData();
  document.getElementById('stat-visitors').textContent = appData.settings.visitorsTotal.toLocaleString('id-ID');
  document.getElementById('stat-today').textContent = appData.settings.visitorsToday.toLocaleString('id-ID');
}

function applyVisitorBranding() {
  document.getElementById('site-logo').src = appData.settings.logo;
  document.getElementById('footer-logo').src = appData.settings.logo;
  document.getElementById('site-tagline').textContent = appData.settings.tagline;
  document.getElementById('hero-tagline-text').textContent = appData.settings.tagline;
  document.getElementById('footer-tagline').textContent = appData.settings.tagline;
  document.getElementById('footer-wa-text').textContent = '+' + appData.settings.whatsapp;
}

function renderNavigationAndTabs() {
  const navList = document.getElementById('nav-category-list');
  const footerList = document.getElementById('footer-category-list');
  const tabsWrap = document.getElementById('category-tabs');

  navList.innerHTML = '';
  footerList.innerHTML = '';
  tabsWrap.innerHTML = `<button class="tab-btn ${activeFilter === 'all' ? 'active' : ''}" data-cat="all">Semua Layanan</button>`;

  tabsWrap.querySelector('[data-cat="all"]').addEventListener('click', () => {
    activeFilter = 'all';
    renderNavigationAndTabs();
    renderServices();
  });

  Object.values(appData.categories).forEach(cat => {
    if (!cat.active) return;

    const li = document.createElement('li');
    li.innerHTML = `<a href="#layanan" data-cat="${cat.id}"><i class="fa-solid ${cat.icon}"></i> ${cat.name}</a>`;
    li.querySelector('a').addEventListener('click', () => {
      activeFilter = cat.id;
      renderNavigationAndTabs();
      renderServices();
      document.getElementById('service-dropdown').classList.remove('open');
    });
    navList.appendChild(li);

    const fLi = document.createElement('li');
    fLi.innerHTML = `<a href="#layanan">${cat.name}</a>`;
    fLi.querySelector('a').addEventListener('click', () => {
      activeFilter = cat.id;
      renderNavigationAndTabs();
      renderServices();
    });
    footerList.appendChild(fLi);

    const btn = document.createElement('button');
    btn.className = `tab-btn ${activeFilter === cat.id ? 'active' : ''}`;
    btn.textContent = cat.name;
    btn.dataset.cat = cat.id;
    btn.addEventListener('click', () => {
      activeFilter = cat.id;
      renderNavigationAndTabs();
      renderServices();
    });
    tabsWrap.appendChild(btn);
  });
}

function renderServices() {
  const grid = document.getElementById('services-grid');
  grid.innerHTML = '';

  const visibleItems = appData.items.filter(item => {
    const catObj = appData.categories[item.category];
    if (!catObj || !catObj.active) return false;
    if (activeFilter !== 'all' && item.category !== activeFilter) return false;
    return true;
  });

  if (visibleItems.length === 0) {
    grid.innerHTML = `<p style="grid-column:1/-1; text-align:center; color:#94a3b8;">Belum ada layanan aktif pada kategori ini.</p>`;
    return;
  }

  visibleItems.forEach(item => {
    const catObj = appData.categories[item.category];
    const isTour = item.category === 'tour';
    const displayPrice = isTour ? item.price : item.priceMonth;
    const priceLabel = isTour ? `Paket Tour (${item.durationLabel})` : 'Mulai Paket Bulanan';
    const priceSuffix = isTour ? '/ paket' : '/ bulan';

    let deliveryBadge = '';
    if (item.category === 'car') {
      deliveryBadge = `<span class="card-delivery-tag"><i class="fa-solid fa-truck-fast"></i> Antar +${formatRupiah(appData.settings.carDeliveryFee)}</span>`;
    } else if (item.category === 'motor') {
      deliveryBadge = `<span class="card-delivery-tag"><i class="fa-solid fa-truck-fast"></i> Antar +${formatRupiah(appData.settings.motoDeliveryFee)}</span>`;
    } else if (item.category === 'shuttle') {
      deliveryBadge = `<span class="card-delivery-tag"><i class="fa-solid fa-map-pin"></i> Pilih Titik Maps</span>`;
    }

    const card = document.createElement('div');
    card.className = 'service-card';
    card.innerHTML = `
      <div class="card-img-wrap">
        <img src="${item.image}" alt="${item.name}" />
        <span class="card-badge"><i class="fa-solid ${catObj.icon}"></i> ${catObj.name}</span>
        ${deliveryBadge}
      </div>
      <div class="card-body">
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
        <div class="card-price-box">
          <span class="price-label">${priceLabel}</span>
          <div class="price-value">${formatRupiah(displayPrice)} <small>${priceSuffix}</small></div>
        </div>
        <button class="btn btn-primary full-width btn-book-item" data-id="${item.id}">
          <i class="fa-brands fa-whatsapp"></i> ${isTour ? 'Pesan Paket Tour' : 'Hitung Tarif & Pesan'}
        </button>
      </div>
    `;

    card.querySelector('.btn-book-item').addEventListener('click', () => openBookingModal(item));
    grid.appendChild(card);
  });
}

function openBookingModal(item) {
  selectedItem = item;
  const catObj = appData.categories[item.category];
  document.getElementById('modal-category-label').textContent = catObj.name;
  document.getElementById('modal-item-title').textContent = item.name;
  document.getElementById('modal-item-img').src = item.image;
  document.getElementById('modal-item-desc').textContent = item.desc;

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
  if (!shuttleMap) {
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
  } else {
    shuttleMap.invalidateSize();
  }
}

function renderReviews() {
  const container = document.getElementById('reviews-container');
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
  document.getElementById('dropdown-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('service-dropdown').classList.toggle('open');
  });
  document.addEventListener('click', () => document.getElementById('service-dropdown').classList.remove('open'));

  document.getElementById('btn-konsultasi-gratis').addEventListener('click', () => {
    const msg = `Halo *GEDE BALI Trans* ("${appData.settings.tagline}"), saya ingin *Konsultasi Gratis* mengenai layanan Tour / Rental / Antar Jemput di Bali.`;
    window.open(`https://wa.me/${appData.settings.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
  });

  document.getElementById('close-booking-modal').addEventListener('click', () => document.getElementById('booking-modal').classList.remove('open'));

  ['book-unit', 'book-start', 'book-end', 'tour-pax'].forEach(id => {
    document.getElementById(id).addEventListener('change', calculateBookingPrice);
    document.getElementById(id).addEventListener('input', calculateBookingPrice);
  });

  document.getElementById('book-delivery').addEventListener('change', (e) => {
    document.getElementById('delivery-address-wrap').style.display = e.target.checked ? 'block' : 'none';
    calculateBookingPrice();
  });

  document.getElementById('mode-pickup').addEventListener('click', () => {
    mapClickMode = 'pickup';
    document.getElementById('mode-pickup').classList.add('active');
    document.getElementById('mode-dropoff').classList.remove('active');
  });

  document.getElementById('mode-dropoff').addEventListener('click', () => {
    mapClickMode = 'dropoff';
    document.getElementById('mode-dropoff').classList.add('active');
    document.getElementById('mode-pickup').classList.remove('active');
  });

  document.getElementById('booking-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const calc = calculateBookingPrice();
    const name = document.getElementById('book-name').value;
    const phone = document.getElementById('book-phone').value;
    const catName = appData.categories[selectedItem.category].name;

    let detailText = '';
    if (selectedItem.category === 'tour') {
      const tDate = document.getElementById('tour-date').value;
      const pax = document.getElementById('tour-pax').value;
      detailText = `• Tanggal Tour: ${tDate}
• Jumlah Peserta: ${pax} Orang`;
    } else {
      const start = document.getElementById('book-start').value.replace('T', ' ');
      const end = document.getElementById('book-end').value.replace('T', ' ');
      const durasi = document.getElementById('duration-summary').textContent;
      detailText = `• Mulai: ${start}
• Selesai: ${end}
• ${durasi}`;

      if (selectedItem.category === 'car' || selectedItem.category === 'motor') {
        const isDeliv = document.getElementById('book-delivery').checked;
        const addr = document.getElementById('book-delivery-address').value || '-';
        detailText += `
• Antar ke Lokasi: ${isDeliv ? `Ya (+${formatRupiah(calc.deliveryTotal)}) - Alamat: ${addr}` : 'Ambil di Pool'}`;
      }
      if (selectedItem.category === 'shuttle') {
        const pick = document.getElementById('pickup-location').value || '-';
        const drop = document.getElementById('dropoff-location').value || '-';
        detailText += `
• Titik Jemput: ${pick}
• Titik Antar: ${drop}`;
      }
    }

    const waMessage = `Halo *GEDE BALI Trans*, saya ingin melakukan pemesanan:
*Kategori:* ${catName}
*Layanan:* ${selectedItem.name}
*Nama Pemesan:* ${name}
*No. HP/WA:* ${phone}

*Detail Pesanan:*
${detailText}

*Estimasi Total:* ${formatRupiah(calc.grandTotal)}

Mohon konfirmasi ketersediaan jadwal/unit. Terima kasih!`;
    window.open(`https://wa.me/${appData.settings.whatsapp}?text=${encodeURIComponent(waMessage)}`, '_blank');
  });

  document.querySelectorAll('#star-selector i').forEach(star => {
    star.addEventListener('click', () => {
      const val = parseInt(star.dataset.val, 10);
      document.getElementById('rev-rating').value = val;
      document.querySelectorAll('#star-selector i').forEach(s => s.classList.toggle('active', parseInt(s.dataset.val, 10) <= val));
    });
  });

  document.getElementById('review-form').addEventListener('submit', (e) => {
    e.preventDefault();
    appData.reviews.unshift({
      name: document.getElementById('rev-name').value,
      service: document.getElementById('rev-service').value,
      rating: parseInt(document.getElementById('rev-rating').value, 10),
      comment: document.getElementById('rev-comment').value
    });
    saveAppData();
    renderReviews();
    e.target.reset();
    alert('Terima kasih! Penilaian Anda berhasil dipublikasikan.');
  });
}

/* =========================================================
   HALAMAN ADMIN TERPISAH (admin.html)
   ========================================================= */
function initAdminStandalonePage() {
  document.getElementById('admin-site-logo').src = appData.settings.logo;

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
      alert('PIN salah! Gunakan PIN Admin yang benar (Default: 1234).');
    }
  });

  document.getElementById('btn-admin-logout').addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_ADMIN_KEY);
    location.reload();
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

    const logoFile = document.getElementById('adm-logo-file').files[0];
    if (logoFile) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        appData.settings.logo = ev.target.result;
        saveAppData();
        document.getElementById('admin-site-logo').src = appData.settings.logo;
        alert('Pengaturan umum & Logo baru berhasil disimpan!');
      };
      reader.readAsDataURL(logoFile);
    } else {
      saveAppData();
      alert('Pengaturan umum & tarif biaya antar berhasil disimpan!');
    }
  });

  document.getElementById('btn-reset-default').addEventListener('click', () => {
    if (confirm('Yakin ingin mengembalikan semua data, harga, dan logo ke pengaturan awal?')) {
      localStorage.removeItem(STORAGE_KEY);
      appData = JSON.parse(JSON.stringify(defaultData));
      saveAppData();
      document.getElementById('admin-site-logo').src = appData.settings.logo;
      loadAdminDashboard();
      alert('Data berhasil di-reset ke awal.');
    }
  });

  document.getElementById('admin-filter-cat').addEventListener('change', renderAdminItemsList);
  document.getElementById('btn-add-new-item').addEventListener('click', () => openItemEditor(null));
  document.getElementById('edit-item-cat').addEventListener('change', toggleEditorPriceFields);
  document.getElementById('btn-cancel-item').addEventListener('click', () => document.getElementById('item-editor-card').style.display = 'none');

  document.getElementById('btn-save-item').addEventListener('click', () => {
    const id = document.getElementById('edit-item-id').value;
    const cat = document.getElementById('edit-item-cat').value;
    const name = document.getElementById('edit-item-name').value.trim();
    const desc = document.getElementById('edit-item-desc').value.trim();
    let imgUrl = document.getElementById('edit-item-img-url').value.trim();
    const imgFile = document.getElementById('edit-item-img-file').files[0];

    if (!name) { alert('Nama layanan wajib diisi!'); return; }

    const finalizeSave = (finalImage) => {
      const payload = { id: id || ('item-' + Date.now()), category: cat, name, desc, image: finalImage || 'logo.png' };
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

      saveAppData();
      renderAdminItemsList();
      document.getElementById('item-editor-card').style.display = 'none';
      alert('Data layanan berhasil disimpan!');
    };

    if (imgFile) {
      const reader = new FileReader();
      reader.onload = (ev) => finalizeSave(ev.target.result);
      reader.readAsDataURL(imgFile);
    } else {
      finalizeSave(imgUrl);
    }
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
        <p style="font-size:0.8rem; color:#94a3b8;">Status saat ini: <strong>${cat.active ? 'AKTIF (Tampil di Web)' : 'NONAKTIF (Disembunyikan)'}</strong></p>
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
  document.getElementById('edit-item-img-file').value = '';

  if (item) {
    document.getElementById('editor-title').textContent = 'Edit Layanan: ' + item.name;
    document.getElementById('edit-item-id').value = item.id;
    document.getElementById('edit-item-cat').value = item.category;
    document.getElementById('edit-item-name').value = item.name;
    document.getElementById('edit-item-desc').value = item.desc;
    document.getElementById('edit-item-img-url').value = item.image;
    document.getElementById('edit-tour-duration').value = item.durationLabel || '';
    document.getElementById('edit-tour-price').value = item.price || 0;
    document.getElementById('edit-price-hour').value = item.priceHour || 0;
    document.getElementById('edit-price-day').value = item.priceDay || 0;
    document.getElementById('edit-price-week').value = item.priceWeek || 0;
    document.getElementById('edit-price-month').value = item.priceMonth || 0;
  } else {
    document.getElementById('editor-title').textContent = 'Tambah Paket / Unit Baru';
    document.getElementById('edit-item-id').value = '';
    document.getElementById('edit-item-cat').value = 'car';
    document.getElementById('edit-item-name').value = '';
    document.getElementById('edit-item-desc').value = '';
    document.getElementById('edit-item-img-url').value = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80';
    document.getElementById('edit-tour-duration').value = '1 Hari';
    document.getElementById('edit-tour-price').value = 500000;
    document.getElementById('edit-price-hour').value = 50000;
    document.getElementById('edit-price-day').value = 300000;
    document.getElementById('edit-price-week').value = 1800000;
    document.getElementById('edit-price-month').value = 5500000;
  }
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

      const row = document.createElement('div');
      row.className = 'admin-item-row';
      row.innerHTML = `
        <div class="admin-item-info">
          <img src="${item.image}" alt="${item.name}" />
          <div>
            <strong>${item.name}</strong>
            <div style="font-size:0.78rem; color:#94a3b8;">${appData.categories[item.category].name} — ${priceText}</div>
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
          renderAdminItemsList();
        }
      });
      list.appendChild(row);
    });
}
