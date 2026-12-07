/**
 * GEDE BALI Trans - Store & Supabase Sync Engine
 * Menangani Layanan (multi-foto > 2, aktif/nonaktif), Testimoni (opsi foto & moderasi tampil di beranda),
 * Order, serta Pengaturan Logo, 2 Admin WA & Harga Antar.
 */

const GBTStore = {
  KEYS: {
    SERVICES: "gbt_v5_services",
    ORDERS: "gbt_v5_orders",
    TESTIMONIALS: "gbt_v5_testimonials",
    SETTINGS: "gbt_v5_settings"
  },

  getDefaultServices() {
    return [
      {
        id: "srv-tour-ubud",
        name: "Paket Tour Ubud & Kintamani",
        category: "Tour",
        basePrice: 850000,
        deliveryFee: 0,
        active: true,
        description: "Full day tour Kintamani, Tegallalang Rice Terrace, Tirta Empul & Ubud dengan armada bersih ber-AC + driver.",
        photos: [
          "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80"
        ]
      },
      {
        id: "srv-tour-selatan",
        name: "Paket Tour Bali Selatan & Uluwatu",
        category: "Tour",
        basePrice: 750000,
        deliveryFee: 0,
        active: true,
        description: "Eksplor Pantai Melasti, GWK, Pura Uluwatu, Tari Kecak & sunset nyaman bersama tim lokal.",
        photos: [
          "https://images.unsplash.com/photo-1573790387438-4da90504ce39?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1539367628448-4bc5c9d171c8?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1512100356356-de1b84283e18?auto=format&fit=crop&w=900&q=80"
        ]
      },
      {
        id: "srv-avanza",
        name: "Toyota Avanza Veloz",
        category: "Mobil",
        basePrice: 450000,
        deliveryFee: 50000,
        active: true,
        description: "MPV modern & luas untuk keluarga atau perjalanan bisnis di Bali. Tersedia opsi antar unit & paket durasi.",
        photos: [
          "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=900&q=80"
        ]
      },
      {
        id: "srv-innova",
        name: "Toyota Innova Reborn",
        category: "Mobil",
        basePrice: 650000,
        deliveryFee: 50000,
        active: true,
        description: "Kabin lega & suspensi empuk untuk perjalanan jauh, tamu VIP, maupun liburan keluarga di Bali.",
        photos: [
          "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80"
        ]
      },
      {
        id: "srv-nmax",
        name: "Yamaha NMAX 155",
        category: "Motor",
        basePrice: 135000,
        deliveryFee: 50000,
        active: true,
        description: "Skutik maxi nyaman untuk keliling Kuta, Canggu, Seminyak hingga Ubud. Dilengkapi helm SNI & jas hujan.",
        photos: [
          "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1568772585407-9361bd9bf3a8?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?auto=format&fit=crop&w=900&q=80"
        ]
      },
      {
        id: "srv-vario",
        name: "Honda Vario 160",
        category: "Motor",
        basePrice: 110000,
        deliveryFee: 50000,
        active: true,
        description: "Motor lincah & irit bahan bakar untuk mobilitas harian di Denpasar, Badung & sekitarnya.",
        photos: [
          "https://images.unsplash.com/photo-1558981852-426c6c22a060?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1571646034647-52e6ea84b28c?auto=format&fit=crop&w=900&q=80"
        ]
      },
      {
        id: "srv-shuttle",
        name: "Antar Jemput Kantor & Anak Sekolah",
        category: "Antar Jemput",
        basePrice: 1200000,
        deliveryFee: 0,
        active: true,
        description: "Layanan antar jemput rutin berangkat & pulang kantor atau anak sekolah dengan titik jemput & antar jelas.",
        photos: [
          "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1570125909238-523c979871dc?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1464219789935-c2d9d9eb464b?auto=format&fit=crop&w=900&q=80"
        ]
      }
    ];
  },

  getDefaultTestimonials() {
    return [
      {
        id: "testi-1",
        name: "Made Wirawan",
        category: "Rental Mobil",
        rating: 5,
        comment: "Mobil bersih, wangi, dan proses booking-nya mudah sekali. Sangat membantu perjalanan keluarga di Bali.",
        date: "5 Des 2026",
        showOnHome: true,
        photo: ""
      },
      {
        id: "testi-2",
        name: "Ni Luh Sari",
        category: "Antar Jemput Kantor / Anak Sekolah",
        rating: 5,
        comment: "Sangat tepat waktu untuk antar jemput anak sekolah dan kantor. Titik jemput dan antar jelas.",
        date: "3 Des 2026",
        showOnHome: true,
        photo: ""
      },
      {
        id: "testi-3",
        name: "Raka Pratama",
        category: "Paket Tour Travel",
        rating: 5,
        comment: "Driver ramah, rute Kintamani & Ubud tertata rapi, tidak terburu-buru.",
        date: "1 Des 2026",
        showOnHome: true,
        photo: ""
      }
    ];
  },

  getDefaultSettings() {
    return {
      brandName: GBT_CONFIG.brandName,
      tagline: GBT_CONFIG.tagline,
      logo: GBT_CONFIG.defaultLogo,
      admins: JSON.parse(JSON.stringify(GBT_CONFIG.admins)),
      deliveryFee: GBT_CONFIG.pricing.deliveryFee,
      hourlyRateFactor: GBT_CONFIG.pricing.hourlyRateFactor,
      weeklyDaysFactor: GBT_CONFIG.pricing.weeklyDaysFactor,
      monthlyDaysFactor: GBT_CONFIG.pricing.monthlyDaysFactor,
      calendarReminderEnabled: true,
      calendarReminderLead: "H-1 (24 Jam Sebelum Jadwal)"
    };
  },

  getSettings() {
    try {
      const raw = JSON.parse(localStorage.getItem(this.KEYS.SETTINGS) || "null");
      if (!raw) return this.getDefaultSettings();
      const def = this.getDefaultSettings();
      return {
        ...def,
        ...raw,
        admins: Array.isArray(raw.admins) && raw.admins.length >= 2 ? raw.admins : def.admins
      };
    } catch (e) {
      return this.getDefaultSettings();
    }
  },

  saveSettings(partial) {
    const next = { ...this.getSettings(), ...partial };
    localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(next));
    this.syncToSupabase("settings", { id: "main", data: next });
    return next;
  },

  getServices() {
    try {
      const raw = JSON.parse(localStorage.getItem(this.KEYS.SERVICES) || "null");
      if (Array.isArray(raw) && raw.length > 0) return raw;
    } catch (e) {}
    const def = this.getDefaultServices();
    localStorage.setItem(this.KEYS.SERVICES, JSON.stringify(def));
    return def;
  },

  saveServices(list) {
    localStorage.setItem(this.KEYS.SERVICES, JSON.stringify(list));
    this.syncToSupabase("services", list);
    return list;
  },

  getTestimonials() {
    try {
      const raw = JSON.parse(localStorage.getItem(this.KEYS.TESTIMONIALS) || "null");
      if (Array.isArray(raw)) return raw;
    } catch (e) {}
    const def = this.getDefaultTestimonials();
    localStorage.setItem(this.KEYS.TESTIMONIALS, JSON.stringify(def));
    return def;
  },

  saveTestimonials(list) {
    localStorage.setItem(this.KEYS.TESTIMONIALS, JSON.stringify(list));
    this.syncToSupabase("testimonials", list);
    return list;
  },

  getOrders() {
    try {
      const raw = JSON.parse(localStorage.getItem(this.KEYS.ORDERS) || "null");
      if (Array.isArray(raw)) return raw;
    } catch (e) {}
    const initial = [
      {
        noOrder: "ORD-20261206-001",
        tanggalOrder: "06 Des 2026",
        nama: "Komang Adi",
        noWhatsApp: "081239881122",
        emailCustomer: "komang.adi@gmail.com",
        jenisLayanan: "Toyota Avanza Veloz",
        tipeDurasi: "harian",
        tanggalMulai: "2026-12-08",
        tanggalSelesai: "2026-12-09",
        jamMulai: "08:00",
        harga: 750000,
        alamat: "Bandara Ngurah Rai",
        kodeBook: "BK-8801"
      }
    ];
    localStorage.setItem(this.KEYS.ORDERS, JSON.stringify(initial));
    return initial;
  },

  addOrder(order) {
    const list = this.getOrders();
    list.unshift(order);
    localStorage.setItem(this.KEYS.ORDERS, JSON.stringify(list));
    this.syncToSupabase("orders", order);
    return list;
  },

  saveOrders(list) {
    localStorage.setItem(this.KEYS.ORDERS, JSON.stringify(list));
    return list;
  },

  async syncToSupabase(tableKey, payload) {
    const sb = GBT_CONFIG.supabase;
    if (!sb || !sb.enabled || !sb.url || !sb.anonKey) return false;
    const tableName = sb.tables[tableKey];
    if (!tableName) return false;
    try {
      await fetch(`${sb.url}/rest/v1/${tableName}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": sb.anonKey,
          "Authorization": `Bearer ${sb.anonKey}`,
          "Prefer": "resolution=merge-duplicates"
        },
        body: JSON.stringify(Array.isArray(payload) ? payload : [payload])
      });
      return true;
    } catch (err) {
      console.warn("Supabase sync pending:", err);
      return false;
    }
  }
};
