// =========================================================================
// CORE ENGINE GEDE BALI TRANS (TERINTEGRASI SUPABASE CLOUD + LOCAL FALLBACK)
// =========================================================================

const DEFAULT_DATA = {
  settings: {
    brandName: GBT_CONFIG.brand.name,
    tagline: GBT_CONFIG.brand.tagline,
    logoUrl: GBT_CONFIG.brand.logoUrl,
    heroBgImage: GBT_CONFIG.brand.heroBgImage,
    address: GBT_CONFIG.brand.address,
    email: GBT_CONFIG.brand.email
  },
  categories: [
    "Paket Tour",
    "Rental Mobil",
    "Rental Motor",
    "Antar Jemput Kantor/Sekolah"
  ],
  deliveryZones: [
    { id: "z1", name: "Bandara Ngurah Rai (DPS)", fee: 50000 },
    { id: "z2", name: "Kuta / Seminyak / Legian", fee: 75000 },
    { id: "z3", name: "Denpasar / Sanur", fee: 75000 },
    { id: "z4", name: "Canggu / Nusa Dua / Jimbaran", fee: 100000 },
    { id: "z5", name: "Ubud / Gianyar", fee: 150000 }
  ],
  services: [
    {
      id: "srv1",
      title: "Paket Tour Bali 3D2N (Nusa Penida & Ubud)",
      category: "Paket Tour",
      priceDaily: 1500000,
      priceWeekly: 4200000,
      priceMonthly: 15000000,
      unitLabel: "pax / hari",
      specs: "Mobil Private + Driver + BBM + Tiket Fastboat & Wisata",
      popular: true,
      active: true,
      photos: [
        "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=800&q=80"
      ]
    },
    {
      id: "srv2",
      title: "Toyota Innova Reborn (Diesel AT/MT)",
      category: "Rental Mobil",
      priceDaily: 750000,
      priceWeekly: 4800000,
      priceMonthly: 16500000,
      unitLabel: "Hari",
      specs: "7 Kursi • AC Double Blower • Bisa Lepas Kunci / +Driver",
      popular: true,
      active: true,
      photos: [
        "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=800&q=80"
      ]
    },
    {
      id: "srv3",
      title: "Toyota Avanza Facelift / Veloz",
      category: "Rental Mobil",
      priceDaily: 350000,
      priceWeekly: 2200000,
      priceMonthly: 7500000,
      unitLabel: "Hari",
      specs: "7 Kursi • Irit BBM • Nyaman Keluarga & Wisata",
      popular: true,
      active: true,
      photos: [
        "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80"
      ]
    },
    {
      id: "srv4",
      title: "Toyota HiAce Commuter / Premio VIP",
      category: "Rental Mobil",
      priceDaily: 1100000,
      priceWeekly: 7000000,
      priceMonthly: 24000000,
      unitLabel: "Hari",
      specs: "14 Kursi • Rombongan & Event • Termasuk Driver + BBM",
      popular: true,
      active: true,
      photos: [
        "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80"
      ]
    },
    {
      id: "srv5",
      title: "Yamaha NMAX 155 / Honda PCX 160",
      category: "Rental Motor",
      priceDaily: 120000,
      priceWeekly: 750000,
      priceMonthly: 2400000,
      unitLabel: "Hari",
      specs: "2 Helm SNI • Jas Hujan • Phone Holder • Unit Tahun Muda",
      popular: true,
      active: true,
      photos: [
        "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80"
      ]
    },
    {
      id: "srv6",
      title: "Langganan Antar Jemput Kantor & Sekolah",
      category: "Antar Jemput Kantor/Sekolah",
      priceDaily: 150000,
      priceWeekly: 850000,
      priceMonthly: 2800000,
      unitLabel: "Hari / Paket",
      specs: "Area Badung & Denpasar • Tepat Waktu • Driver Tetap & Ramah",
      popular: false,
      active: true,
      photos: [
        "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=800&q=80"
      ]
    }
  ],
  testimonials: [
    {
      id: "t1",
      name: "Budi Santoso & Keluarga",
      origin: "Jakarta",
      rating: 5,
      message: "Pelayanan luar biasa! Mobil bersih wangi, driver sangat tepat waktu dan paham rute wisata Bali.",
      photo: "https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=600&q=80",
      approved: true
    },
    {
      id: "t2",
      name: "Sarah Wilson",
      origin: "Melbourne, Australia",
      rating: 5,
      message: "Best car rental & Nusa Penida tour in Bali! Super smooth airport delivery and very friendly driver.",
      photo: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80",
      approved: true
    },
    {
      id: "t3",
      name: "I Wayan Sudarma",
      origin: "Denpasar, Bali",
      rating: 5,
      message: "Langganan antar jemput anak sekolah di area Badung-Denpasar. Sangat amanah dan tepat waktu.",
      photo: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
      approved: true
    },
    {
      id: "t4",
      name: "Kenji Takahashi",
      origin: "Tokyo, Japan",
      rating: 5,
      message: "Toyota Innova Reborn was spotless. Easy booking via WhatsApp and transparent pricing.",
      photo: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=600&q=80",
      approved: true
    },
    {
      id: "t5",
      name: "Putri Maharani",
      origin: "Surabaya",
      rating: 5,
      message: "Sewa NMAX diantar langsung ke hotel Kuta, proses cepat tanpa ribet. Pasti repeat order!",
      photo: "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=600&q=80",
      approved: true
    }
  ],
  gallery: [
    { id: "g1", type: "Galery", title: "Armada Siap Jalan Bandara Ngurah Rai", img: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80" },
    { id: "g2", type: "Galery", title: "Wisata Kelingking Beach Nusa Penida", img: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80" },
    { id: "g3", type: "Portofolio", title: "Event Transport VIP Summit Bali", img: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=800&q=80" },
    { id: "g4", type: "Portofolio", title: "Kerjasama Shuttle Karyawan Hotel Badung", img: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=800&q=80" }
  ],
  waAdmins: GBT_CONFIG.whatsapp.admins,
  orders: []
};

function getStore() {
  try {
    const saved = localStorage.getItem("GBT_STORE_V1");
    if (!saved) {
      localStorage.setItem("GBT_STORE_V1", JSON.stringify(DEFAULT_DATA));
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
    const parsed = JSON.parse(saved);
    return {
      ...JSON.parse(JSON.stringify(DEFAULT_DATA)),
      ...parsed,
      settings: { ...DEFAULT_DATA.settings, ...(parsed.settings || {}) },
      services: Array.isArray(parsed.services) && parsed.services.length ? parsed.services : DEFAULT_DATA.services,
      testimonials: Array.isArray(parsed.testimonials) && parsed.testimonials.length ? parsed.testimonials : DEFAULT_DATA.testimonials,
      categories: Array.isArray(parsed.categories) && parsed.categories.length ? parsed.categories : DEFAULT_DATA.categories,
      deliveryZones: Array.isArray(parsed.deliveryZones) && parsed.deliveryZones.length ? parsed.deliveryZones : DEFAULT_DATA.deliveryZones,
      waAdmins: Array.isArray(parsed.waAdmins) && parsed.waAdmins.length ? parsed.waAdmins : DEFAULT_DATA.waAdmins,
      orders: Array.isArray(parsed.orders) ? parsed.orders : []
    };
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
}

function saveStore(data) {
  try {
    localStorage.setItem("GBT_STORE_V1", JSON.stringify(data));
  } catch (e) {
    console.warn("LocalStorage full/blocked:", e);
  }
}

function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

function applyGlobalBranding() {
  const store = getStore();
  const s = store.settings;

  document.querySelectorAll(".js-logo").forEach(el => {
    el.src = s.logoUrl || "assets/logo.png";
  });
  document.querySelectorAll(".js-tagline").forEach(el => {
    el.textContent = s.tagline;
  });
  document.querySelectorAll(".js-address").forEach(el => {
    el.textContent = s.address;
  });
  document.querySelectorAll(".js-email").forEach(el => {
    el.textContent = s.email;
  });

  const heroEl = document.getElementById("heroSection");
  if (heroEl) {
    if (s.heroBgImage && s.heroBgImage.trim() !== "") {
      heroEl.style.backgroundImage = "url('" + s.heroBgImage + "')";
    } else {
      heroEl.style.backgroundImage = "";
    }
  }

  const activeWa = (store.waAdmins || []).find(a => a.active);
  const topWaBtn = document.getElementById("topWaBtn");
  if (topWaBtn && activeWa) {
    topWaBtn.href = "https://wa.me/" + activeWa.phone + "?text=" + encodeURIComponent("Halo Gede Bali Trans, saya ingin tanya informasi layanan.");
  }
}

class SmoothCoverflow {
  constructor(stageId, dotsId, prevBtnId, nextBtnId, intervalMs) {
    this.stage = document.getElementById(stageId);
    this.dotsContainer = document.getElementById(dotsId);
    this.prevBtn = document.getElementById(prevBtnId);
    this.nextBtn = document.getElementById(nextBtnId);
    this.intervalMs = intervalMs || 3400;
    this.currentIndex = 0;
    this.timer = null;
  }

  init() {
    if (!this.stage) return;
    this.slides = Array.from(this.stage.querySelectorAll(".cf-slide"));
    if (this.slides.length === 0) return;

    this.renderDots();
    this.updatePositions();
    this.bindEvents();
    this.startAutoPlay();
  }

  renderDots() {
    if (!this.dotsContainer) return;
    this.dotsContainer.innerHTML = this.slides.map((_, idx) =>
      '<span class="cf-dot ' + (idx === this.currentIndex ? "active" : "") + '" data-idx="' + idx + '"></span>'
    ).join("");

    this.dotsContainer.querySelectorAll(".cf-dot").forEach(dot => {
      dot.addEventListener("click", () => this.goTo(parseInt(dot.dataset.idx, 10)));
    });
  }

  updatePositions() {
    const total = this.slides.length;
    this.slides.forEach((slide, i) => {
      slide.classList.remove("pos-center", "pos-left-1", "pos-right-1", "pos-left-2", "pos-right-2", "pos-hidden");
      let diff = (i - this.currentIndex + total) % total;
      if (diff > total / 2) diff -= total;

      if (diff === 0) slide.classList.add("pos-center");
      else if (diff === -1) slide.classList.add("pos-left-1");
      else if (diff === 1) slide.classList.add("pos-right-1");
      else if (diff === -2) slide.classList.add("pos-left-2");
      else if (diff === 2) slide.classList.add("pos-right-2");
      else slide.classList.add("pos-hidden");
    });

    if (this.dotsContainer) {
      this.dotsContainer.querySelectorAll(".cf-dot").forEach((d, idx) => {
        d.classList.toggle("active", idx === this.currentIndex);
      });
    }
  }

  goTo(index) {
    const total = this.slides.length;
    this.currentIndex = (index + total) % total;
    this.updatePositions();
  }

  next() { this.goTo(this.currentIndex + 1); }
  prev() { this.goTo(this.currentIndex - 1); }

  startAutoPlay() {
    this.stopAutoPlay();
    this.timer = setInterval(() => this.next(), this.intervalMs);
  }

  stopAutoPlay() {
    if (this.timer) clearInterval(this.timer);
  }

  bindEvents() {
    if (this.prevBtn) this.prevBtn.onclick = () => { this.prev(); this.startAutoPlay(); };
    if (this.nextBtn) this.nextBtn.onclick = () => { this.next(); this.startAutoPlay(); };

    this.slides.forEach((slide, idx) => {
      slide.addEventListener("click", (e) => {
        if (idx !== this.currentIndex && !e.target.closest("button")) {
          this.goTo(idx);
          this.startAutoPlay();
        }
      });
    });

    this.stage.addEventListener("mouseenter", () => this.stopAutoPlay());
    this.stage.addEventListener("mouseleave", () => this.startAutoPlay());
  }
}

let activeCategory = "ALL";
let popularCoverflow = null;
let testiCoverflow = null;

function renderHomeServices() {
  const store = getStore();
  const activeServices = store.services.filter(s => s.active);

  const tabsEl = document.getElementById("categoryTabs");
  if (tabsEl) {
    let html = '<button class="cat-tab ' + (activeCategory === "ALL" ? "active" : "") + '" onclick="filterCategory(\'ALL\')">Semua Layanan</button>';
    store.categories.forEach(cat => {
      html += '<button class="cat-tab ' + (activeCategory === cat ? "active" : "") + '" onclick="filterCategory(\'' + cat + '\')">' + cat + "</button>";
    });
    tabsEl.innerHTML = html;
  }

  const popStage = document.getElementById("popularStage");
  if (popStage) {
    if (popularCoverflow) popularCoverflow.stopAutoPlay();
    const popularItems = activeServices.filter(s => s.popular);
    const listToUse = popularItems.length >= 3 ? popularItems : activeServices;
    popStage.innerHTML = listToUse.map(srv => `
      <div class="cf-slide">
        <img class="cf-img" src="${(srv.photos && srv.photos[0]) || ""}" alt="${srv.title}">
        <div class="cf-body">
          <span class="cf-badge">POPULER • ${srv.category}</span>
          <h4>${srv.title}</h4>
          <p style="font-size:0.82rem; color:#cbd5e1; margin-bottom:8px;">${srv.specs}</p>
          <div class="cf-price">${formatRupiah(srv.priceDaily)} <span style="font-size:0.78rem; color:#9ca3af;">/ ${srv.unitLabel}</span></div>
          <button class="btn-book-wa" onclick="openBookingModal('${srv.id}')">Hitung & Pesan WhatsApp</button>
        </div>
      </div>
    `).join("");

    popularCoverflow = new SmoothCoverflow("popularStage", "popularDots", "popPrev", "popNext", 3200);
    popularCoverflow.init();
  }

  const gridEl = document.getElementById("servicesGrid");
  if (gridEl) {
    const filtered = activeCategory === "ALL"
      ? activeServices
      : activeServices.filter(s => s.category === activeCategory);

    gridEl.innerHTML = filtered.map(srv => `
      <div class="service-card">
        <div class="card-img-wrap">
          <img src="${(srv.photos && srv.photos[0]) || ""}" alt="${srv.title}">
          ${srv.photos && srv.photos.length > 1 ? '<span class="photo-count-badge">' + srv.photos.length + " Foto</span>" : ""}
        </div>
        <div class="card-content">
          <div>
            <div class="card-cat">${srv.category}</div>
            <h4 class="card-title">${srv.title}</h4>
            <p class="card-specs">${srv.specs}</p>
          </div>
          <div>
            <div class="card-price-row">
              <span class="price-unit">Mulai dari</span>
              <div>
                <span class="price-val">${formatRupiah(srv.priceDaily)}</span>
                <span class="price-unit">/ ${srv.unitLabel}</span>
              </div>
            </div>
            <button class="btn-book-wa" onclick="openBookingModal('${srv.id}')">Pesan Sekarang</button>
          </div>
        </div>
      </div>
    `).join("");
  }
}

function filterCategory(cat) {
  activeCategory = cat;
  renderHomeServices();
}

function renderTestimonialsShowcase() {
  const store = getStore();
  const stage = document.getElementById("testiStage");
  if (!stage) return;

  if (testiCoverflow) testiCoverflow.stopAutoPlay();
  const approvedList = store.testimonials.filter(t => t.approved);
  stage.innerHTML = approvedList.map(t => `
    <div class="cf-slide testi-slide-card">
      ${t.photo ? '<img class="testi-trip-photo" src="' + t.photo + '" alt="Foto ' + t.name + '">' : ""}
      <div class="testi-stars">${"★".repeat(t.rating || 5)}</div>
      <p class="testi-quote">"${t.message}"</p>
      <h4 style="font-size:1rem; font-weight:800;">${t.name}</h4>
      <span style="font-size:0.78rem; color:#fca5a5;">${t.origin || "Customer Bali"}</span>
    </div>
  `).join("");

  testiCoverflow = new SmoothCoverflow("testiStage", "testiDots", "testiPrev", "testiNext", 3800);
  testiCoverflow.init();
}

async function handleTestiSubmit(e) {
  e.preventDefault();
  const submitBtn = e.target.querySelector("button[type='submit']");
  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Mengirim..."; }

  const name = document.getElementById("testiName").value.trim();
  const origin = document.getElementById("testiOrigin").value.trim();
  const rating = parseInt(document.getElementById("testiRating").value, 10);
  const message = document.getElementById("testiMessage").value.trim();
  const fileInput = document.getElementById("testiPhotoInput");
  const photoFile = (fileInput && fileInput.files && fileInput.files[0]) ? fileInput.files[0] : null;

  const isCloud = (typeof GBT_SUPABASE !== "undefined" && GBT_SUPABASE.hasCredentials());
  const newTesti = {
    id: "t_" + Date.now(),
    name,
    origin: origin || "Pelanggan Gede Bali Trans",
    rating,
    message,
    photo: photoFile || "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80",
    approved: !isCloud
  };

  if (isCloud) {
    await GBT_SUPABASE.submitPublicTestimonial(newTesti);
    e.target.reset();
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Kirim Testimoni ke Showcase"; }
    alert("Terima kasih! Testimoni & foto Anda terkirim ke server dan akan tampil setelah disetujui Admin.");
    return;
  }

  if (photoFile) {
    newTesti.photo = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => resolve(ev.target.result);
      reader.readAsDataURL(photoFile);
    });
  }
  const store = getStore();
  store.testimonials.unshift(newTesti);
  saveStore(store);
  e.target.reset();
  if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Kirim Testimoni ke Showcase"; }
  renderTestimonialsShowcase();
  alert("Terima kasih! Testimoni & foto Anda berhasil ditambahkan ke Showcase.");
}

let selectedService = null;
let selectedDurationType = "daily";

function openBookingModal(serviceId) {
  const store = getStore();
  selectedService = store.services.find(s => s.id === serviceId);
  if (!selectedService) return;

  document.getElementById("modalSrvTitle").textContent = selectedService.title;
  document.getElementById("modalSrvSpecs").textContent = selectedService.specs;
  document.getElementById("modalSrvImg").src = (selectedService.photos && selectedService.photos[0]) || "";

  const zoneSelect = document.getElementById("deliveryZoneSelect");
  zoneSelect.innerHTML = store.deliveryZones.map(z =>
    '<option value="' + z.fee + '">' + z.name + " (+" + formatRupiah(z.fee) + ")</option>"
  ).join("");

  const adminSelect = document.getElementById("waAdminSelect");
  const activeAdmins = store.waAdmins.filter(a => a.active);
  adminSelect.innerHTML = activeAdmins.map(a =>
    '<option value="' + a.phone + '">' + a.name + " (" + a.phone + ")</option>"
  ).join("");

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextDay = new Date();
  nextDay.setDate(nextDay.getDate() + 2);

  document.getElementById("startDate").value = tomorrow.toISOString().split("T")[0];
  document.getElementById("endDate").value = nextDay.toISOString().split("T")[0];

  setDurationType("daily");
  document.getElementById("bookingModal").classList.add("open");
}

function closeBookingModal() {
  document.getElementById("bookingModal").classList.remove("open");
}

function setDurationType(type) {
  selectedDurationType = type;
  document.querySelectorAll(".dur-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.type === type);
  });
  calculateTotal();
}

function calculateTotal() {
  if (!selectedService) return;

  const startStr = document.getElementById("startDate").value;
  const endStr = document.getElementById("endDate").value;
  let days = 1;

  if (startStr && endStr) {
    const d1 = new Date(startStr);
    const d2 = new Date(endStr);
    days = Math.max(1, Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24)));
  }

  let baseSubtotal = 0;
  let durationLabel = "";

  if (selectedDurationType === "daily") {
    baseSubtotal = selectedService.priceDaily * days;
    durationLabel = days + " Hari (" + formatRupiah(selectedService.priceDaily) + "/hari)";
  } else if (selectedDurationType === "weekly") {
    const weeks = Math.max(1, Math.ceil(days / 7));
    baseSubtotal = (selectedService.priceWeekly || selectedService.priceDaily * 6) * weeks;
    durationLabel = weeks + " Minggu (" + days + " Hari)";
  } else if (selectedDurationType === "monthly") {
    const months = Math.max(1, Math.ceil(days / 30));
    baseSubtotal = (selectedService.priceMonthly || selectedService.priceDaily * 25) * months;
    durationLabel = months + " Bulan (" + days + " Hari)";
  }

  const isDelivery = document.getElementById("deliveryToggle").checked;
  const zoneWrapper = document.getElementById("deliveryZoneWrapper");
  zoneWrapper.style.display = isDelivery ? "block" : "none";

  const deliveryFee = isDelivery ? parseInt(document.getElementById("deliveryZoneSelect").value || 0, 10) : 0;
  const grandTotal = baseSubtotal + deliveryFee;

  document.getElementById("sumDurationText").textContent = durationLabel;
  document.getElementById("sumBasePrice").textContent = formatRupiah(baseSubtotal);
  document.getElementById("sumDeliveryFee").textContent = formatRupiah(deliveryFee);
  document.getElementById("sumGrandTotal").textContent = formatRupiah(grandTotal);

  return { startStr, endStr, durationLabel, baseSubtotal, deliveryFee, grandTotal, isDelivery };
}

async function submitBookingToWhatsApp() {
  const calc = calculateTotal();
  if (!calc || !selectedService) return;

  const custName = document.getElementById("custName").value.trim() || "Calon Pelanggan";
  const custPhone = document.getElementById("custPhone").value.trim() || "-";
  const adminPhone = document.getElementById("waAdminSelect").value;
  const zoneSelect = document.getElementById("deliveryZoneSelect");
  const deliveryZoneText = calc.isDelivery ? zoneSelect.options[zoneSelect.selectedIndex].text : "Ambil di Pool / Tanpa Antar";

  const store = getStore();
  const newOrder = {
    id: "ORD-" + Date.now(),
    customerName: custName,
    customerPhone: custPhone,
    serviceName: selectedService.title,
    startDate: calc.startStr,
    endDate: calc.endStr,
    duration: calc.durationLabel,
    deliveryOption: deliveryZoneText,
    totalPrice: formatRupiah(calc.grandTotal),
    remindedH1: false,
    createdAt: new Date().toISOString()
  };

  store.orders.unshift(newOrder);
  saveStore(store);

  if (typeof GBT_SUPABASE !== "undefined" && GBT_SUPABASE.hasCredentials()) {
    await GBT_SUPABASE.insertOrder(newOrder);
  }

  triggerEmailNotification(newOrder);

  const waText = `Om Swastiastu / Halo *GEDE BALI TRANS*, saya ingin memesan layanan berikut:

*Nama:* ${custName}
*No. HP/WA:* ${custPhone}
*Layanan:* ${selectedService.title}
*Tanggal:* ${calc.startStr} s/d ${calc.endStr}
*Paket Durasi:* ${calc.durationLabel}
*Opsi Antar Jemput:* ${deliveryZoneText}
*Estimasi Total:* *${formatRupiah(calc.grandTotal)}*

Mohon konfirmasi ketersediaannya. Terima kasih!`;

  window.open("https://wa.me/" + adminPhone + "?text=" + encodeURIComponent(waText), "_blank");
  closeBookingModal();
}

async function triggerEmailNotification(orderData) {
  if (!GBT_CONFIG.emailNotification.enabled || GBT_CONFIG.emailNotification.publicKey.includes("ISI_")) return;
  try {
    await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: GBT_CONFIG.emailNotification.serviceId,
        template_id: GBT_CONFIG.emailNotification.templateIdBooking,
        user_id: GBT_CONFIG.emailNotification.publicKey,
        template_params: {
          to_email: GBT_CONFIG.emailNotification.adminEmailTarget,
          customer_name: orderData.customerName,
          service_name: orderData.serviceName,
          start_date: orderData.startDate,
          total_price: orderData.totalPrice
        }
      })
    });
  } catch (err) {
    console.warn("Email notification skip:", err);
  }
}

function checkH1Reminders() {
  if (!GBT_CONFIG.reminderH1.enabled) return;
  const store = getStore();
  const now = new Date();
  let updated = false;

  store.orders.forEach(ord => {
    if (ord.remindedH1 || !ord.startDate) return;
    const start = new Date(ord.startDate + "T08:00:00");
    const diffHours = (start - now) / (1000 * 60 * 60);

    if (diffHours > 0 && diffHours <= GBT_CONFIG.reminderH1.hoursBefore) {
      ord.remindedH1 = true;
      updated = true;
    }
  });

  if (updated) saveStore(store);
}

// =========================================================================
// BLI GEDE AI MEMORY & 5W+1H CONTEXT RECORDER (PERSISTENT + SESSION)
// =========================================================================

const AI_MEMORY_KEY = "GBT_AI_MEMORY_V1";
let aiChatHistory = [];
let aiContextMemory = loadAIMemory();

function loadAIMemory() {
  const defaultMem = {
    what: [],
    who: [],
    where: [],
    when: [],
    why: [],
    how: [],
    language: "id"
  };
  try {
    const raw = sessionStorage.getItem(AI_MEMORY_KEY) || localStorage.getItem(AI_MEMORY_KEY);
    if (!raw) return defaultMem;
    const parsed = JSON.parse(raw);
    return {
      what: Array.isArray(parsed.what) ? parsed.what : [],
      who: Array.isArray(parsed.who) ? parsed.who : [],
      where: Array.isArray(parsed.where) ? parsed.where : [],
      when: Array.isArray(parsed.when) ? parsed.when : [],
      why: Array.isArray(parsed.why) ? parsed.why : [],
      how: Array.isArray(parsed.how) ? parsed.how : [],
      language: parsed.language || "id"
    };
  } catch (e) {
    return defaultMem;
  }
}

function saveAIMemory() {
  try {
    const serialized = JSON.stringify(aiContextMemory);
    sessionStorage.setItem(AI_MEMORY_KEY, serialized);
    localStorage.setItem(AI_MEMORY_KEY, serialized);
  } catch (e) {
    // ignore storage quota errors
  }
}

function detectLanguageMode(text) {
  const lower = String(text || "").toLowerCase();
  const baliHits = (lower.match(/\b(om swastiastu|swastiastu|dados|nego|kuda|napi|wenten|kenken|tiang|semeton|rahina|melali|raris|dija|ngiring|suksma)\b/g) || []).length;
  const enHits = (lower.match(/\b(hello|hi|hey|price|rent|car|motor|bike|tour|airport|how much|where|address|location|book|booking|driver)\b/g) || []).length;
  if (baliHits > 0 && baliHits >= enHits) return "bali";
  if (enHits > 0 && enHits > baliHits) return "en";
  return "id";
}

function pushUniqueMemory(arr, value, maxLen = 6) {
  if (!value) return;
  const clean = String(value).trim();
  if (!clean) return;
  const idx = arr.findIndex(item => item.toLowerCase() === clean.toLowerCase());
  if (idx !== -1) arr.splice(idx, 1);
  arr.push(clean);
  if (arr.length > maxLen) arr.splice(0, arr.length - maxLen);
}

function record5W1HContext(text, store) {
  const raw = String(text || "").trim();
  const lower = raw.toLowerCase();
  if (!raw) return;

  aiContextMemory.language = detectLanguageMode(raw);

  // WHAT: Layanan & unit
  (store.services || []).forEach(srv => {
    const shortName = srv.title.split("(")[0].trim().toLowerCase();
    if (lower.includes(shortName) || lower.includes(srv.category.toLowerCase())) {
      pushUniqueMemory(aiContextMemory.what, srv.title);
    }
  });
  if (/\b(mobil|car|avanza|innova|hiace|veloz)\b/i.test(lower)) pushUniqueMemory(aiContextMemory.what, "Rental Mobil");
  if (/\b(motor|scooter|bike|nmax|pcx)\b/i.test(lower)) pushUniqueMemory(aiContextMemory.what, "Rental Motor");
  if (/\b(tour|wisata|nusa penida|ubud|kelingking|tanah lot)\b/i.test(lower)) pushUniqueMemory(aiContextMemory.what, "Paket Tour Bali");
  if (/\b(antar jemput|shuttle|kantor|sekolah)\b/i.test(lower)) pushUniqueMemory(aiContextMemory.what, "Antar Jemput Kantor/Sekolah");

  // WHO: Siapa / nama / rombongan / peran
  const nameMatch = raw.match(/\b(?:nama saya|saya|aku|tiang|my name is|i am|i'm)\s+([A-Z][a-zA-Z]{1,20}(?:\s+[A-Z][a-zA-Z]{1,20})?)\b/);
  if (nameMatch && !/^(mau|ingin|cari|butuh|tanya|sewa|ke|di|dari)$/i.test(nameMatch[1])) {
    pushUniqueMemory(aiContextMemory.who, "Nama: " + nameMatch[1]);
  }
  const peopleMatch = raw.match(/\b(\d+\s*(orang|pax|org|anak|keluarga|tamu|rombongan|people|guests))\b/i);
  if (peopleMatch) pushUniqueMemory(aiContextMemory.who, peopleMatch[1]);
  if (/\b(keluarga|family)\b/i.test(lower)) pushUniqueMemory(aiContextMemory.who, "Keluarga");
  if (/\b(kantor|perusahaan|office|karyawan)\b/i.test(lower)) pushUniqueMemory(aiContextMemory.who, "Kantor/Perusahaan");
  if (/\b(sekolah|siswa|murid|school)\b/i.test(lower)) pushUniqueMemory(aiContextMemory.who, "Sekolah/Siswa");
  if (/\b(lepas kunci|self drive|dengan driver|pakai supir|driver)\b/i.test(lower)) {
    pushUniqueMemory(aiContextMemory.who, /\b(lepas kunci|self drive)\b/i.test(lower) ? "Lepas Kunci" : "Dengan Driver");
  }

  // WHERE: Lokasi / alamat / zona
  const knownPlaces = [
    "kantor pusat", "alamat", "kuta", "badung", "denpasar", "seminyak", "legian",
    "sanur", "canggu", "nusa dua", "jimbaran", "ubud", "gianyar", "bandara", "ngurah rai", "dps", "singaraja", "bali"
  ];
  knownPlaces.forEach(place => {
    if (new RegExp("\\b" + place.replace(/\s+/g, "\\s+") + "\\b", "i").test(lower)) {
      pushUniqueMemory(aiContextMemory.where, place);
    }
  });
  (store.deliveryZones || []).forEach(z => {
    z.name.split("/").forEach(part => {
      const p = part.trim();
      if (p.length > 2 && lower.includes(p.toLowerCase())) {
        pushUniqueMemory(aiContextMemory.where, z.name);
      }
    });
  });

  // WHEN: Durasi / tanggal / waktu
  const durationMatch = raw.match(/\b(\d+\s*(hari|minggu|bulan|jam|day|days|week|weeks|month|months|3d2n|2d1n|4d3n))\b/i);
  if (durationMatch) pushUniqueMemory(aiContextMemory.when, durationMatch[1]);
  if (/\b(harian|daily)\b/i.test(lower)) pushUniqueMemory(aiContextMemory.when, "Harian");
  if (/\b(mingguan|weekly)\b/i.test(lower)) pushUniqueMemory(aiContextMemory.when, "Mingguan");
  if (/\b(bulanan|monthly)\b/i.test(lower)) pushUniqueMemory(aiContextMemory.when, "Bulanan");
  if (/\b(besok|minggu depan|bulan depan|akhir tahun|liburan)\b/i.test(lower)) {
    const timeWord = raw.match(/\b(besok|minggu depan|bulan depan|akhir tahun|liburan)\b/i);
    if (timeWord) pushUniqueMemory(aiContextMemory.when, timeWord[1]);
  }

  // WHY: Kebutuhan / alasan
  if (/\b(hemat|irit|murah|nyaman|aman|tepat waktu|praktis|liburan|kerja|bisnis)\b/i.test(lower)) {
    const whyWord = raw.match(/\b(hemat|irit|murah|nyaman|aman|tepat waktu|praktis|liburan|kerja|bisnis)\b/i);
    if (whyWord) pushUniqueMemory(aiContextMemory.why, whyWord[1]);
  }

  // HOW: Cara pesan / nego / antar
  if (/\b(nego|tawar|kurang|diskon|dados nego)\b/i.test(lower)) pushUniqueMemory(aiContextMemory.how, "Diskusi/Nego Harga");
  if (/\b(antar|jemput|delivery|pool|ambil)\b/i.test(lower)) pushUniqueMemory(aiContextMemory.how, "Antar Jemput / Pool");
  if (/\b(pesan|booking|order|wa|whatsapp)\b/i.test(lower)) pushUniqueMemory(aiContextMemory.how, "Pemesanan via WA");

  saveAIMemory();
}

function build5W1HSummaryText(store) {
  const addr = (store.settings && store.settings.address) || GBT_CONFIG.brand.address;
  const email = (store.settings && store.settings.email) || GBT_CONFIG.brand.email;
  return [
    "RINGKASAN 5W+1H & KONTEKS TEREKAM:",
    "- APA (What): Layanan Paket Tour Bali, Rental Mobil, Rental Motor, Antar Jemput Kantor/Sekolah. Unit/topik tercatat: " + (aiContextMemory.what.join(", ") || "belum spesifik"),
    "- SIAPA (Who): Bli Gede / GEDE BALI TRANS, Admin WA, driver; kebutuhan/rombongan tercatat: " + (aiContextMemory.who.join(", ") || "umum"),
    "- DI MANA (Where): Alamat resmi GEDE BALI TRANS: " + addr + " | Email: " + email + " | Area layanan: Badung, Denpasar & Bali | Lokasi tercatat: " + (aiContextMemory.where.join(", ") || "belum spesifik"),
    "- KAPAN/DURASI (When): Paket Harian/Mingguan/Bulanan & pengingat H-1; waktu/durasi tercatat: " + (aiContextMemory.when.join(", ") || "belum spesifik"),
    "- MENGAPA (Why): Armada terawat, harga transparan, fleksibel (lepas kunci/+driver & antar-jemput); catatan: " + (aiContextMemory.why.join(", ") || "pelayanan ramah & tepat waktu"),
    "- BAGAIMANA (How): Pilih layanan/hitung di kalkulator -> konfirmasi ke Admin WA; catatan: " + (aiContextMemory.how.join(", ") || "tanya-jawab & konsultasi")
  ].join("\n");
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatAIReplyHtml(rawText) {
  return escapeHtml(rawText)
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br>");
}

function toggleAIChat() {
  const win = document.getElementById("aiChatWindow");
  if (!win) return;
  win.classList.toggle("open");
  if (win.classList.contains("open")) {
    const input = document.getElementById("aiUserInput");
    if (input) setTimeout(() => input.focus(), 50);
  }
}

function buildLocalFlexibleReply(text, store) {
  const lower = text.toLowerCase();
  const address = (store.settings && store.settings.address) || GBT_CONFIG.brand.address;
  const activeWa = (store.waAdmins || []).find(a => a.active);
  const waLink = activeWa ? "https://wa.me/" + activeWa.phone : "https://wa.me/6281999486279";
  const isAddressAsk = /\b(alamat|lokasi|dimana|di mana|dija|ring dija|kantor|address|location|where|maps|map|patokan|anceng)\b/i.test(lower);
  const isNego = /\b(nego|tawar|kurang|diskon|murah|mahal|dados nego)\b/i.test(lower);
  const lang = aiContextMemory.language || detectLanguageMode(lower);
  const rememberedTopic = aiContextMemory.what.length ? aiContextMemory.what[aiContextMemory.what.length - 1] : "";
  const rememberedWhen = aiContextMemory.when.length ? aiContextMemory.when[aiContextMemory.when.length - 1] : "";
  const rememberedWhere = aiContextMemory.where.length ? aiContextMemory.where[aiContextMemory.where.length - 1] : "";

  if (isAddressAsk) {
    if (lang === "bali") {
      return "Kantor pusat <b>Gede Bali Trans</b> magenah ring <b>" + escapeHtml(address) + "</b>. Yening jagi ngerauhin utawi ngirim lokasi penjemputan, raris chat Admin ring <a href=\"" + waLink + "\" target=\"_blank\" style=\"color:#fca5a5;text-decoration:underline;\">WhatsApp</a> mangda gampil.";
    }
    if (lang === "en") {
      return "Our main office at <b>Gede Bali Trans</b> is located at <b>" + escapeHtml(address) + "</b>. You can also reach our team on <a href=\"" + waLink + "\" target=\"_blank\" style=\"color:#fca5a5;text-decoration:underline;\">WhatsApp</a> for pickup or directions.";
    }
    return "Alamat kantor pusat <b>Gede Bali Trans</b> ada di <b>" + escapeHtml(address) + "</b>. Kalau butuh shareloc/arah penjemputan (termasuk area Badung, Denpasar, bandara, atau hotel), bisa langsung hubungi Admin di <a href=\"" + waLink + "\" target=\"_blank\" style=\"color:#fca5a5;text-decoration:underline;\">WhatsApp</a>.";
  }

  if (lang === "bali") {
    if (isNego) {
      return "Dados pisan nyobak matakon ring Admin, Semeton! Harga ring katalog puniki pinaka patokan umum—yening nyewa langkung suwe (mingguan/bulanan) utawi akeh rombongannyane, biasane wenten penyesuaian. Raris ngobrol sareng Admin via <a href=\"" + waLink + "\" target=\"_blank\" style=\"color:#fca5a5;text-decoration:underline;\">WhatsApp</a>.";
    }
    return "Suksma Semeton sampun nyambung" + (rememberedTopic ? " indik <b>" + escapeHtml(rememberedTopic) + "</b>" : "") + "! Tiang Bli Gede siap nyarengin matakon—ngiring indikang napi sane jagi katakenang (unit/paket, kuda rahina, utawi genah/alamat).";
  }

  if (lang === "en") {
    if (isNego) {
      return "You're welcome to ask our team! Listed rates are standard starting prices, though longer rentals (weekly/monthly) or group trips can sometimes be tailored. Feel free to message our Admin on <a href=\"" + waLink + "\" target=\"_blank\" style=\"color:#fca5a5;text-decoration:underline;\">WhatsApp</a>.";
    }
    return "Got it" + (rememberedTopic ? "—noting your interest in <b>" + escapeHtml(rememberedTopic) + "</b>" : "") + "! Tell me your dates, group size, or pickup area in Bali and I'll help point you in the right direction.";
  }

  if (isNego) {
    return "Boleh banget dicoba diskusikan ke Admin, Kak! Tarif di katalog itu patokan awal—kalau durasinya lebih panjang (mingguan/bulanan) atau rombongan, biasanya lebih fleksibel. Kakak bisa langsung ngobrol santai ke <a href=\"" + waLink + "\" target=\"_blank\" style=\"color:#fca5a5;text-decoration:underline;\">WhatsApp Admin</a>.";
  }

  const contextParts = [];
  if (rememberedTopic) contextParts.push("layanan <b>" + escapeHtml(rememberedTopic) + "</b>");
  if (rememberedWhen) contextParts.push("durasi/waktu <b>" + escapeHtml(rememberedWhen) + "</b>");
  if (rememberedWhere) contextParts.push("area <b>" + escapeHtml(rememberedWhere) + "</b>");

  const contextSentence = contextParts.length
    ? " untuk " + contextParts.join(", ")
    : "";

  return "Siap Kak, sudah Bli Gede catat" + contextSentence + ". Mau tanya detail harga, tanggal/durasi, lokasi antar-jemput, atau alamat kantor kami juga boleh banget—silakan lanjutkan pertanyaannya.";
}

async function sendAIMessage() {
  const input = document.getElementById("aiUserInput");
  const msgBox = document.getElementById("aiChatMessages");
  const text = input ? input.value.trim() : "";
  if (!text || !msgBox) return;

  msgBox.innerHTML += '<div class="msg-user">' + escapeHtml(text) + "</div>";
  input.value = "";
  msgBox.scrollTop = msgBox.scrollHeight;

  const loadingId = "ai_load_" + Date.now();
  msgBox.innerHTML += '<div class="msg-bot" id="' + loadingId + '">Sedang mengetik...</div>';
  msgBox.scrollTop = msgBox.scrollHeight;

  const loadingEl = document.getElementById(loadingId);
  const aiCfg = (typeof GBT_CONFIG !== "undefined" && GBT_CONFIG.geminiAI) ? GBT_CONFIG.geminiAI : {};
  const apiKey = (aiCfg.apiKey || "").trim();
  const primaryModel = (aiCfg.model || "gemini-2.5-flash").trim();
  const fallbacks = Array.isArray(aiCfg.fallbackModels) ? aiCfg.fallbackModels : ["gemini-flash-latest", "gemini-2.5-flash-lite"];

  const store = getStore();
  record5W1HContext(text, store);

  const catalogContext = store.services.filter(s => s.active).map(s =>
    "- " + s.title + " (" + s.category + "): Harian " + formatRupiah(s.priceDaily) + ", Mingguan " + formatRupiah(s.priceWeekly) + ", Bulanan " + formatRupiah(s.priceMonthly) + " | " + s.specs
  ).join("\n");

  const zonesContext = (store.deliveryZones || []).map(z =>
    "- " + z.name + ": +" + formatRupiah(z.fee)
  ).join("\n");

  const memory5W1H = build5W1HSummaryText(store);

  aiChatHistory.push({
    role: "user",
    parts: [{ text }]
  });
  if (aiChatHistory.length > 20) {
    aiChatHistory = aiChatHistory.slice(-20);
  }

  const localFallbackReply = buildLocalFlexibleReply(text, store);

  if (aiCfg.enabled !== false && apiKey && !apiKey.includes("ISI_")) {
    const modelsToTry = Array.from(new Set([primaryModel, ...fallbacks].filter(Boolean)));

    for (let i = 0; i < modelsToTry.length; i++) {
      const currentModel = modelsToTry[i];
      try {
        const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(currentModel) + ":generateContent";
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-goog-api-key": apiKey
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  text: (aiCfg.systemInstruction || "") +
                    "\n\n" + memory5W1H +
                    "\n\nDAFTAR LAYANAN & HARGA TERKINI:\n" + catalogContext +
                    "\n\nZONA ANTAR JEMPUT:\n" + zonesContext
                }
              ]
            },
            contents: aiChatHistory,
            generationConfig: {
              temperature: 0.85,
              maxOutputTokens: 650
            }
          })
        });

        const data = await res.json().catch(() => null);

        if (!res.ok) {
          if ((res.status === 503 || res.status === 404 || res.status === 429) && i < modelsToTry.length - 1) {
            continue;
          }
          break;
        }

        const replyText = data?.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "")
          .join("")
          .trim();

        if (replyText) {
          record5W1HContext(replyText, store);
          aiChatHistory.push({
            role: "model",
            parts: [{ text: replyText }]
          });
          if (loadingEl) {
            loadingEl.innerHTML = formatAIReplyHtml(replyText);
          }
          msgBox.scrollTop = msgBox.scrollHeight;
          return;
        }
      } catch (err) {
        if (i < modelsToTry.length - 1) {
          continue;
        }
      }
    }

    aiChatHistory.pop();
    if (loadingEl) {
      loadingEl.innerHTML = localFallbackReply;
    }
    msgBox.scrollTop = msgBox.scrollHeight;
    return;
  }

  if (loadingEl) {
    loadingEl.innerHTML = localFallbackReply;
  }
  msgBox.scrollTop = msgBox.scrollHeight;
}

window.toggleAIChat = toggleAIChat;
window.sendAIMessage = sendAIMessage;
window.openBookingModal = openBookingModal;
window.closeBookingModal = closeBookingModal;
window.setDurationType = setDurationType;
window.calculateTotal = calculateTotal;
window.submitBookingToWhatsApp = submitBookingToWhatsApp;
window.filterCategory = filterCategory;
window.handleTestiSubmit = handleTestiSubmit;

document.addEventListener("DOMContentLoaded", async () => {
  applyGlobalBranding();
  renderHomeServices();
  renderTestimonialsShowcase();
  checkH1Reminders();

  if (typeof GBT_SUPABASE !== "undefined" && GBT_SUPABASE.hasCredentials()) {
    try {
      const cloudData = await GBT_SUPABASE.pullAllData(getStore());
      saveStore(cloudData);
      applyGlobalBranding();
      renderHomeServices();
      renderTestimonialsShowcase();
      document.dispatchEvent(new CustomEvent("gbt:cloud-synced", { detail: cloudData }));
    } catch (err) {
      console.warn("Supabase sync fallback ke data lokal:", err);
    }
  }
});
