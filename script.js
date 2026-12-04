document.addEventListener("DOMContentLoaded", () => {
  const DEFAULT_DATA = {
    settings: {
      waNumber: "6281234567890",
      logoSrc: "logo-gede-bali-trans.png",
      adminPass: "admin123",
      carDeliveryFee: 50000,
      bikeDeliveryFee: 50000
    },
    categories: {
      tour: { id: "tour", name: "Tour Travel", icon: "fa-map-location-dot", active: true },
      mobil: { id: "mobil", name: "Rental Mobil", icon: "fa-car", active: true },
      motor: { id: "motor", name: "Rental Motor", icon: "fa-motorcycle", active: true },
      antar_jemput: { id: "antar_jemput", name: "Antar Jemput Kantor / Anak Sekolah", icon: "fa-bus", active: true }
    },
    items: [
      {
        id: "tour-1",
        category: "tour",
        name: "Full Day Nusa Penida West Tour",
        price: 750000,
        unit: "/ Paket (Min. 2 Pax)",
        desc: "Fast boat PP Sanur, mobil AC + driver di Nusa Penida, Kelingking Beach, Broken Beach, Angel's Billabong & Crystal Bay.",
        image: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: "tour-2",
        category: "tour",
        name: "Ubud & Kintamani Volcano Tour",
        price: 550000,
        unit: "/ Mobil (Max 6 Orang)",
        desc: "Private car + BBM + driver. Tegalalang Rice Terrace, Kintamani view Gunung Batur, Tirta Empul & spot kopi.",
        image: "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: "tour-3",
        category: "tour",
        name: "Bedugul & Tanah Lot Tour",
        price: 600000,
        unit: "/ Mobil (Max 6 Orang)",
        desc: "Private car + BBM + driver. Pura Ulun Danu Beratan, Handara Gate, Jatiluwih & sunset Pura Tanah Lot.",
        image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: "mobil-1",
        category: "mobil",
        name: "Toyota Avanza / Daihatsu Xenia",
        price: 300000,
        unit: "/ 24 Jam",
        desc: "Kapasitas 7 penumpang, AC dingin, bersih & terawat. Bisa antar ke lokasi dengan biaya tambahan.",
        image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: "mobil-2",
        category: "mobil",
        name: "Honda Brio / Toyota Agya",
        price: 250000,
        unit: "/ 24 Jam",
        desc: "Praktis & irit BBM untuk keliling Bali. Bisa antar ke lokasi dengan biaya tambahan.",
        image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: "motor-1",
        category: "motor",
        name: "Honda Scoopy / Beat",
        price: 80000,
        unit: "/ 24 Jam",
        desc: "Termasuk 2 helm & jas hujan. Bisa antar ke lokasi dengan biaya tambahan.",
        image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: "motor-2",
        category: "motor",
        name: "Yamaha NMAX / Honda PCX",
        price: 140000,
        unit: "/ 24 Jam",
        desc: "Nyaman untuk perjalanan jauh ke Ubud, Kintamani, atau Uluwatu + 2 helm.",
        image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: "aj-1",
        category: "antar_jemput",
        name: "Antar Jemput Anak Sekolah (Bulanan)",
        price: 900000,
        unit: "/ Bulan (PP)",
        desc: "Layanan antar jemput rutin anak sekolah yang aman, tepat waktu & terpercaya.",
        image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: "aj-2",
        category: "antar_jemput",
        name: "Antar Jemput Karyawan Kantor (Bulanan)",
        price: 1100000,
        unit: "/ Bulan (PP)",
        desc: "Penjemputan tepat waktu sesuai jam masuk dan pulang kerja.",
        image: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=800&q=80"
      }
    ],
    reviews: [
      {
        id: "rev-1",
        name: "Komang Adi",
        service: "Tour Travel",
        rating: 5,
        comment: "Pelayanan ramah, mobil bersih, dan jadwal perjalanan sangat pas.",
        date: "2026-12-01"
      }
    ]
  };

  const DB_KEY = "gbt_db_v2";
  const VISITOR_KEY = "gbt_visitors_v2";

  function loadDB() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) return structuredClone(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      return {
        settings: { ...DEFAULT_DATA.settings, ...(parsed.settings || {}) },
        categories: { ...DEFAULT_DATA.categories, ...(parsed.categories || {}) },
        items: Array.isArray(parsed.items) ? parsed.items : structuredClone(DEFAULT_DATA.items),
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : structuredClone(DEFAULT_DATA.reviews)
      };
    } catch (_) {
      return structuredClone(DEFAULT_DATA);
    }
  }

  let db = loadDB();
  let activeCat = "all";
  let currentBookingItem = null;
  let tempLogoData = null;

  function saveDB() {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
    renderPage();
  }

  function formatIDR(num) {
    return "Rp " + Number(num || 0).toLocaleString("id-ID");
  }

  // STATISTIK PENGUNJUNG
  function updateStats() {
    const today = new Date().toISOString().split("T")[0];
    let st = { total: 100, todayDate: today, todayCount: 1 };
    try {
      const saved = JSON.parse(localStorage.getItem(VISITOR_KEY));
      if (saved) st = saved;
    } catch (_) {}

    if (st.todayDate !== today) {
      st.todayDate = today;
      st.todayCount = 0;
    }

    if (!sessionStorage.getItem("gbt_session_counted")) {
      st.total += 1;
      st.todayCount += 1;
      sessionStorage.setItem("gbt_session_counted", "1");
      localStorage.setItem(VISITOR_KEY, JSON.stringify(st));
    }

    document.getElementById("stat-visitors").textContent = st.total.toLocaleString("id-ID");
    document.getElementById("stat-today").textContent = st.todayCount.toLocaleString("id-ID");
    document.getElementById("admin-total-visits").textContent = st.total.toLocaleString("id-ID");
    document.getElementById("admin-today-visits").textContent = st.todayCount.toLocaleString("id-ID");
  }

  // RENDER HALAMAN
  function renderPage() {
    const logoSrc = db.settings.logoSrc || "logo-gede-bali-trans.png";
    document.getElementById("site-logo").src = logoSrc;
    document.getElementById("hero-logo").src = logoSrc;
    document.getElementById("footer-logo").src = logoSrc;
    document.getElementById("admin-logo-preview").src = logoSrc;

    document.getElementById("footer-wa-display").textContent = "+" + db.settings.waNumber;
    const generalWA = `https://wa.me/${db.settings.waNumber}?text=${encodeURIComponent("Halo GEDE BALI TRANS, saya ingin bertanya mengenai layanan.")}`;
    document.getElementById("hero-wa-btn").href = generalWA;
    document.getElementById("floating-wa").href = generalWA;

    // Tabs Kategori
    const tabsEl = document.getElementById("category-tabs");
    const footerListEl = document.getElementById("footer-services-list");
    tabsEl.innerHTML = "";
    footerListEl.innerHTML = "";

    const activeCats = Object.values(db.categories).filter(c => c.active);
    if (activeCat !== "all" && !db.categories[activeCat]?.active) {
      activeCat = "all";
    }

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "cat-btn" + (activeCat === "all" ? " active" : "");
    allBtn.innerHTML = `<i class="fa-solid fa-border-all"></i> Semua Layanan`;
    allBtn.addEventListener("click", () => {
      activeCat = "all";
      renderPage();
    });
    tabsEl.appendChild(allBtn);

    activeCats.forEach(cat => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-btn" + (activeCat === cat.id ? " active" : "");
      btn.innerHTML = `<i class="fa-solid ${cat.icon}"></i> ${cat.name}`;
      btn.addEventListener("click", () => {
        activeCat = cat.id;
        renderPage();
      });
      tabsEl.appendChild(btn);

      const li = document.createElement("li");
      li.textContent = cat.name;
      footerListEl.appendChild(li);
    });

    // Info Biaya Antar
    const notice = document.getElementById("delivery-notice");
    const noticeText = document.getElementById("delivery-notice-text");
    if (activeCat === "mobil") {
      notice.classList.remove("hidden");
      noticeText.textContent = `Opsi antar ke tempat untuk Rental Mobil dikenakan biaya tambahan ${formatIDR(db.settings.carDeliveryFee)}.`;
    } else if (activeCat === "motor") {
      notice.classList.remove("hidden");
      noticeText.textContent = `Opsi antar ke tempat untuk Rental Motor dikenakan biaya tambahan ${formatIDR(db.settings.bikeDeliveryFee)}.`;
    } else {
      notice.classList.add("hidden");
    }

    // Kartu Layanan
    const grid = document.getElementById("services-grid");
    grid.innerHTML = "";

    const items = db.items.filter(item => {
      const cat = db.categories[item.category];
      if (!cat || !cat.active) return false;
      return activeCat === "all" || item.category === activeCat;
    });

    if (!items.length) {
      grid.innerHTML = `<p class="text-muted">Tidak ada layanan aktif pada kategori ini.</p>`;
    } else {
      items.forEach(item => {
        const card = document.createElement("div");
        card.className = "service-card";
        card.innerHTML = `
          <div class="service-img-wrap">
            <img src="${item.image}" alt="${item.name}" />
            <span class="service-badge">${db.categories[item.category]?.name || ""}</span>
          </div>
          <div class="service-body">
            <h3>${item.name}</h3>
            <p class="service-desc">${item.desc}</p>
            <div class="service-footer">
              <div class="price-tag">
                <strong>${formatIDR(item.price)}</strong>
                <span>${item.unit}</span>
              </div>
              <button type="button" class="btn btn-wa btn-sm btn-pesan-item" data-id="${item.id}">
                <i class="fa-brands fa-whatsapp"></i> Pesan
              </button>
            </div>
          </div>
        `;
        grid.appendChild(card);
      });

      grid.querySelectorAll(".btn-pesan-item").forEach(btn => {
        btn.addEventListener("click", () => openBooking(btn.dataset.id));
      });
    }

    renderReviews();
  }

  // PENILAIAN PENGUNJUNG
  function renderReviews() {
    const list = document.getElementById("reviews-list");
    list.innerHTML = "";

    if (!db.reviews.length) {
      document.getElementById("stat-rating").textContent = "5.0 / 5.0";
      list.innerHTML = `<p class="text-muted">Belum ada penilaian pengunjung.</p>`;
      return;
    }

    const avg = (db.reviews.reduce((a, b) => a + Number(b.rating), 0) / db.reviews.length).toFixed(1);
    document.getElementById("stat-rating").textContent = `${avg} / 5.0`;

    db.reviews.slice().reverse().forEach(r => {
      const stars = Array.from({ length: 5 }, (_, i) =>
        `<i class="fa-${i < r.rating ? "solid" : "regular"} fa-star"></i>`
      ).join("");
      const div = document.createElement("div");
      div.className = "review-card";
      div.innerHTML = `
        <div class="review-top">
          <strong>${r.name}</strong>
          <div class="review-stars">${stars}</div>
        </div>
        <span class="review-service-pill">${r.service}</span>
        <p>${r.comment}</p>
        <small class="text-muted">${r.date}</small>
      `;
      list.appendChild(div);
    });
  }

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
    db.reviews.push({
      id: "r-" + Date.now(),
      name: document.getElementById("rev-name").value.trim(),
      service: document.getElementById("rev-service").value,
      rating: Number(document.getElementById("rev-rating").value) || 5,
      comment: document.getElementById("rev-comment").value.trim(),
      date: new Date().toISOString().split("T")[0]
    });
    saveDB();
    e.target.reset();
    document.getElementById("rev-rating").value = "5";
    document.querySelectorAll("#star-input i").forEach(s => s.classList.add("active"));
    alert("Terima kasih atas penilaian Anda!");
  });

  // MODAL PEMESANAN
  function openBooking(itemId) {
    const item = db.items.find(i => i.id === itemId);
    if (!item) return;
    currentBookingItem = item;

    document.getElementById("book-item-name").textContent = item.name;
    document.getElementById("book-base-price").textContent = `${formatIDR(item.price)} ${item.unit}`;
    document.getElementById("book-qty").value = 1;
    document.getElementById("book-date").valueAsDate = new Date();

    const delBox = document.getElementById("delivery-option-box");
    const delCheck = document.getElementById("book-delivery-check");
    const delAddrGrp = document.getElementById("delivery-address-group");
    const shuttleBox = document.getElementById("shuttle-option-box");

    delCheck.checked = false;
    delAddrGrp.classList.add("hidden");
    delBox.classList.add("hidden");
    shuttleBox.classList.add("hidden");

    if (item.category === "mobil" || item.category === "motor") {
      delBox.classList.remove("hidden");
      const fee = item.category === "mobil" ? db.settings.carDeliveryFee : db.settings.bikeDeliveryFee;
      document.getElementById("modal-delivery-fee-label").textContent = formatIDR(fee);
    } else if (item.category === "antar_jemput") {
      shuttleBox.classList.remove("hidden");
    }

    calcBookingTotal();
    document.getElementById("booking-modal").classList.remove("hidden");
  }

  function calcBookingTotal() {
    if (!currentBookingItem) return;
    const qty = Math.max(1, Number(document.getElementById("book-qty").value) || 1);
    let total = Number(currentBookingItem.price) * qty;

    if (document.getElementById("book-delivery-check").checked &&
      (currentBookingItem.category === "mobil" || currentBookingItem.category === "motor")) {
      total += Number(currentBookingItem.category === "mobil" ? db.settings.carDeliveryFee : db.settings.bikeDeliveryFee);
    }
    document.getElementById("book-total-price").textContent = formatIDR(total);
  }

  document.getElementById("book-qty").addEventListener("input", calcBookingTotal);
  document.getElementById("book-delivery-check").addEventListener("change", e => {
    document.getElementById("delivery-address-group").classList.toggle("hidden", !e.target.checked);
    calcBookingTotal();
  });

  document.getElementById("booking-form").addEventListener("submit", e => {
    e.preventDefault();
    if (!currentBookingItem) return;

    const name = document.getElementById("book-name").value.trim();
    const date = document.getElementById("book-date").value;
    const qty = Number(document.getElementById("book-qty").value) || 1;
    const notes = document.getElementById("book-notes").value.trim();
    const catName = db.categories[currentBookingItem.category]?.name || "";
    let total = Number(currentBookingItem.price) * qty;
    let extra = "";

    if (currentBookingItem.category === "mobil" || currentBookingItem.category === "motor") {
      if (document.getElementById("book-delivery-check").checked) {
        const fee = Number(currentBookingItem.category === "mobil" ? db.settings.carDeliveryFee : db.settings.bikeDeliveryFee);
        const addr = document.getElementById("book-address").value.trim() || "-";
        total += fee;
        extra += `\n• Antar ke Tempat: Ya (+${formatIDR(fee)})\n• Lokasi Antar: ${addr}`;
      } else {
        extra += `\n• Antar ke Tempat: Tidak (Ambil di lokasi)`;
      }
    }

    if (currentBookingItem.category === "antar_jemput") {
      const pickup = document.getElementById("book-pickup").value.trim();
      const dropoff = document.getElementById("book-dropoff").value.trim();
      extra += `\n• Titik Jemput: ${pickup}\n• Tujuan: ${dropoff}`;
    }

    const msg =
`Halo *GEDE BALI TRANS*, saya mau pesan:
• Kategori: ${catName}
• Layanan: ${currentBookingItem.name}
• Nama: ${name}
• Tanggal: ${date}
• Jumlah: ${qty} (${currentBookingItem.unit})${extra}
• Catatan: ${notes || "-"}
• Total Estimasi: *${formatIDR(total)}*`;

    window.open(`https://wa.me/${db.settings.waNumber}?text=${encodeURIComponent(msg)}`, "_blank");
    document.getElementById("booking-modal").classList.add("hidden");
  });

  // MENU ADMIN
  document.getElementById("btn-open-admin").addEventListener("click", () => {
    document.getElementById("admin-modal").classList.remove("hidden");
  });

  document.getElementById("btn-admin-login").addEventListener("click", () => {
    const inputPass = document.getElementById("admin-password-input").value;
    if (inputPass === db.settings.adminPass) {
      document.getElementById("admin-login-view").classList.add("hidden");
      document.getElementById("admin-dashboard-view").classList.remove("hidden");
      fillAdminForms();
    } else {
      alert("Password salah!");
    }
  });

  document.querySelectorAll(".admin-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".admin-tab").forEach(t => t.classList.remove("active"));
      document.querySelectorAll(".admin-tab-pane").forEach(p => p.classList.add("hidden"));
      tab.classList.add("active");
      document.getElementById(tab.dataset.tab).classList.remove("hidden");
    });
  });

  function fillAdminForms() {
    document.getElementById("admin-wa-number").value = db.settings.waNumber;
    document.getElementById("admin-logo-preview").src = db.settings.logoSrc;

    const toggles = document.getElementById("admin-category-toggles");
    toggles.innerHTML = "";
    Object.values(db.categories).forEach(cat => {
      const box = document.createElement("div");
      box.className = "toggle-card";
      box.innerHTML = `
        <span>${cat.name}</span>
        <label>
          <input type="checkbox" data-toggle-cat="${cat.id}" ${cat.active ? "checked" : ""} /> Aktif
        </label>
      `;
      toggles.appendChild(box);
    });

    document.getElementById("admin-car-delivery-fee").value = db.settings.carDeliveryFee;
    document.getElementById("admin-bike-delivery-fee").value = db.settings.bikeDeliveryFee;

    renderAdminItems();
    renderAdminReviews();
    updateStats();
  }

  document.getElementById("admin-logo-upload").addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      tempLogoData = ev.target.result;
      document.getElementById("admin-logo-preview").src = tempLogoData;
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("btn-reset-logo").addEventListener("click", () => {
    tempLogoData = "logo-gede-bali-trans.png";
    document.getElementById("admin-logo-preview").src = tempLogoData;
  });

  document.getElementById("btn-save-general").addEventListener("click", () => {
    const wa = document.getElementById("admin-wa-number").value.replace(/\D/g, "");
    const newPass = document.getElementById("admin-new-pass").value.trim();
    if (wa) db.settings.waNumber = wa;
    if (tempLogoData) db.settings.logoSrc = tempLogoData;
    if (newPass) db.settings.adminPass = newPass;
    saveDB();
    alert("Pengaturan umum & logo tersimpan!");
  });

  document.getElementById("btn-save-categories").addEventListener("click", () => {
    document.querySelectorAll("[data-toggle-cat]").forEach(chk => {
      const id = chk.dataset.toggleCat;
      if (db.categories[id]) db.categories[id].active = chk.checked;
    });
    db.settings.carDeliveryFee = Number(document.getElementById("admin-car-delivery-fee").value) || 0;
    db.settings.bikeDeliveryFee = Number(document.getElementById("admin-bike-delivery-fee").value) || 0;
    saveDB();
    alert("Status kategori & biaya antar tersimpan!");
  });

  function renderAdminItems() {
    const filter = document.getElementById("admin-filter-cat").value;
    const container = document.getElementById("admin-items-list");
    container.innerHTML = "";

    db.items
      .filter(i => filter === "all" || i.category === filter)
      .forEach(item => {
        const row = document.createElement("div");
        row.className = "admin-item-row";
        row.innerHTML = `
          <div class="admin-item-info">
            <img src="${item.image}" alt="${item.name}" />
            <div>
              <strong>${item.name}</strong>
              <div class="text-muted">${db.categories[item.category]?.name} • ${formatIDR(item.price)} ${item.unit}</div>
            </div>
          </div>
          <div class="admin-item-btns">
            <button type="button" class="btn btn-sm btn-outline btn-edit-item" data-id="${item.id}">Edit</button>
            <button type="button" class="btn btn-sm btn-danger btn-del-item" data-id="${item.id}">Hapus</button>
          </div>
        `;
        container.appendChild(row);
      });

    container.querySelectorAll(".btn-edit-item").forEach(btn => {
      btn.addEventListener("click", () => startEditItem(btn.dataset.id));
    });
    container.querySelectorAll(".btn-del-item").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!confirm("Hapus layanan ini?")) return;
        db.items = db.items.filter(x => x.id !== btn.dataset.id);
        saveDB();
        renderAdminItems();
      });
    });
  }

  document.getElementById("admin-filter-cat").addEventListener("change", renderAdminItems);

  document.getElementById("btn-add-new-item").addEventListener("click", () => {
    document.getElementById("editor-box-title").textContent = "Tambah Layanan Baru";
    document.getElementById("edit-item-id").value = "";
    document.getElementById("edit-item-name").value = "";
    document.getElementById("edit-item-price").value = "";
    document.getElementById("edit-item-unit").value = "/ Hari";
    document.getElementById("edit-item-desc").value = "";
    document.getElementById("edit-item-img-url").value = "";
    document.getElementById("edit-item-file").value = "";
    document.getElementById("item-editor-box").classList.remove("hidden");
  });

  function startEditItem(id) {
    const item = db.items.find(i => i.id === id);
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
  }

  document.getElementById("btn-cancel-item").addEventListener("click", () => {
    document.getElementById("item-editor-box").classList.add("hidden");
  });

  document.getElementById("btn-save-item").addEventListener("click", () => {
    const id = document.getElementById("edit-item-id").value;
    const category = document.getElementById("edit-item-cat").value;
    const name = document.getElementById("edit-item-name").value.trim();
    const price = Number(document.getElementById("edit-item-price").value);
    const unit = document.getElementById("edit-item-unit").value.trim() || "/ Hari";
    const desc = document.getElementById("edit-item-desc").value.trim();
    const urlInput = document.getElementById("edit-item-img-url").value.trim();
    const file = document.getElementById("edit-item-file").files[0];

    if (!name || !price) {
      alert("Nama layanan dan harga wajib diisi!");
      return;
    }

    const commit = img => {
      if (id) {
        const idx = db.items.findIndex(x => x.id === id);
        if (idx !== -1) db.items[idx] = { id, category, name, price, unit, desc, image: img };
      } else {
        db.items.push({ id: "item-" + Date.now(), category, name, price, unit, desc, image: img });
      }
      saveDB();
      renderAdminItems();
      document.getElementById("item-editor-box").classList.add("hidden");
    };

    if (file) {
      const reader = new FileReader();
      reader.onload = ev => commit(ev.target.result);
      reader.readAsDataURL(file);
    } else {
      commit(urlInput || "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80");
    }
  });

  function renderAdminReviews() {
    const box = document.getElementById("admin-reviews-list");
    box.innerHTML = "";
    db.reviews.forEach(r => {
      const row = document.createElement("div");
      row.className = "admin-item-row";
      row.innerHTML = `
        <div>
          <strong>${r.name}</strong> (${r.rating}★) - <small>${r.service}</small>
          <p class="text-muted">${r.comment}</p>
        </div>
        <button type="button" class="btn btn-sm btn-danger btn-del-rev" data-id="${r.id}">Hapus</button>
      `;
      box.appendChild(row);
    });

    box.querySelectorAll(".btn-del-rev").forEach(btn => {
      btn.addEventListener("click", () => {
        db.reviews = db.reviews.filter(x => x.id !== btn.dataset.id);
        saveDB();
        renderAdminReviews();
      });
    });
  }

  document.getElementById("btn-reset-stats").addEventListener("click", () => {
    const today = new Date().toISOString().split("T")[0];
    localStorage.setItem(VISITOR_KEY, JSON.stringify({ total: 1, todayDate: today, todayCount: 1 }));
    updateStats();
    alert("Statistik di-reset.");
  });

  // TUTUP MODAL & MENU MOBILE
  document.querySelectorAll(".close-modal").forEach(btn => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.close).classList.add("hidden");
    });
  });

  document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click", e => {
      if (e.target === modal) modal.classList.add("hidden");
    });
  });

  document.getElementById("btn-mobile-menu").addEventListener("click", () => {
    document.getElementById("nav-links").classList.toggle("show");
  });

  document.querySelectorAll("#nav-links a").forEach(link => {
    link.addEventListener("click", () => {
      document.getElementById("nav-links").classList.remove("show");
    });
  });

  updateStats();
  renderPage();
});
