const STORAGE_KEY = "gede_bali_trans_v10_state";
const ADMIN_PIN = "1234";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_DATA));
    const parsed = JSON.parse(raw);
    return {
      ...JSON.parse(JSON.stringify(DEFAULT_DATA)),
      ...parsed,
      brand: { ...DEFAULT_DATA.brand, ...(parsed.brand || {}) },
      calendarNotificationConfig: {
        ...DEFAULT_DATA.calendarNotificationConfig,
        ...(parsed.calendarNotificationConfig || {})
      },
      stats: { ...DEFAULT_DATA.stats, ...(parsed.stats || {}) },
      orders: Array.isArray(parsed.orders) && parsed.orders.length ? parsed.orders : DEFAULT_DATA.orders,
      items: Array.isArray(parsed.items) && parsed.items.length ? parsed.items : DEFAULT_DATA.items,
      categories: Array.isArray(parsed.categories) && parsed.categories.length ? parsed.categories : DEFAULT_DATA.categories,
      reviews: Array.isArray(parsed.reviews) && parsed.reviews.length ? parsed.reviews : DEFAULT_DATA.reviews,
      portfolio: Array.isArray(parsed.portfolio) && parsed.portfolio.length ? parsed.portfolio : DEFAULT_DATA.portfolio,
      gallery: Array.isArray(parsed.gallery) && parsed.gallery.length ? parsed.gallery : DEFAULT_DATA.gallery
    };
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
}

let appState = loadState();
let activeCategoryFilter = "all";
let catalogSearchQuery = "";
let catalogSortMode = "default";
let currentBookingItem = null;
let modalPhotoIndex = 0;
let shuttleMapInstance = null;
let pickupMarker = null;
let dropoffMarker = null;
let mapSelectionMode = "pickup";
let testiIndex = 0;
let galleryAutoplayTimer = null;
let galleryAutoplayPaused = false;


async function syncOrderToSupabase(order) {
  if (!isSupabaseConfigured()) return;
  try {
    await supabaseRequest(SUPABASE_CONFIG.tables.orders, "POST", {
      order_code: order.id,
      created_at_label: order.createdAt,
      customer_name: order.customerName,
      customer_phone: order.customerPhone,
      service_name: order.serviceName,
      category_id: order.categoryId,
      schedule_start: order.scheduleStart,
      total_amount: Number(order.totalAmount || 0),
      notif_channel: order.notifChannel || "whatsapp"
    });
  } catch (err) {
    console.warn("Sinkronisasi order ke Supabase tertunda:", err.message);
  }
}

async function syncReviewToSupabase(rev) {
  if (!isSupabaseConfigured()) return;
  try {
    await supabaseRequest(SUPABASE_CONFIG.tables.reviews, "POST", {
      customer_name: rev.name,
      service_name: rev.service,
      rating: Number(rev.rating || 5),
      comment: rev.comment,
      date_label: rev.date || "Hari ini"
    });
  } catch (err) {
    console.warn("Sinkronisasi review ke Supabase tertunda:", err.message);
  }
}

async function pullRemoteDataFromSupabase() {
  if (!isSupabaseConfigured()) return;
  try {
    const remoteItems = await supabaseRequest(SUPABASE_CONFIG.tables.items, "GET", null, "?select=*");
    if (Array.isArray(remoteItems) && remoteItems.length) {
      appState.items = remoteItems.map((row) => ({
        id: row.id || row.slug || ("item-" + Math.random().toString(36).slice(2, 7)),
        categoryId: row.category_id || row.categoryId || "car",
        name: row.name || "Layanan",
        basePrice: Number(row.base_price ?? row.basePrice ?? 0),
        priceUnitLabel: row.price_unit_label || row.priceUnitLabel || "hari",
        rates: row.rates || { hour: 50000, day: Number(row.base_price || 350000), week: 2000000, month: 7500000 },
        deliveryFee: Number(row.delivery_fee ?? row.deliveryFee ?? 0),
        supportsDelivery: Boolean(row.supports_delivery ?? row.supportsDelivery ?? false),
        isShuttleMap: Boolean(row.is_shuttle_map ?? row.isShuttleMap ?? false),
        images: Array.isArray(row.images) && row.images.length ? row.images : ["https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80"],
        desc: row.desc || row.description || ""
      }));
      saveState();
      renderServicesCatalog();
    }

    const remoteOrders = await supabaseRequest(SUPABASE_CONFIG.tables.orders, "GET", null, "?order=id.desc");
    if (Array.isArray(remoteOrders) && remoteOrders.length) {
      const mappedOrders = remoteOrders.map((o) => ({
        id: o.order_code || o.id,
        createdAt: o.created_at_label || o.created_at || "-",
        customerName: o.customer_name || "-",
        customerPhone: o.customer_phone || "-",
        serviceName: o.service_name || "-",
        categoryId: o.category_id || "car",
        scheduleStart: o.schedule_start || "-",
        totalAmount: Number(o.total_amount || 0),
        notifChannel: o.notif_channel || "whatsapp"
      }));
      appState.orders = mappedOrders;
      saveState();
      if (typeof renderAdminDashboard === "function" && document.getElementById("admin-dashboard-view")?.style.display !== "none") {
        renderAdminDashboard();
      }
    }
  } catch (err) {
    console.warn("Ambil data Supabase dilewati:", err.message);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (e) {}
}

function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

function getCategoryName(catId) {
  const found = appState.categories.find((c) => c.id === catId);
  return found ? found.name : "Layanan";
}

function getPrimaryAdminWhatsApp() {
  const cfgWa = (appState.calendarNotificationConfig && appState.calendarNotificationConfig.adminWhatsApp || "").replace(/[^0-9]/g, "");
  if (cfgWa) return cfgWa;
  const activeAdmins = (appState.admins || []).filter((a) => a.active !== false);
  return activeAdmins.length ? activeAdmins[0].whatsapp.replace(/[^0-9]/g, "") : "6287830373084";
}

function getAdminEmail() {
  return (appState.calendarNotificationConfig && appState.calendarNotificationConfig.adminEmail) || "admin@gedebalitrans.com";
}

function buildCalendarEventUrls(order) {
  const startClean = (order.scheduleStart || "").replace(/[-:T\s]/g, "");
  const dtStart = startClean.length >= 12 ? `${startClean.slice(0, 8)}T${startClean.slice(8, 12)}00` : "20261208T080000";
  const dtEnd = startClean.length >= 12 ? `${startClean.slice(0, 8)}T${String((parseInt(startClean.slice(8, 10), 10) + 2) % 24).padStart(2, "0")}${startClean.slice(10, 12)}00` : "20261208T100000";
  const title = `Order ${order.serviceName} - ${order.customerName} (${order.id})`;
  const details = `Kode Order: ${order.id}\nPelanggan: ${order.customerName} (${order.customerPhone})\nLayanan: ${order.serviceName}\nTotal: ${formatRupiah(order.totalAmount)}`;
  const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${dtStart}/${dtEnd}&details=${encodeURIComponent(details)}`;

  const notifMsg =
    `*[NOTIF KALENDER ADMIN - GEDE BALI Trans]*\n` +
    `Kode Order: *${order.id}*\n` +
    `Pelanggan: ${order.customerName} (${order.customerPhone})\n` +
    `Layanan: ${order.serviceName}\n` +
    `Jadwal Mulai: ${order.scheduleStart || "-"}\n` +
    `Estimasi Total: *${formatRupiah(order.totalAmount)}*\n` +
    `Link Kalender Admin: ${gcalUrl}`;

  const waAdmin = getPrimaryAdminWhatsApp();
  const waNotifUrl = `https://wa.me/${waAdmin}?text=${encodeURIComponent(notifMsg)}`;

  const emailSubject = `[Notifikasi Kalender Admin] Order Baru ${order.id} - ${order.serviceName}`;
  const emailBody =
    `Order baru masuk ke GEDE BALI Trans:\n\n` +
    `Kode Order: ${order.id}\n` +
    `Tanggal Masuk: ${order.createdAt}\n` +
    `Nama Pelanggan: ${order.customerName}\n` +
    `No. WhatsApp: ${order.customerPhone}\n` +
    `Layanan: ${order.serviceName}\n` +
    `Jadwal Mulai: ${order.scheduleStart || "-"}\n` +
    `Total: ${formatRupiah(order.totalAmount)}\n\n` +
    `Tambah ke Kalender Admin: ${gcalUrl}`;

  const mailtoUrl = `mailto:${encodeURIComponent(getAdminEmail())}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;

  return { gcalUrl, waNotifUrl, mailtoUrl };
}

function dispatchAdminCalendarNotification(order) {
  const cfg = appState.calendarNotificationConfig || {};
  const channel = cfg.channel || "whatsapp";
  const urls = buildCalendarEventUrls(order);

  if (channel === "whatsapp" || channel === "both") {
    window.open(urls.waNotifUrl, "_blank", "noopener,noreferrer");
  }
  if (channel === "email" || channel === "both") {
    if (channel === "email") {
      window.location.href = urls.mailtoUrl;
    } else {
      window.open(urls.mailtoUrl, "_blank", "noopener,noreferrer");
    }
  }
}

/* ================= PENGUNJUNG: KATALOG & TOMBOL BOOKING DI TIAP CARD ================= */
function renderCategoryDropdown() {
  const listEl = document.getElementById("nav-category-list");
  if (!listEl) return;
  listEl.innerHTML = `<li><a href="#produk-layanan" data-cat="all"><i class="fa-solid fa-border-all"></i> Semua Layanan</a></li>` +
    appState.categories.map((cat) =>
      `<li><a href="#produk-layanan" data-cat="${cat.id}"><i class="fa-solid ${cat.icon}"></i> ${cat.name}</a></li>`
    ).join("");

  listEl.querySelectorAll("a[data-cat]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      activeCategoryFilter = a.getAttribute("data-cat");
      syncFilterChips();
      renderServicesCatalog();
      document.getElementById("service-dropdown")?.classList.remove("open");
      document.getElementById("produk-layanan")?.scrollIntoView({ behavior: "smooth" });
    });
  });
}

function syncFilterChips() {
  document.querySelectorAll("#catalog-filter-chips .filter-chip").forEach((chip) => {
    chip.classList.toggle("active", chip.getAttribute("data-filter-cat") === activeCategoryFilter);
  });
}

function renderServicesCatalog() {
  const grid = document.getElementById("services-grid");
  if (!grid) return;

  const headingEl = document.getElementById("active-category-heading");
  if (headingEl) {
    headingEl.textContent = activeCategoryFilter === "all"
      ? "Semua Produk & Layanan GEDE BALI Trans"
      : `${getCategoryName(activeCategoryFilter)} — GEDE BALI Trans`;
  }

  let list = appState.items.filter((item) => {
    const matchCat = activeCategoryFilter === "all" || item.categoryId === activeCategoryFilter;
    const q = catalogSearchQuery.trim().toLowerCase();
    const matchQ = !q ||
      (item.name || "").toLowerCase().includes(q) ||
      (item.desc || "").toLowerCase().includes(q) ||
      getCategoryName(item.categoryId).toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (catalogSortMode === "price-asc") {
    list = [...list].sort((a, b) => Number(a.basePrice || 0) - Number(b.basePrice || 0));
  } else if (catalogSortMode === "price-desc") {
    list = [...list].sort((a, b) => Number(b.basePrice || 0) - Number(a.basePrice || 0));
  }

  if (!list.length) {
    grid.innerHTML = `<div class="empty-catalog-box"><p>Tidak ada layanan yang cocok dengan filter saat ini.</p></div>`;
    return;
  }

  grid.innerHTML = list.map((item) => {
    const imgUrl = (item.images && item.images[0]) || "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80";
    const catLabel = getCategoryName(item.categoryId);
    const extraBadge = item.isShuttleMap
      ? `<span class="card-tag-mini"><i class="fa-solid fa-map-location-dot"></i> Titik Jemput &amp; Antar</span>`
      : item.supportsDelivery
      ? `<span class="card-tag-mini"><i class="fa-solid fa-truck-pickup"></i> Bisa Antar ke Lokasi</span>`
      : `<span class="card-tag-mini"><i class="fa-solid fa-route"></i> Paket Perjalanan</span>`;

    return `
      <article class="service-card" data-item-id="${item.id}">
        <div class="service-img-wrap">
          <img src="${imgUrl}" alt="${item.name}" loading="lazy" />
          <span class="service-cat-badge">${catLabel}</span>
        </div>
        <div class="service-body">
          ${extraBadge}
          <h3>${item.name}</h3>
          <p class="service-desc">${item.desc}</p>
          <div class="service-price-row">
            <span class="price-label">Mulai dari</span>
            <strong class="price-value">${formatRupiah(item.basePrice)} <small>/ ${item.priceUnitLabel || "hari"}</small></strong>
          </div>
          <div class="service-card-actions">
            <button type="button" class="btn btn-primary full-width btn-card-booking" data-book-id="${item.id}">
              <i class="fa-solid fa-calendar-plus"></i> Booking ${catLabel}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  grid.querySelectorAll(".btn-card-booking").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-book-id");
      const found = appState.items.find((x) => x.id === id);
      if (found) openBookingModal(found);
    });
  });
}

/* ================= MODAL BOOKING ================= */
function openBookingModal(item) {
  currentBookingItem = item;
  modalPhotoIndex = 0;

  const modal = document.getElementById("booking-modal");
  if (!modal) return;

  document.getElementById("modal-category-label").textContent = getCategoryName(item.categoryId);
  document.getElementById("modal-item-title").textContent = item.name;
  document.getElementById("modal-item-desc").textContent = item.desc;

  renderModalGallery();

  const isTour = item.categoryId === "tour";
  const isShuttle = !!item.isShuttleMap || item.categoryId === "shuttle";
  const supportsDelivery = !!item.supportsDelivery;

  document.getElementById("duration-section").style.display = isTour ? "none" : "block";
  document.getElementById("tour-section").style.display = isTour ? "block" : "none";
  document.getElementById("delivery-section").style.display = supportsDelivery ? "block" : "none";
  document.getElementById("shuttle-map-section").style.display = isShuttle ? "block" : "none";

  const fee = Number(item.deliveryFee || 0);
  document.getElementById("delivery-fee-label").textContent = formatRupiah(fee);
  document.getElementById("summary-delivery-price").textContent = formatRupiah(fee);
  document.getElementById("book-delivery").checked = false;
  document.getElementById("delivery-address-wrap").style.display = "none";

  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const startDefault = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T08:00`;
  const endDefault = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T20:00`;
  document.getElementById("book-start").value = startDefault;
  document.getElementById("book-end").value = endDefault;
  document.getElementById("tour-date").value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  recalculateBookingPrice();
  modal.classList.add("open");

  if (isShuttle && typeof L !== "undefined") {
    setTimeout(() => initShuttleMap(), 120);
  }
}

function renderModalGallery() {
  if (!currentBookingItem) return;
  const photos = (currentBookingItem.images && currentBookingItem.images.length)
    ? currentBookingItem.images
    : ["https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80"];
  if (modalPhotoIndex >= photos.length) modalPhotoIndex = 0;
  if (modalPhotoIndex < 0) modalPhotoIndex = photos.length - 1;

  document.getElementById("modal-item-img").src = photos[modalPhotoIndex];
  document.getElementById("modal-img-counter").textContent = `${modalPhotoIndex + 1} / ${photos.length}`;

  const thumbsEl = document.getElementById("modal-thumbs-list");
  if (thumbsEl) {
    thumbsEl.innerHTML = photos.map((src, idx) =>
      `<img src="${src}" class="${idx === modalPhotoIndex ? "active" : ""}" data-idx="${idx}" alt="Thumb ${idx + 1}" />`
    ).join("");
    thumbsEl.querySelectorAll("img").forEach((img) => {
      img.addEventListener("click", () => {
        modalPhotoIndex = Number(img.getAttribute("data-idx"));
        renderModalGallery();
      });
    });
  }
}

function recalculateBookingPrice() {
  if (!currentBookingItem) return;
  const isTour = currentBookingItem.categoryId === "tour";
  const rates = currentBookingItem.rates || {};
  let baseTotal = Number(currentBookingItem.basePrice || 0);

  if (isTour) {
    const pax = Math.max(1, Number(document.getElementById("tour-pax")?.value || 1));
    baseTotal = Number(currentBookingItem.basePrice || 0) * Math.max(1, Math.ceil(pax / 4));
    document.getElementById("duration-summary").textContent = `Paket Tour (${pax} Peserta)`;
  } else {
    const unit = document.getElementById("book-unit")?.value || "day";
    const startVal = new Date(document.getElementById("book-start")?.value);
    const endVal = new Date(document.getElementById("book-end")?.value);
    let qty = 1;
    if (!isNaN(startVal.getTime()) && !isNaN(endVal.getTime()) && endVal > startVal) {
      const diffHours = Math.max(1, Math.ceil((endVal - startVal) / (1000 * 60 * 60)));
      if (unit === "hour") qty = diffHours;
      else if (unit === "day") qty = Math.max(1, Math.ceil(diffHours / 24));
      else if (unit === "week") qty = Math.max(1, Math.ceil(diffHours / (24 * 7)));
      else if (unit === "month") qty = Math.max(1, Math.ceil(diffHours / (24 * 30)));
    }
    const unitRate = Number(rates[unit] || currentBookingItem.basePrice || 0);
    baseTotal = unitRate * qty;
    const unitNames = { hour: "Jam", day: "Hari", week: "Minggu", month: "Bulan" };
    document.getElementById("duration-summary").textContent = `Estimasi Durasi: ${qty} ${unitNames[unit] || "Hari"}`;
  }

  const deliveryChecked = !!document.getElementById("book-delivery")?.checked;
  const deliveryFee = deliveryChecked ? Number(currentBookingItem.deliveryFee || 0) : 0;
  document.getElementById("summary-delivery-row").style.display = deliveryChecked ? "flex" : "none";

  document.getElementById("summary-base-price").textContent = formatRupiah(baseTotal);
  document.getElementById("summary-total-price").textContent = formatRupiah(baseTotal + deliveryFee);
}

function initShuttleMap() {
  const mapEl = document.getElementById("shuttle-map");
  if (!mapEl || typeof L === "undefined") return;
  if (shuttleMapInstance) {
    shuttleMapInstance.invalidateSize();
    return;
  }
  shuttleMapInstance = L.map("shuttle-map").setView([-8.65, 115.2167], 12);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap"
  }).addTo(shuttleMapInstance);

  shuttleMapInstance.on("click", (e) => {
    const { lat, lng } = e.latlng;
    const coordText = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    if (mapSelectionMode === "pickup") {
      if (pickupMarker) shuttleMapInstance.removeLayer(pickupMarker);
      pickupMarker = L.marker([lat, lng]).addTo(shuttleMapInstance).bindPopup("Titik Jemput").openPopup();
      document.getElementById("pickup-location").value = coordText;
    } else {
      if (dropoffMarker) shuttleMapInstance.removeLayer(dropoffMarker);
      dropoffMarker = L.marker([lat, lng]).addTo(shuttleMapInstance).bindPopup("Titik Antar").openPopup();
      document.getElementById("dropoff-location").value = coordText;
    }
  });
}

function handleBookingSubmit(e) {
  e.preventDefault();
  if (!currentBookingItem) return;

  const customerName = document.getElementById("book-name").value.trim();
  const customerPhone = document.getElementById("book-phone").value.trim();
  const isTour = currentBookingItem.categoryId === "tour";
  const scheduleStart = isTour
    ? document.getElementById("tour-date").value
    : document.getElementById("book-start").value.replace("T", " ");

  const totalText = document.getElementById("summary-total-price").textContent || "Rp 0";
  const totalAmount = Number(totalText.replace(/[^0-9]/g, "")) || Number(currentBookingItem.basePrice || 0);

  const orderId = "ORD-" + Date.now().toString().slice(-6);
  const nowStr = new Date().toLocaleString("id-ID", { timeZone: "Asia/Makassar" }) + " WITA";

  const newOrder = {
    id: orderId,
    createdAt: nowStr,
    customerName,
    customerPhone,
    serviceName: currentBookingItem.name,
    categoryId: currentBookingItem.categoryId,
    scheduleStart,
    totalAmount,
    notifChannel: (appState.calendarNotificationConfig && appState.calendarNotificationConfig.channel) || "whatsapp"
  };

  appState.orders.unshift(newOrder);
  appState.stats.bookings = Number(appState.stats.bookings || 3290) + 1;
  saveState();
  syncOrderToSupabase(newOrder);

  // Kirim notifikasi kalender admin otomatis via WhatsApp / Email sesuai pengaturan admin
  dispatchAdminCalendarNotification(newOrder);

  // Buka WhatsApp pemesanan ke Admin
  const waAdmin = getPrimaryAdminWhatsApp();
  const pickupLoc = document.getElementById("pickup-location")?.value || "-";
  const dropoffLoc = document.getElementById("dropoff-location")?.value || "-";
  const deliveryAddr = document.getElementById("book-delivery")?.checked
    ? (document.getElementById("book-delivery-address")?.value || "Diantar ke lokasi")
    : "Tidak diantar";

  const waText =
    `Halo Admin GEDE BALI Trans, saya ingin booking layanan:%0A` +
    `- Kode Order: *${orderId}*%0A` +
    `- Layanan: *${currentBookingItem.name}* (${getCategoryName(currentBookingItem.categoryId)})%0A` +
    `- Nama: ${customerName}%0A` +
    `- No. WA: ${customerPhone}%0A` +
    `- Jadwal Mulai: ${scheduleStart}%0A` +
    (currentBookingItem.supportsDelivery ? `- Antar Unit: ${deliveryAddr}%0A` : "") +
    (currentBookingItem.isShuttleMap ? `- Titik Jemput: ${pickupLoc}%0A- Titik Antar: ${dropoffLoc}%0A` : "") +
    `- Estimasi Total: *${formatRupiah(totalAmount)}*`;

  window.open(`https://wa.me/${waAdmin}?text=${waText}`, "_blank", "noopener,noreferrer");
  document.getElementById("booking-modal")?.classList.remove("open");
}

/* ================= PORTOFOLIO, GALERI & SLIDE TESTIMONI ================= */
function renderPortfolio() {
  const el = document.getElementById("portfolio-grid");
  if (!el) return;
  el.innerHTML = appState.portfolio.map((p) => `
    <article class="portfolio-card">
      <img src="${p.image}" alt="${p.title}" loading="lazy" />
      <div class="portfolio-body">
        <span class="badge-cat-mini">${p.category} &bull; ${p.date}</span>
        <h4>${p.title}</h4>
        <p>${p.summary}</p>
      </div>
    </article>
  `).join("");
}

function renderGallery() {
  const el = document.getElementById("gallery-showcase-grid");
  if (!el) return;
  el.innerHTML = appState.gallery.map((g, i) => `
    <article class="gallery-card" data-g-idx="${i}">
      <img src="${g.image}" alt="${g.title}" loading="lazy" />
      <div class="gallery-caption">
        <span>${g.category}</span>
        <h4>${g.title}</h4>
      </div>
    </article>
  `).join("");

  el.querySelectorAll(".gallery-card").forEach((card) => {
    card.addEventListener("click", () => {
      const idx = Number(card.getAttribute("data-g-idx"));
      const item = appState.gallery[idx];
      if (!item) return;
      document.getElementById("lightbox-img").src = item.image;
      document.getElementById("lightbox-cat").textContent = item.category;
      document.getElementById("lightbox-title").textContent = item.title;
      document.getElementById("lightbox-desc").textContent = item.desc || "";
      document.getElementById("gallery-lightbox")?.classList.add("open");
    });
  });

  startGalleryAutoplay();
}

function startGalleryAutoplay() {
  if (galleryAutoplayTimer) clearInterval(galleryAutoplayTimer);
  galleryAutoplayTimer = setInterval(() => {
    if (galleryAutoplayPaused || !appState.gallery.length) return;
    appState.gallery.push(appState.gallery.shift());
    renderGallery();
  }, 4500);
}

function renderTestimonialSlider() {
  const viewport = document.getElementById("testimonial-slide-viewport");
  const dotsEl = document.getElementById("testi-slide-dots");
  const listEl = document.getElementById("reviews-container");
  if (!viewport || !appState.reviews.length) return;

  if (testiIndex >= appState.reviews.length) testiIndex = 0;
  if (testiIndex < 0) testiIndex = appState.reviews.length - 1;

  const current = appState.reviews[testiIndex];
  const stars = Array.from({ length: 5 }, (_, i) =>
    `<i class="fa-${i < Number(current.rating || 5) ? "solid" : "regular"} fa-star"></i>`
  ).join("");

  viewport.innerHTML = `
    <div class="testi-slide-card">
      <div class="testi-stars">${stars}</div>
      <p class="testi-quote">"${current.comment}"</p>
      <div class="testi-author">
        <strong>${current.name}</strong>
        <span>${current.service} &bull; ${current.date || "Terverifikasi"}</span>
      </div>
    </div>
  `;

  if (dotsEl) {
    dotsEl.innerHTML = appState.reviews.map((_, idx) =>
      `<button type="button" class="testi-dot ${idx === testiIndex ? "active" : ""}" data-t-idx="${idx}" aria-label="Slide ${idx + 1}"></button>`
    ).join("");
    dotsEl.querySelectorAll(".testi-dot").forEach((d) => {
      d.addEventListener("click", () => {
        testiIndex = Number(d.getAttribute("data-t-idx"));
        renderTestimonialSlider();
      });
    });
  }

  if (listEl) {
    listEl.innerHTML = appState.reviews.map((r) => `
      <div class="review-item">
        <div class="review-item-top">
          <strong>${r.name}</strong>
          <span>${r.service}</span>
        </div>
        <p>${r.comment}</p>
        <small>${r.date || ""}</small>
      </div>
    `).join("");
  }
}

/* ================= ASISTEN AI MULTI-BAHASA ================= */
function generateAiReply(userMsg) {
  const q = (userMsg || "").toLowerCase();
  const waAdmin = getPrimaryAdminWhatsApp();

  if (q.includes("dije") || q.includes("tiang") || q.includes("nego") || q.includes("nyemak")) {
    return `Om Swastyastu! Tiang siap membantu di <strong>GEDE BALI Trans</strong>. Nggih, indik harga sewa mobil, motor, utawi paket tour prasida ka-nego manut durasi lan tanggal. Prasida chat langsung ring Admin WA: <a href="https://wa.me/${waAdmin}" target="_blank" rel="noopener">Klik WA Admin</a>.`;
  }
  if (q.includes("english") || q.includes("airport") || q.includes("drop") || q.includes("price") || q.includes("rate")) {
    return `Welcome to <strong>GEDE BALI Trans</strong>! We offer car &amp; motorbike rentals (hourly to monthly), Bali tour packages, and regular office/school shuttle with optional airport/hotel delivery. Chat directly with our admin on WhatsApp: <a href="https://wa.me/${waAdmin}" target="_blank" rel="noopener">WhatsApp Admin</a>.`;
  }
  if (q.includes("ambil") || q.includes("antar") || q.includes("kantor") || q.includes("sekolah")) {
    return `Anda bisa memilih opsi <strong>Antar Unit</strong> saat booking mobil/motor, atau menggunakan <strong>Antar Jemput Kantor &amp; Anak Sekolah</strong> dengan menentukan titik jemput dan titik antar langsung di peta pada kartu layanannya.`;
  }
  return `Terima kasih atas pertanyaannya! Untuk paket tour, rental mobil/motor, maupun antar jemput kantor/sekolah, Anda bisa langsung klik tombol <strong>Booking</strong> pada kartu layanan atau hubungi Admin WhatsApp kami: <a href="https://wa.me/${waAdmin}" target="_blank" rel="noopener">Chat WhatsApp Admin</a>.`;
}

/* ================= MENU ADMIN (DOWNLOAD ORDERAN & NOTIF KALENDER) ================= */
function initAdminPage() {
  const loginView = document.getElementById("admin-login-view");
  const dashView = document.getElementById("admin-dashboard-view");
  if (!loginView || !dashView) return;

  const isAuthed = sessionStorage.getItem("gbt_admin_authed") === "1";
  loginView.style.display = isAuthed ? "none" : "flex";
  dashView.style.display = isAuthed ? "block" : "none";
  document.getElementById("btn-admin-logout").style.display = isAuthed ? "inline-flex" : "none";

  if (isAuthed) {
    renderAdminDashboard();
  }

  document.getElementById("admin-login-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const pin = document.getElementById("admin-pin-input").value.trim();
    if (pin === ADMIN_PIN) {
      sessionStorage.setItem("gbt_admin_authed", "1");
      loginView.style.display = "none";
      dashView.style.display = "block";
      document.getElementById("btn-admin-logout").style.display = "inline-flex";
      renderAdminDashboard();
    } else {
      alert("PIN Admin salah. Default PIN: 1234");
    }
  });

  document.getElementById("btn-admin-logout")?.addEventListener("click", () => {
    sessionStorage.removeItem("gbt_admin_authed");
    location.reload();
  });

  document.getElementById("admin-calendar-notif-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    appState.calendarNotificationConfig = {
      channel: document.getElementById("admin-notif-channel").value,
      adminEmail: document.getElementById("admin-notif-email").value.trim(),
      adminWhatsApp: document.getElementById("admin-notif-wa").value.trim().replace(/[^0-9]/g, ""),
      leadTimeMinutes: Number(document.getElementById("admin-notif-leadtime").value || 1440)
    };
    saveState();
    alert("Pengaturan notifikasi kalender admin (Email / WhatsApp) berhasil disimpan.");
    renderAdminDashboard();
  });

  const exportExcel = () => {
    if (typeof XLSX === "undefined") {
      alert("Library Excel belum termuat.");
      return;
    }
    const rows = (appState.orders || []).map((o) => ({
      "Kode Order": o.id,
      "Tanggal Masuk": o.createdAt,
      "Nama Pelanggan": o.customerName,
      "No. WhatsApp": o.customerPhone,
      "Layanan": o.serviceName,
      "Kategori": getCategoryName(o.categoryId),
      "Jadwal Mulai": o.scheduleStart,
      "Total (Rp)": Number(o.totalAmount || 0),
      "Notif Kalender": o.notifChannel || "whatsapp"
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Semua Orderan");
    XLSX.writeFile(wb, "GEDE_BALI_Trans_Semua_Orderan.xlsx");
  };

  const exportPdf = () => {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert("Library PDF belum termuat.");
      return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFontSize(14);
    doc.text("GEDE BALI Trans - Rekap Semua Data Orderan Masuk", 14, 16);

    const bodyRows = (appState.orders || []).map((o) => [
      o.id,
      o.createdAt,
      o.customerName,
      o.customerPhone,
      o.serviceName,
      o.scheduleStart || "-",
      formatRupiah(o.totalAmount)
    ]);

    if (typeof doc.autoTable === "function") {
      doc.autoTable({
        startY: 22,
        head: [["Kode Order", "Tanggal Masuk", "Pelanggan", "No. WA", "Layanan", "Jadwal Mulai", "Total"]],
        body: bodyRows
      });
    } else {
      doc.setFontSize(10);
      bodyRows.forEach((r, idx) => doc.text(r.join(" | "), 14, 26 + idx * 8));
    }
    doc.save("GEDE_BALI_Trans_Semua_Orderan.pdf");
  };

  document.getElementById("btn-admin-export-excel")?.addEventListener("click", exportExcel);
  document.getElementById("btn-admin-export-excel-2")?.addEventListener("click", exportExcel);
  document.getElementById("btn-admin-export-pdf")?.addEventListener("click", exportPdf);
  document.getElementById("btn-admin-export-pdf-2")?.addEventListener("click", exportPdf);

  document.getElementById("btn-export-datajs")?.addEventListener("click", () => {
    const content = "const DEFAULT_DATA = " + JSON.stringify(appState, null, 2) + ";\n";
    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.js";
    a.click();
    URL.revokeObjectURL(url);
  });
}

function renderAdminDashboard() {
  const cfg = appState.calendarNotificationConfig || DEFAULT_DATA.calendarNotificationConfig;
  document.getElementById("admin-notif-channel").value = cfg.channel || "whatsapp";
  document.getElementById("admin-notif-email").value = cfg.adminEmail || "admin@gedebalitrans.com";
  document.getElementById("admin-notif-wa").value = cfg.adminWhatsApp || "6287830373084";
  document.getElementById("admin-notif-leadtime").value = String(cfg.leadTimeMinutes || 1440);

  const orders = appState.orders || [];
  document.getElementById("admin-orders-count").textContent = String(orders.length);

  const tbody = document.getElementById("admin-orders-tbody");
  if (tbody) {
    tbody.innerHTML = orders.map((o) => {
      const urls = buildCalendarEventUrls(o);
      return `
        <tr>
          <td><strong>${o.id}</strong></td>
          <td>${o.createdAt}</td>
          <td>${o.customerName}<br><small>${o.customerPhone}</small></td>
          <td>${o.serviceName}</td>
          <td>${o.scheduleStart || "-"}</td>
          <td><strong>${formatRupiah(o.totalAmount)}</strong></td>
          <td>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <a href="${urls.waNotifUrl}" target="_blank" rel="noopener" class="btn btn-wa btn-sm"><i class="fa-brands fa-whatsapp"></i> Notif WA</a>
              <a href="${urls.mailtoUrl}" class="btn btn-outline-light btn-sm"><i class="fa-solid fa-envelope"></i> Notif Email</a>
              <a href="${urls.gcalUrl}" target="_blank" rel="noopener" class="btn btn-outline-gold btn-sm"><i class="fa-solid fa-calendar-plus"></i> Kalender</a>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  const itemsList = document.getElementById("admin-items-list");
  if (itemsList) {
    itemsList.innerHTML = (appState.items || []).map((item) => `
      <div class="admin-item-row">
        <div>
          <strong>${item.name}</strong>
          <small style="display:block; color:#94a3b8;">${getCategoryName(item.categoryId)} &bull; Tarif Dasar: ${formatRupiah(item.basePrice)}</small>
        </div>
        <span class="badge-verified">Aktif</span>
      </div>
    `).join("");
  }
}

/* ================= INISIALISASI ================= */
function bootstrapApp() {
  if (document.getElementById("admin-login-view")) {
    initAdminPage();
    return;
  }

  if (typeof isSupabaseConfigured === "function" && isSupabaseConfigured()) {
    const pill = document.getElementById("admin-db-status-pill");
    if (pill) pill.textContent = "Supabase Terhubung";
    pullRemoteDataFromSupabase();
  }
  renderCategoryDropdown();
  renderServicesCatalog();
  renderPortfolio();
  renderGallery();
  renderTestimonialSlider();

  const statsEl = document.getElementById("stat-visitors");
  if (statsEl) {
    appState.stats.visitors = Number(appState.stats.visitors || 12480) + 1;
    saveState();
    statsEl.textContent = Number(appState.stats.visitors).toLocaleString("id-ID");
    document.getElementById("stat-today").textContent = Number(appState.stats.today || 148).toLocaleString("id-ID");
    document.getElementById("stat-bookings").textContent = Number(appState.stats.bookings || 3290).toLocaleString("id-ID") + "+";
  }

  document.getElementById("dropdown-btn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    document.getElementById("service-dropdown")?.classList.toggle("open");
  });
  document.addEventListener("click", () => {
    document.getElementById("service-dropdown")?.classList.remove("open");
  });

  document.querySelectorAll("#catalog-filter-chips .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      activeCategoryFilter = chip.getAttribute("data-filter-cat");
      syncFilterChips();
      renderServicesCatalog();
    });
  });

  document.getElementById("catalog-search-input")?.addEventListener("input", (e) => {
    catalogSearchQuery = e.target.value;
    renderServicesCatalog();
  });

  document.getElementById("catalog-sort-select")?.addEventListener("change", (e) => {
    catalogSortMode = e.target.value;
    renderServicesCatalog();
  });


  document.getElementById("close-wa-selector")?.addEventListener("click", () => {
    document.getElementById("wa-selector-modal")?.classList.remove("open");
  });
  document.getElementById("close-booking-modal")?.addEventListener("click", () => {
    document.getElementById("booking-modal")?.classList.remove("open");
  });
  document.getElementById("modal-prev-img")?.addEventListener("click", () => {
    modalPhotoIndex -= 1;
    renderModalGallery();
  });
  document.getElementById("modal-next-img")?.addEventListener("click", () => {
    modalPhotoIndex += 1;
    renderModalGallery();
  });

  ["book-unit", "book-start", "book-end", "tour-pax", "book-delivery"].forEach((id) => {
    document.getElementById(id)?.addEventListener("change", () => {
      if (id === "book-delivery") {
        document.getElementById("delivery-address-wrap").style.display =
          document.getElementById("book-delivery").checked ? "block" : "none";
      }
      recalculateBookingPrice();
    });
  });

  document.getElementById("mode-pickup")?.addEventListener("click", () => {
    mapSelectionMode = "pickup";
    document.getElementById("mode-pickup").classList.add("active");
    document.getElementById("mode-dropoff").classList.remove("active");
  });
  document.getElementById("mode-dropoff")?.addEventListener("click", () => {
    mapSelectionMode = "dropoff";
    document.getElementById("mode-dropoff").classList.add("active");
    document.getElementById("mode-pickup").classList.remove("active");
  });

  document.getElementById("booking-form")?.addEventListener("submit", handleBookingSubmit);

  document.getElementById("btn-prev-testi")?.addEventListener("click", () => {
    testiIndex -= 1;
    renderTestimonialSlider();
  });
  document.getElementById("btn-next-testi")?.addEventListener("click", () => {
    testiIndex += 1;
    renderTestimonialSlider();
  });

  document.getElementById("review-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const newRev = {
      name: document.getElementById("rev-name").value.trim(),
      service: document.getElementById("rev-service").value,
      rating: Number(document.getElementById("rev-rating").value || 5),
      comment: document.getElementById("rev-comment").value.trim(),
      date: "Hari ini"
    };
    appState.reviews.unshift(newRev);
    saveState();
    testiIndex = 0;
    renderTestimonialSlider();
    e.target.reset();
  });


  // Handler navigasi halaman & bagian Tentang Kami
  document.querySelectorAll("[data-view-trigger], .nav-link-item").forEach((el) => {
    el.addEventListener("click", (e) => {
      const targetView = el.getAttribute("data-view-trigger") || el.getAttribute("data-view");
      const aboutSec = document.getElementById("tentang-kami");
      if (targetView === "about" && aboutSec) {
        e.preventDefault();
        aboutSec.style.display = "block";
        aboutSec.scrollIntoView({ behavior: "smooth" });
      }
      document.querySelectorAll(".nav-link-item").forEach((nav) => {
        nav.classList.toggle("active", nav.getAttribute("data-view") === targetView);
      });
    });
  });

  document.getElementById("btn-close-about")?.addEventListener("click", () => {
    const aboutSec = document.getElementById("tentang-kami");
    if (aboutSec) aboutSec.style.display = "none";
  });

  // Pastikan tombol-tombol card booking tetap berfungsi lewat event delegation sebagai cadangan
  document.getElementById("services-grid")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-card-booking");
    if (!btn) return;
    const id = btn.getAttribute("data-book-id");
    const found = appState.items.find((x) => x.id === id);
    if (found) openBookingModal(found);
  });

  document.getElementById("btn-konsultasi-gratis")?.addEventListener("click", () => {
    const waAdmin = getPrimaryAdminWhatsApp();
    window.open(`https://wa.me/${waAdmin}?text=${encodeURIComponent("Halo Admin GEDE BALI Trans, saya ingin konsultasi layanan.")}`, "_blank", "noopener,noreferrer");
  });

  document.getElementById("close-lightbox")?.addEventListener("click", () => {
    document.getElementById("gallery-lightbox")?.classList.remove("open");
  });

  document.getElementById("btn-toggle-gallery-autoplay")?.addEventListener("click", (e) => {
    galleryAutoplayPaused = !galleryAutoplayPaused;
    e.currentTarget.innerHTML = galleryAutoplayPaused
      ? `<i class="fa-solid fa-play"></i> Lanjutkan Rotasi`
      : `<i class="fa-solid fa-pause"></i> Jeda Rotasi`;
  });

  document.getElementById("btn-shuffle-gallery")?.addEventListener("click", () => {
    appState.gallery.sort(() => Math.random() - 0.5);
    renderGallery();
  });

  const aiDrawer = document.getElementById("ai-concierge-drawer");
  document.getElementById("btn-open-ai-concierge")?.addEventListener("click", () => {
    aiDrawer?.classList.toggle("open");
  });
  document.getElementById("btn-close-ai-concierge")?.addEventListener("click", () => {
    aiDrawer?.classList.remove("open");
  });

  const appendAiMsg = (text, sender) => {
    const box = document.getElementById("ai-chat-messages");
    if (!box) return;
    const div = document.createElement("div");
    div.className = `ai-msg ai-msg-${sender}`;
    div.innerHTML = `<p>${text}</p>`;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  };

  document.querySelectorAll(".ai-chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prompt = btn.getAttribute("data-ai-prompt");
      appendAiMsg(prompt, "user");
      setTimeout(() => appendAiMsg(generateAiReply(prompt), "bot"), 250);
    });
  });

  document.getElementById("ai-chat-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("ai-chat-input");
    const msg = input.value.trim();
    if (!msg) return;
    appendAiMsg(msg, "user");
    input.value = "";
    setTimeout(() => appendAiMsg(generateAiReply(msg), "bot"), 250);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrapApp);
} else {
  bootstrapApp();
}
