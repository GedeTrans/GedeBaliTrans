// =========================================================================
// DATABASE & STORAGE ENGINE (SUPABASE + LOCAL FALLBACK)
// =========================================================================

let supabaseClient = null;

function isSupabaseConfigured() {
  return (
    typeof CONFIG !== "undefined" &&
    CONFIG.SUPABASE_URL &&
    !CONFIG.SUPABASE_URL.includes("YOUR_PROJECT_ID") &&
    CONFIG.SUPABASE_ANON_KEY &&
    !CONFIG.SUPABASE_ANON_KEY.includes("YOUR_SUPABASE_ANON_KEY")
  );
}

if (isSupabaseConfigured() && window.supabase) {
  supabaseClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
}

const DEFAULT_SERVICES = [
  {
    id: "srv-1",
    name: "Paket Tour Kintamani, Penglipuran & Ubud (Full Day 10 Jam)",
    category: "Tour Travel",
    price: 650000,
    delivery_fee: 0,
    description: "Kunjungan ke Desa Adat Penglipuran, Panorama Gunung & Danau Batur Kintamani, Tirta Empul Tampaksiring, serta Terasering Sawah Tegalalang. Sudah termasuk Mobil Privat ber-AC, BBM, Driver Lokal Ramah, dan Air Mineral.",
    photos: [
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80"
    ],
    is_active: true
  },
  {
    id: "srv-2",
    name: "Paket Tour Nusa Penida West + East Trip (One Day Trip)",
    category: "Tour Travel",
    price: 750000,
    delivery_fee: 0,
    description: "Tiket Fast Boat PP Sanur - Nusa Penida, kunjungan ke Kelingking Beach, Broken Beach, Angel's Billabong, dan Diamond Beach. Sudah termasuk Private Car ber-AC di Nusa Penida, Driver merangkap Pemandu Foto, dan Makan Siang.",
    photos: [
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=900&q=80"
    ],
    is_active: true
  },
  {
    id: "srv-3",
    name: "Toyota Avanza Veloz",
    category: "Rental Mobil",
    price: 450000,
    delivery_fee: 50000,
    description: "MPV irit bahan bakar, kabin lega 7 penumpang, cocok untuk liburan keluarga maupun keperluan bisnis di Bali.",
    photos: [
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80"
    ],
    is_active: true
  },
  {
    id: "srv-4",
    name: "Yamaha NMAX 155",
    category: "Rental Motor",
    price: 135000,
    delivery_fee: 50000,
    description: "Motor matic bongsor nyaman untuk jarak jauh, termasuk 2 helm SNI dan jas hujan.",
    photos: [
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=80"
    ],
    is_active: true
  },
  {
    id: "srv-5",
    name: "Antar Jemput Kantor & Anak Sekolah",
    category: "Antar Jemput Kantor / Anak Sekolah",
    price: 1200000,
    delivery_fee: 0,
    description: "Layanan antar jemput rutin berangkat dan pulang kantor atau anak sekolah area Badung & Denpasar dengan jadwal tepat waktu.",
    photos: [
      "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80"
    ],
    is_active: true
  }
];

const DEFAULT_PORTFOLIO = [
  {
    id: "pf-1",
    title: "Trip Keluarga Kintamani & Ubud",
    category: "Portofolio Tour",
    photo_url: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    caption: "Pendampingan perjalanan 2 hari rombongan keluarga dari Denpasar menuju Kintamani dan Ubud."
  },
  {
    id: "pf-2",
    title: "Shuttle Rutin Sekolah & Kantor Badung",
    category: "Portofolio Antar Jemput",
    photo_url: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80",
    caption: "Layanan jemput pagi dan pulang sore tepat waktu dengan armada bersih dan pengemudi berpengalaman."
  },
  {
    id: "pf-3",
    title: "Sewa Unit Harian & Mingguan Wisatawan",
    category: "Portofolio Rental",
    photo_url: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
    caption: "Penyerahan unit tepat waktu ke lokasi hotel dan bandara dengan kondisi prima."
  }
];

const DEFAULT_GALLERY = [
  {
    id: "gl-1",
    title: "Pemandangan Sawah Tegalalang",
    category: "Galeri Wisata",
    photo_url: "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=800&q=80",
    caption: "Salah satu spot favorit tamu pada paket tour Ubud."
  },
  {
    id: "gl-2",
    title: "Pantai & Tebing Bali Selatan",
    category: "Galeri Wisata",
    photo_url: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=800&q=80",
    caption: "Dokumentasi perjalanan wisata pantai di Bali."
  },
  {
    id: "gl-3",
    title: "Armada Siap Jalan",
    category: "Galeri Armada",
    photo_url: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
    caption: "Pengecekan kebersihan dan kenyamanan unit sebelum keberangkatan."
  }
];

const DEFAULT_TESTIMONIALS = [
  {
    id: "tst-1",
    customer_name: "Made Wirawan",
    service_category: "Rental Mobil",
    rating: 5,
    comment: "Mobil bersih, wangi, dan proses booking-nya mudah sekali. Sangat membantu perjalanan keluarga di Bali.",
    photo_url: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80",
    is_approved: true,
    created_at: "5 Des 2026"
  },
  {
    id: "tst-2",
    customer_name: "Ni Luh Sari",
    service_category: "Antar Jemput Kantor / Anak Sekolah",
    rating: 5,
    comment: "Sangat tepat waktu untuk antar jemput anak sekolah dan kantor. Titik jemput dan antar jelas.",
    photo_url: "",
    is_approved: true,
    created_at: "3 Des 2026"
  }
];

const DB = {
  async getSettings() {
    if (supabaseClient) {
      const { data, error } = await supabaseClient.from("app_settings").select("*").eq("id", 1).single();
      if (!error && data) {
        const merged = { ...CONFIG.DEFAULT_SETTINGS, ...data };
        localStorage.setItem("gbt_settings", JSON.stringify(merged));
        return merged;
      }
    }
    const saved = localStorage.getItem("gbt_settings");
    return saved ? { ...CONFIG.DEFAULT_SETTINGS, ...JSON.parse(saved) } : CONFIG.DEFAULT_SETTINGS;
  },

  async saveSettings(newSettings) {
    localStorage.setItem("gbt_settings", JSON.stringify(newSettings));
    if (supabaseClient) {
      await supabaseClient.from("app_settings").upsert({ id: 1, ...newSettings });
    }
    return true;
  },

  async getServices() {
    if (supabaseClient) {
      const { data, error } = await supabaseClient.from("services").select("*").order("created_at", { ascending: true });
      if (!error && data && data.length > 0) {
        localStorage.setItem("gbt_services", JSON.stringify(data));
        return data;
      }
    }
    const saved = localStorage.getItem("gbt_services");
    if (!saved) {
      localStorage.setItem("gbt_services", JSON.stringify(DEFAULT_SERVICES));
      return DEFAULT_SERVICES;
    }
    return JSON.parse(saved);
  },

  async addService(serviceObj) {
    const list = await this.getServices();
    if (supabaseClient) {
      const { data, error } = await supabaseClient.from("services").insert([serviceObj]).select().single();
      if (!error && data) {
        list.push(data);
        localStorage.setItem("gbt_services", JSON.stringify(list));
        return data;
      }
    }
    serviceObj.id = "srv-" + Date.now();
    list.push(serviceObj);
    localStorage.setItem("gbt_services", JSON.stringify(list));
    return serviceObj;
  },

  async updateService(id, updates) {
    const list = await this.getServices();
    const idx = list.findIndex((s) => s.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates };
      localStorage.setItem("gbt_services", JSON.stringify(list));
    }
    if (supabaseClient) {
      await supabaseClient.from("services").update(updates).eq("id", id);
    }
    return true;
  },

  async deleteService(id) {
    let list = await this.getServices();
    list = list.filter((s) => s.id !== id);
    localStorage.setItem("gbt_services", JSON.stringify(list));
    if (supabaseClient) {
      await supabaseClient.from("services").delete().eq("id", id);
    }
    return true;
  },

  async getOrders() {
    if (supabaseClient) {
      const { data, error } = await supabaseClient.from("orders").select("*").order("created_at", { ascending: false });
      if (!error && data) {
        localStorage.setItem("gbt_orders", JSON.stringify(data));
        return data;
      }
    }
    const saved = localStorage.getItem("gbt_orders");
    return saved ? JSON.parse(saved) : [];
  },

  async addOrder(orderObj) {
    const list = await this.getOrders();
    if (supabaseClient) {
      const { data, error } = await supabaseClient.from("orders").insert([orderObj]).select().single();
      if (!error && data) {
        list.unshift(data);
        localStorage.setItem("gbt_orders", JSON.stringify(list));
        return data;
      }
    }
    orderObj.id = "ord-" + Date.now();
    list.unshift(orderObj);
    localStorage.setItem("gbt_orders", JSON.stringify(list));
    return orderObj;
  },

  async updateOrder(id, updates) {
    const list = await this.getOrders();
    const idx = list.findIndex((o) => o.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates };
      localStorage.setItem("gbt_orders", JSON.stringify(list));
    }
    if (supabaseClient) {
      await supabaseClient.from("orders").update(updates).eq("id", id);
    }
    return true;
  },

  async deleteOrder(id) {
    let list = await this.getOrders();
    list = list.filter((o) => o.id !== id);
    localStorage.setItem("gbt_orders", JSON.stringify(list));
    if (supabaseClient) {
      await supabaseClient.from("orders").delete().eq("id", id);
    }
    return true;
  },

  async getTestimonials() {
    if (supabaseClient) {
      const { data, error } = await supabaseClient.from("testimonials").select("*").order("created_at", { ascending: false });
      if (!error && data) {
        localStorage.setItem("gbt_testimonials", JSON.stringify(data));
        return data;
      }
    }
    const saved = localStorage.getItem("gbt_testimonials");
    if (!saved) {
      localStorage.setItem("gbt_testimonials", JSON.stringify(DEFAULT_TESTIMONIALS));
      return DEFAULT_TESTIMONIALS;
    }
    return JSON.parse(saved);
  },

  async addTestimonial(testiObj) {
    const list = await this.getTestimonials();
    if (supabaseClient) {
      const { data, error } = await supabaseClient.from("testimonials").insert([testiObj]).select().single();
      if (!error && data) {
        list.unshift(data);
        localStorage.setItem("gbt_testimonials", JSON.stringify(list));
        return data;
      }
    }
    testiObj.id = "tst-" + Date.now();
    list.unshift(testiObj);
    localStorage.setItem("gbt_testimonials", JSON.stringify(list));
    return testiObj;
  },

  async updateTestimonial(id, updates) {
    const list = await this.getTestimonials();
    const idx = list.findIndex((t) => t.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates };
      localStorage.setItem("gbt_testimonials", JSON.stringify(list));
    }
    if (supabaseClient) {
      await supabaseClient.from("testimonials").update(updates).eq("id", id);
    }
    return true;
  },

  async deleteTestimonial(id) {
    let list = await this.getTestimonials();
    list = list.filter((t) => t.id !== id);
    localStorage.setItem("gbt_testimonials", JSON.stringify(list));
    if (supabaseClient) {
      await supabaseClient.from("testimonials").delete().eq("id", id);
    }
    return true;
  },

  async getPortfolio() {
    const saved = localStorage.getItem("gbt_portfolio");
    if (!saved) {
      localStorage.setItem("gbt_portfolio", JSON.stringify(DEFAULT_PORTFOLIO));
      return DEFAULT_PORTFOLIO;
    }
    return JSON.parse(saved);
  },

  async addPortfolio(item) {
    const list = await this.getPortfolio();
    item.id = "pf-" + Date.now();
    list.unshift(item);
    localStorage.setItem("gbt_portfolio", JSON.stringify(list));
    return item;
  },

  async deletePortfolio(id) {
    let list = await this.getPortfolio();
    list = list.filter((p) => p.id !== id);
    localStorage.setItem("gbt_portfolio", JSON.stringify(list));
  },

  async getGallery() {
    if (supabaseClient) {
      const { data, error } = await supabaseClient.from("gallery_items").select("*").order("created_at", { ascending: false });
      if (!error && data && data.length > 0) {
        localStorage.setItem("gbt_gallery", JSON.stringify(data));
        return data;
      }
    }
    const saved = localStorage.getItem("gbt_gallery");
    if (!saved) {
      localStorage.setItem("gbt_gallery", JSON.stringify(DEFAULT_GALLERY));
      return DEFAULT_GALLERY;
    }
    return JSON.parse(saved);
  },

  async addGalleryItem(item) {
    const list = await this.getGallery();
    if (supabaseClient) {
      const { data, error } = await supabaseClient.from("gallery_items").insert([item]).select().single();
      if (!error && data) {
        list.unshift(data);
        localStorage.setItem("gbt_gallery", JSON.stringify(list));
        return data;
      }
    }
    item.id = "gl-" + Date.now();
    list.unshift(item);
    localStorage.setItem("gbt_gallery", JSON.stringify(list));
    return item;
  },

  async deleteGalleryItem(id) {
    let list = await this.getGallery();
    list = list.filter((g) => g.id !== id);
    localStorage.setItem("gbt_gallery", JSON.stringify(list));
    if (supabaseClient) {
      await supabaseClient.from("gallery_items").delete().eq("id", id);
    }
  },

  async uploadFiles(fileList, folder = "uploads") {
    const urls = [];
    for (const file of fileList) {
      if (supabaseClient) {
        const cleanName = `${folder}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "")}`;
        const { error } = await supabaseClient.storage.from(CONFIG.SUPABASE_BUCKET).upload(cleanName, file);
        if (!error) {
          const { data: pubData } = supabaseClient.storage.from(CONFIG.SUPABASE_BUCKET).getPublicUrl(cleanName);
          if (pubData && pubData.publicUrl) {
            urls.push(pubData.publicUrl);
            continue;
          }
        }
      }
      const base64 = await compressImageToBase64(file);
      urls.push(base64);
    }
    return urls;
  }
};

function compressImageToBase64(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxW = 800;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}
