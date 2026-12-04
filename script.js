// ==========================================
// DATA DEFAULT & KONFIGURASI GEDE BALI TRANS
// ==========================================
const DEFAULT_DATA = {
  settings: {
    waNumber: "6287830373084",
    logoSrc: "logo.svg",
    adminPass: "admin123",
    carDeliveryFee: 50000,
    bikeDeliveryFee: 50000
  },
  categories: {
    tour: { id: "tour", name: "Tour Travel", icon: "fa-map-location-dot", active: true },
    mobil: { id: "mobil", name: "Rental Mobil", icon: "fa-car", active: true },
    motor: { id: "motor", name: "Rental Motor", icon: "fa-motorcycle", active: true },
    antar_jemput: { id: "antar_jemput", name: "Antar Jemput Kantor / Sekolah", icon: "fa-school", active: true }
  },
  items: [
    // 1. PAKET TOUR TRAVEL (Harga Pasaran Bali)
    {
      id: "tour-1",
      category: "tour",
      name: "Full Day Nusa Penida West Tour",
      price: 750000,
      unit: "/ Paket (Min. 2 Pax)",
      desc: "Tiket Fast Boat PP Sanur, Mobil AC + Driver Guide di Nusa Penida, Kelingking Beach, Broken Beach, Angel's Billabong & Crystal Bay.",
      image: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "tour-2",
      category: "tour",
      name: "Ubud & Kintamani Volcano Tour",
      price: 550000,
      unit: "/ Mobil (Max 6 Orang)",
      desc: "Private Car + BBM + Driver. Kunjungan: Tegalalang Rice Terrace, Kintamani View Gunung Batur, Tirta Empul & Alas Harum.",
      image: "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "tour-3",
      category: "tour",
      name: "Bedugul & Tanah Lot Sunset Tour",
      price: 600000,
      unit: "/ Mobil (Max 6 Orang)",
      desc: "Private Car + BBM + Driver. Kunjungan: Pura Ulun Danu Beratan Bedugul, Handara Gate, Jatiluwih & Sunset di Pura Tanah Lot.",
      image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "tour-4",
      category: "tour",
      name: "Uluwatu Kecak & Jimbaran Dinner",
      price: 500000,
      unit: "/ Mobil (Max 6 Orang)",
      desc: "Private Car + BBM + Driver. Kunjungan: Pantai Melasti / Padang-Padang, Pura Uluwatu, Tari Kecak Sunset & Pantai Jimbaran.",
      image: "https://images.unsplash.com/photo-1539367628448-4bc5c9d171c8?auto=format&fit=crop&w=800&q=80"
    },

    // 2. RENTAL MOBIL
    {
      id: "mobil-1",
      category: "mobil",
      name: "Toyota All New Avanza / Daihatsu Xenia",
      price: 300000,
      unit: "/ 24 Jam (Lepas Kunci)",
      desc: "Kapasitas 7 Penumpang, Transmisi Manual / Matic tersedia, AC Dingin, Audio Bluetooth, Kondisi Bersih & Terawat.",
      image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "mobil-2",
      category: "mobil",
      name: "Honda Brio RS / Toyota Agya Matic",
      price: 250000,
      unit: "/ 24 Jam (Lepas Kunci)",
      desc: "City car lincah & irit BBM untuk keliling area Seminyak, Canggu, Kuta & Ubud. Transmisi Matic nyaman.",
      image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "mobil-3",
      category: "mobil",
      name: "Toyota Innova Reborn (Dengan Driver + BBM)",
      price: 850000,
      unit: "/ 12 Jam",
      desc: "Kenyamanan premium untuk keluarga & tamu VIP. Sudah termasuk jasa driver ramah berpengalaman & BBM.",
      image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80"
    },

    // 3. RENTAL MOTOR
    {
      id: "motor-1",
      category: "motor",
      name: "Honda Scoopy / Beat Street",
      price: 80000,
      unit: "/ 24 Jam",
      desc: "Termasuk 2 Helm SNI bersih, 2 Jas Hujan & Phone Holder. Mesin prima dan irit bahan bakar.",
      image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "motor-2",
      category: "motor",
      name: "Yamaha NMAX 155 / Honda PCX 160",
      price: 140000,
      unit: "/ 24 Jam",
      desc: "Maxi scooter nyaman untuk perjalanan jarak jauh ke Ubud, Kintamani, atau Uluwatu. Bagasi luas + 2 Helm SNI.",
      image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80"
    },

    // 4. ANTAR JEMPUT KANTOR / ANAK SEKOLAH
    {
      id: "aj-1",
      category: "antar_jemput",
      name: "Langganan Antar Jemput Anak Sekolah (Bulanan)",
      price: 900000,
      unit: "/ Bulan (PP Senin-Jumat)",
      desc: "Layanan antar jemput aman, driver tetap yang terpercaya, notifikasi WhatsApp saat anak dijemput & tiba di sekolah.",
      image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "aj-2",
      category: "antar_jemput",
      name: "Antar Jemput Karyawan Kantor (Bulanan)",
      price: 1100000,
      unit: "/ Bulan (PP Area Denpasar-Badung)",
      desc: "Bebas lelah macet & parkir. Penjemputan tepat waktu sesuai jadwal masuk dan pulang kerja.",
      image: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=800&q=80"
    }
  ],
  reviews: [
    {
      id: "rev-1",
      name: "Andi Pratama",
      service: "Tour Travel",
      rating: 5,
      comment: "Paket Nusa Penida-nya mantap! Driver sangat membantu ambil foto di Kelingking Beach dan jemput tepat waktu.",
      date: "2026-11-28"
    },
    {
      id: "rev-2",
      name: "Siska Wulandari",
      service: "Rental Mobil",
      rating: 5,
      comment: "Unit Avanza bersih wangi, diantar langsung ke Bandara Ngurah Rai tanpa ribet. Harga sangat transparan.",
      date: "2026-12-01"
    }
  ]
};

// ==========================================
// STATE & PENYIMPANAN LOKAL (LOCALSTORAGE)
// ==========================================
const STORAGE_KEY = "gede_bali_trans_db_v1";
const VISITOR_KEY = "gede_bali_trans_visitors_v1";

let appData = loadAppData();
let activeCategory = "all";

function loadAppData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      return structuredClone(DEFAULT_DATA);
    }
  }
  return structuredClone(DEFAULT_DATA);
}

function saveAppData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
  renderAll();
}

function formatRupiah(num) {
  return "Rp " + Number(num).toLocaleString("id-ID");
}

// ==========================================
// STATISTIK PENGUNJUNG
// ==========================================
function initVisitorStats() {
  const todayStr = new Date().toISOString().split("T")[0];
  let stats = JSON.parse(localStorage.getItem(VISITOR_KEY)) || {
    total: 1247,
    todayDate: todayStr,
    todayCount: 33
  };

  if (stats.todayDate !== todayStr) {
    stats.todayDate = todayStr;
    stats.todayCount = 0;
  }

  // Hitung 1x per sesi tab browser
  if (!sessionStorage.getItem("visited_session")) {
    stats.total += 1;
    stats.todayCount += 1;
    sessionStorage.setItem("visited_session", "true");
    localStorage.setItem(VISITOR_KEY, JSON.stringify(stats));
  }

  document.getElementById("stat-visitors").textContent = stats.total.toLocaleString("id-ID");
  document.getElementById("stat-today").textContent = stats.todayCount.toLocaleString("id-ID");
  document.getElementById("admin-total-visits").textContent = stats.total.toLocaleString("id-ID");
  document.getElementById("admin-today-visits").textContent = stats.todayCount.toLocaleString("id-ID");
}

// ==========================================
// RENDER TAMPILAN UTAMA
// ==========================================
function renderAll() {
  // 1. Logo & Kontak WA
  document.getElementById("site-logo").src = appData.settings.logoSrc;
  document.getElementById("footer-logo").src = appData.settings.logoSrc;
  document.getElementById("footer-wa-display").textContent = "+" + appData.settings.waNumber;

  const generalWaUrl = `https://wa.me/${appData.settings.waNumber}?text=${encodeURIComponent("Halo GEDE BALI Trans, saya ingin bertanya mengenai layanan transportasi & tour di Bali.")}`;
  document.getElementById("hero-wa-btn").href = generalWaUrl;
  document.getElementById("floating-wa").href = generalWaUrl;

  // 2. Render Tabs Kategori yang Aktif
  const tabsContainer = document.getElementById("category-tabs");
  const footerList = document.getElementById("footer-services-list");
  tabsContainer.innerHTML = "";
  footerList.innerHTML = "";

  const activeCats = Object.values(appData.categories).filter(c => c.active);

  // Pastikan activeCategory valid
  if (activeCategory !== "all" && !appData.categories[activeCategory]?.active) {
    activeCategory = "all";
  }

  // Tombol "Semua Layanan"
  const allBtn = document.createElement("button");
  allBtn.className = `cat-btn ${activeCategory === "all" ? "active" : ""}`;
  allBtn.innerHTML = `<i class="fa-solid fa-layer-group"></i> Semua Layanan`;
  allBtn.onclick = () => {
    activeCategory = "all";
    renderAll();
  };
  tabsContainer.appendChild(allBtn);

  activeCats.forEach(cat => {
    const btn = document.createElement("button");
    btn.className = `cat-btn ${activeCategory === cat.id ? "active" : ""}`;
    btn.innerHTML = `<i class="fa-solid ${cat.icon}"></i> ${cat.name}`;
    btn.onclick = () => {
      activeCategory = cat.id;
      renderAll();
    };
    tabsContainer.appendChild(btn);

    const li = document.createElement("li");
    li.textContent = cat.name;
    footerList.appendChild(li);
  });

  // 3. Banner Info Biaya Antar (Mobil / Motor)
  const noticeEl = document.getElementById("delivery-notice");
  const noticeText = document.getElementById("delivery-notice-text");
  if (activeCategory === "mobil") {
    noticeEl.classList.remove("hidden");
    noticeText.textContent = `Opsi antar jemput unit mobil ke lokasi/bandara tersedia dengan tambahan biaya ${formatRupiah(appData.settings.carDeliveryFee)}.`;
  } else if (activeCategory === "motor") {
    noticeEl.classList.remove("hidden");
    noticeText.textContent = `Opsi antar jemput unit motor ke lokasi/hotel tersedia dengan tambahan biaya ${formatRupiah(appData.settings.bikeDeliveryFee)}.`;
  } else {
    noticeEl.classList.add("hidden");
  }

  // 4. Render Kartu Layanan
  const grid = document.getElementById("services-grid");
  grid.innerHTML = "";

  const visibleItems = appData.items.filter(item => {
    const catObj = appData.categories[item.category];
    if (!catObj || !catObj.active) return false;
    if (activeCategory !== "all" && item.category !== activeCategory) return false;
    return true;
  });

  if (visibleItems.length === 0) {
    grid.innerHTML = `<p class="text-muted">Belum ada layanan aktif pada kategori ini.</p>`;
  } else {
    visibleItems.forEach(item => {
      const catName = appData.categories[item.category]?.name || "";
      const card = document.createElement("div");
      card.className = "service-card";
      card.innerHTML = `
        <div class="service-img-wrap">
          <img src="${item.image}" alt="${item.name}" loading="lazy" />
          <span class="service-badge">${catName}</span>
        </div>
        <div class="service-body">
          <h3>${item.name}</h3>
          <p class="service-desc">${item.desc}</p>
          <div class="service-footer">
            <div class="price-tag">
              <strong>${formatRupiah(item.price)}</strong>
              <span>${item.unit}</span>
            </div>
            <button class="btn btn-wa btn-sm" onclick="openBookingModal('${item.id}')">
              <i class="fa-brands fa-whatsapp"></i> Pesan
            </button>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  // 5. Render Ulasan & Rata-rata Rating
  renderReviews();
}

// ==========================================
// SISTEM PENILAIAN PENGUNJUNG
// ==========================================
function renderReviews() {
  const list = document.getElementById("reviews-list");
  list.innerHTML = "";

  if (appData.reviews.length === 0) {
    document.getElementById("stat-rating").textContent = "5.0 / 5.0";
    list.innerHTML = `<p class="text-muted">Belum ada ulasan. Jadilah yang pertama memberikan penilaian!</p>`;
    return;
  }

  const totalStars = appData.reviews.reduce((sum, r) => sum + Number(r.rating), 0);
  const avg = (totalStars / appData.reviews.length).toFixed(1);
  document.getElementById("stat-rating").textContent = `${avg} / 5.0`;

  appData.reviews.slice().reverse().forEach(rev => {
    const starsHtml = Array.from({ length: 5 }, (_, i) =>
      `<i class="fa-${i < rev.rating ? "solid" : "regular"} fa-star"></i>`
    ).join("");

    const card = document.createElement("div");
    card.className = "review-card";
    card.innerHTML = `
      <div class="review-top">
        <strong>${rev.name}</strong>
        <div class="review-stars">${starsHtml}</div>
      </div>
      <span class="review-service-pill">${rev.service}</span>
      <p>${rev.comment}</p>
      <small class="text-muted">${rev.date}</small>
    `;
    list.appendChild(card);
  });
}

// Input Bintang Interaktif
document.querySelectorAll("#star-input i").forEach(star => {
  star.addEventListener("click", () => {
    const val = Number(star.dataset.val);
    document.getElementById("rev-rating").value = val;
    document.querySelectorAll("#star-input i").forEach((s, idx) => {
      s.classList.toggle("active", idx < val);
    });
  });
});

document.getElementById("review-form").addEventListener("submit", e => {
  e.preventDefault();
  const newRev = {
    id: "rev-" + Date.now(),
    name: document.getElementById("rev-name").value.trim(),
    service: document.getElementById("rev-service").value,
    rating: Number(document.getElementById("rev-rating").value),
    comment: document.getElementById("rev-comment").value.trim(),
    date: new Date().toISOString().split("T")[0]
  };
  appData.reviews.push(newRev);
  saveAppData();
  e.target.reset();
  alert("Terima kasih! Penilaian Anda telah ditampilkan.");
});

// ==========================================
// MODAL BOOKING & INTEGRASI WHATSAPP
// ==========================================
let currentBookingItem = null;

window.openBookingModal = function (itemId) {
  const item = appData.items.find(i => i.id === itemId);
  if (!item) return;
  currentBookingItem = item;

  document.getElementById("book-item-id").value = item.id;
  document.getElementById("book-item-name").textContent = item.name;
  document.getElementById("book-base-price").textContent = `${formatRupiah(item.price)} ${item.unit}`;
  document.getElementById("book-qty").value = 1;
  document.getElementById("book-date").valueAsDate = new Date();

  const deliveryBox = document.getElementById("delivery-option-box");
  const deliveryCheck = document.getElementById("book-delivery-check");
  const deliveryAddrGroup = document.getElementById("delivery-address-group");
  const shuttleBox = document.getElementById("shuttle-option-box");

  deliveryCheck.checked = false;
  deliveryAddrGroup.classList.add("hidden");
  deliveryBox.classList.add("hidden");
  shuttleBox.classList.add("hidden");

  if (item.category === "mobil" || item.category === "motor") {
    deliveryBox.classList.remove("hidden");
    const fee = item.category === "mobil" ? appData.settings.carDeliveryFee : appData.settings.bikeDeliveryFee;
    document.getElementById("modal-delivery-fee-label").textContent = formatRupiah(fee);
  } else if (item.category === "antar_jemput") {
    shuttleBox.classList.remove("hidden");
  }

  updateBookingTotal();
  document.getElementById("booking-modal").classList.remove("hidden");
};

function updateBookingTotal() {
  if (!currentBookingItem) return;
  const qty = Math.max(1, Number(document.getElementById("book-qty").value) || 1);
  let total = currentBookingItem.price * qty;

  const isDelivery = document.getElementById("book-delivery-check").checked;
  if (isDelivery && (currentBookingItem.category === "mobil" || currentBookingItem.category === "motor")) {
    const fee = currentBookingItem.category === "mobil"
      ? Number(appData.settings.carDeliveryFee)
      : Number(appData.settings.bikeDeliveryFee);
    total += fee;
  }

  document.getElementById("book-total-price").textContent = formatRupiah(total);
}

document.getElementById("book-qty").addEventListener("input", updateBookingTotal);
document.getElementById("book-delivery-check").addEventListener("change", e => {
  document.getElementById("delivery-address-group").classList.toggle("hidden", !e.target.checked);
  updateBookingTotal();
});

document.getElementById("booking-form").addEventListener("submit", e => {
  e.preventDefault();
  if (!currentBookingItem) return;

  const name = document.getElementById("book-name").value.trim();
  const date = document.getElementById("book-date").value;
  const qty = Number(document.getElementById("book-qty").value);
  const notes = document.getElementById("book-notes").value.trim();
  const catName = appData.categories[currentBookingItem.category]?.name || "";

  let extraText = "";
  let total = currentBookingItem.price * qty;

  if (currentBookingItem.category === "mobil" || currentBookingItem.category === "motor") {
    const isDelivery = document.getElementById("book-delivery-check").checked;
    if (isDelivery) {
      const fee = currentBookingItem.category === "mobil"
        ? Number(appData.settings.carDeliveryFee)
        : Number(appData.settings.bikeDeliveryFee);
      const addr = document.getElementById("book-address").value.trim() || "-";
      total += fee;
      extraText += `\n• *Opsi Antar Unit:* Ya (+${formatRupiah(fee)})\n• *Alamat Antar:* ${addr}`;
    } else {
      extraText += `\n• *Opsi Antar Unit:* Ambil sendiri di pool/garasi`;
    }
  }

  if (currentBookingItem.category === "antar_jemput") {
    const pickup = document.getElementById("book-pickup").value.trim();
    const dropoff = document.getElementById("book-dropoff").value.trim();
    extraText += `\n• *Titik Jemput:* ${pickup}\n• *Tujuan:* ${dropoff}`;
  }

  const waMessage =
`Halo *GEDE BALI Trans*, saya ingin melakukan pemesanan:

• *Kategori:* ${catName}
• *Layanan:* ${currentBookingItem.name}
• *Nama Pemesan:* ${name}
• *Tanggal Mulai:* ${date}
• *Jumlah/Durasi:* ${qty} (${currentBookingItem.unit})${extraText}
• *Catatan:* ${notes || "-"}

*Estimasi Total:* ${formatRupiah(total)}

Mohon konfirmasi ketersediaannya. Terima kasih!`;

  const waUrl = `https://wa.me/${appData.settings.waNumber}?text=${encodeURIComponent(waMessage)}`;
  window.open(waUrl, "_blank");
  document.getElementById("booking-modal").classList.add("hidden");
});

// ==========================================
// PANEL ADMIN (LOGIN & PENGELOLAAN)
// ==========================================
document.getElementById("btn-open-admin").addEventListener("click", () => {
  document.getElementById("admin-modal").classList.remove("hidden");
});

document.getElementById("btn-admin-login").addEventListener("click", () => {
  const pass = document.getElementById("admin-password-input").value;
  if (pass === appData.settings.adminPass) {
    document.getElementById("admin-login-view").classList.add("hidden");
    document.getElementById("admin-dashboard-view").classList.remove("hidden");
    loadAdminDashboard();
  } else {
    alert("Password admin salah!");
  }
});

// Navigasi Tab Admin
document.querySelectorAll(".admin-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".admin-tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".admin-tab-pane").forEach(p => p.classList.add("hidden"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.remove("hidden");
  });
});

function loadAdminDashboard() {
  // Tab 1: Umum & Logo
  document.getElementById("admin-wa-number").value = appData.settings.waNumber;
  document.getElementById("admin-logo-preview").src = appData.settings.logoSrc;

  // Tab 2: Kategori & Biaya Antar
  const toggleContainer = document.getElementById("admin-category-toggles");
  toggleContainer.innerHTML = "";
  Object.values(appData.categories).forEach(cat => {
    const div = document.createElement("div");
    div.className = "toggle-card";
    div.innerHTML = `
      <span><strong>${cat.name}</strong></span>
      <label>
        <input type="checkbox" data-cat-toggle="${cat.id}" ${cat.active ? "checked" : ""} />
        Aktif
      </label>
    `;
    toggleContainer.appendChild(div);
  });

  document.getElementById("admin-car-delivery-fee").value = appData.settings.carDeliveryFee;
  document.getElementById("admin-bike-delivery-fee").value = appData.settings.bikeDeliveryFee;

  // Tab 3 & 4
  renderAdminItemsList();
  renderAdminReviewsList();
}

// Upload Logo Baru (Convert ke Base64 agar tersimpan di browser)
let tempLogoBase64 = null;
document.getElementById("admin-logo-upload").addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    tempLogoBase64 = ev.target.result;
    document.getElementById("admin-logo-preview").src = tempLogoBase64;
  };
  reader.readAsDataURL(file);
});

document.getElementById("btn-reset-logo").addEventListener("click", () => {
  tempLogoBase64 = "logo.svg";
  document.getElementById("admin-logo-preview").src = "logo.svg";
});

document.getElementById("btn-save-general").addEventListener("click", () => {
  const wa = document.getElementById("admin-wa-number").value.replace(/\D/g, "");
  const newPass = document.getElementById("admin-new-pass").value.trim();
  if (wa) appData.settings.waNumber = wa;
  if (tempLogoBase64) appData.settings.logoSrc = tempLogoBase64;
  if (newPass) appData.settings.adminPass = newPass;

  saveAppData();
  alert("Pengaturan umum & logo berhasil disimpan!");
});

// Simpan Kategori & Biaya Antar
document.getElementById("btn-save-categories").addEventListener("click", () => {
  document.querySelectorAll("[data-cat-toggle]").forEach(cb => {
    const catId = cb.dataset.catToggle;
    if (appData.categories[catId]) {
      appData.categories[catId].active = cb.checked;
    }
  });

  appData.settings.carDeliveryFee = Number(document.getElementById("admin-car-delivery-fee").value) || 0;
  appData.settings.bikeDeliveryFee = Number(document.getElementById("admin-bike-delivery-fee").value) || 0;

  saveAppData();
  alert("Status kategori & biaya antar berhasil diperbarui!");
});

// Kelola Item Layanan (Edit Foto, Harga, Tambah, Hapus)
function renderAdminItemsList() {
  const filter = document.getElementById("admin-filter-cat").value;
  const container = document.getElementById("admin-items-list");
  container.innerHTML = "";

  appData.items
    .filter(item => filter === "all" || item.category === filter)
    .forEach(item => {
      const row = document.createElement("div");
      row.className = "admin-item-row";
      row.innerHTML = `
        <div class="admin-item-info">
          <img src="${item.image}" alt="${item.name}" />
          <div>
            <strong>${item.name}</strong>
            <div class="text-muted">${appData.categories[item.category]?.name} • ${formatRupiah(item.price)} ${item.unit}</div>
          </div>
        </div>
        <div class="admin-item-btns">
          <button class="btn btn-sm btn-outline" onclick="editAdminItem('${item.id}')">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deleteAdminItem('${item.id}')">Hapus</button>
        </div>
      `;
      container.appendChild(row);
    });
}

document.getElementById("admin-filter-cat").addEventListener("change", renderAdminItemsList);

document.getElementById("btn-add-new-item").addEventListener("click", () => {
  document.getElementById("editor-box-title").textContent = "Tambah Paket / Armada Baru";
  document.getElementById("edit-item-id").value = "";
  document.getElementById("edit-item-name").value = "";
  document.getElementById("edit-item-price").value = "";
  document.getElementById("edit-item-unit").value = "/ Hari";
  document.getElementById("edit-item-desc").value = "";
  document.getElementById("edit-item-img-url").value = "";
  document.getElementById("edit-item-file").value = "";
  document.getElementById("item-editor-box").classList.remove("hidden");
});

window.editAdminItem = function (id) {
  const item = appData.items.find(i => i.id === id);
  if (!item) return;
  document.getElementById("editor-box-title").textContent = "Edit Layanan";
  document.getElementById("edit-item-id").value = item.id;
  document.getElementById("edit-item-cat").value = item.category;
  document.getElementById("edit-item-name").value = item.name;
  document.getElementById("edit-item-price").value = item.price;
  document.getElementById("edit-item-unit").value = item.unit;
  document.getElementById("edit-item-desc").value = item.desc;
  document.getElementById("edit-item-img-url").value = item.image;
  document.getElementById("edit-item-file").value = "";
  document.getElementById("item-editor-box").classList.remove("hidden");
};

window.deleteAdminItem = function (id) {
  if (!confirm("Yakin ingin menghapus layanan ini?")) return;
  appData.items = appData.items.filter(i => i.id !== id);
  saveAppData();
  renderAdminItemsList();
};

document.getElementById("btn-cancel-item").addEventListener("click", () => {
  document.getElementById("item-editor-box").classList.add("hidden");
});

document.getElementById("btn-save-item").addEventListener("click", () => {
  const id = document.getElementById("edit-item-id").value;
  const category = document.getElementById("edit-item-cat").value;
  const name = document.getElementById("edit-item-name").value.trim();
  const price = Number(document.getElementById("edit-item-price").value);
  const unit = document.getElementById("edit-item-unit").value.trim();
  const desc = document.getElementById("edit-item-desc").value.trim();
  const imgUrlInput = document.getElementById("edit-item-img-url").value.trim();
  const fileInput = document.getElementById("edit-item-file").files[0];

  if (!name || !price) {
    alert("Nama layanan dan harga wajib diisi!");
    return;
  }

  const finalizeSave = (finalImage) => {
    if (id) {
      const idx = appData.items.findIndex(i => i.id === id);
      if (idx !== -1) {
        appData.items[idx] = { id, category, name, price, unit, desc, image: finalImage };
      }
    } else {
      appData.items.push({
        id: "item-" + Date.now(),
        category,
        name,
        price,
        unit,
        desc,
        image: finalImage
      });
    }
    saveAppData();
    renderAdminItemsList();
    document.getElementById("item-editor-box").classList.add("hidden");
  };

  if (fileInput) {
    const reader = new FileReader();
    reader.onload = ev => finalizeSave(ev.target.result);
    reader.readAsDataURL(fileInput);
  } else {
    finalizeSave(imgUrlInput || "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80");
  }
});

// Moderasi Ulasan & Reset Statistik
function renderAdminReviewsList() {
  const container = document.getElementById("admin-reviews-list");
  container.innerHTML = "";
  appData.reviews.forEach(rev => {
    const row = document.createElement("div");
    row.className = "admin-item-row";
    row.innerHTML = `
      <div>
        <strong>${rev.name}</strong> (${rev.rating}★) - <small>${rev.service}</small>
        <p class="text-muted">${rev.comment}</p>
      </div>
      <button class="btn btn-sm btn-danger" onclick="deleteAdminReview('${rev.id}')">Hapus</button>
    `;
    container.appendChild(row);
  });
}

window.deleteAdminReview = function (id) {
  appData.reviews = appData.reviews.filter(r => r.id !== id);
  saveAppData();
  renderAdminReviewsList();
};

document.getElementById("btn-reset-stats").addEventListener("click", () => {
  const todayStr = new Date().toISOString().split("T")[0];
  localStorage.setItem(VISITOR_KEY, JSON.stringify({ total: 1, todayDate: todayStr, todayCount: 1 }));
  initVisitorStats();
  alert("Statistik pengunjung berhasil di-reset.");
});

// ==========================================
// UTILITY MODAL & NAVIGASI MOBILE
// ==========================================
document.querySelectorAll(".close-modal").forEach(btn => {
  btn.addEventListener("click", () => {
    document.getElementById(btn.dataset.close).classList.add("hidden");
  });
});

document.getElementById("btn-mobile-menu").addEventListener("click", () => {
  document.getElementById("nav-links").classList.toggle("show");
});

// Jalankan Saat Halaman Dimuat
initVisitorStats();
renderAll();
