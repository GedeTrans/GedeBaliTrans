/**
 * Modul Penyimpanan & Sinkronisasi Data GEDE BALI Trans
 * Menghubungkan pengaturan Admin (Logo, 2 Admin WA, Biaya Antar, Layanan Aktif/Nonaktif, Upload Layanan, Order)
 * ke Halaman Pengunjung secara otomatis.
 */

const GBTStore = {
  KEYS: {
    SETTINGS: "gbt_site_settings_v1",
    SERVICES: "gbt_services_list_v1",
    ORDERS: "gbt_orders_list_v1",
    LEARNED_QA: "gbt_learned_qa"
  },

  getSettings() {
    const fallback = {
      brandName: APP_CONFIG.brandName,
      brandTagline: APP_CONFIG.brandTagline,
      logoUrl: APP_CONFIG.defaultLogo,
      admins: JSON.parse(JSON.stringify(APP_CONFIG.admins)),
      deliveryFee: APP_CONFIG.pricingSettings.deliveryFee,
      hourlyMultiplier: APP_CONFIG.pricingSettings.hourlyMultiplier,
      weeklyMultiplier: APP_CONFIG.pricingSettings.weeklyMultiplier,
      monthlyMultiplier: APP_CONFIG.pricingSettings.monthlyMultiplier,
      notifChannel: "whatsapp",
      notifEmail: "admin@gedebalitrans.com",
      notifWA: APP_CONFIG.admins[0].phone,
      reminderTime: "H-1"
    };

    try {
      const saved = JSON.parse(localStorage.getItem(this.KEYS.SETTINGS) || "null");
      if (!saved) return fallback;
      return {
        ...fallback,
        ...saved,
        admins: Array.isArray(saved.admins) && saved.admins.length >= 2 ? saved.admins : fallback.admins
      };
    } catch (e) {
      return fallback;
    }
  },

  saveSettings(newSettings) {
    const merged = { ...this.getSettings(), ...newSettings };
    localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(merged));
    return merged;
  },

  getServices() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.KEYS.SERVICES) || "null");
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch (e) {}
    localStorage.setItem(this.KEYS.SERVICES, JSON.stringify(DEFAULT_SERVICES));
    return JSON.parse(JSON.stringify(DEFAULT_SERVICES));
  },

  saveServices(servicesList) {
    localStorage.setItem(this.KEYS.SERVICES, JSON.stringify(servicesList));
    return servicesList;
  },

  getOrders() {
    const sampleOrders = [
      {
        noOrder: "ORD-20261206-001",
        tanggalOrder: "2026-12-06 09:15 WITA",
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
        kodeBook: "BK-8801",
        status: "Baru"
      },
      {
        noOrder: "ORD-20261206-002",
        tanggalOrder: "2026-12-06 14:40 WITA",
        nama: "Putu Ayu",
        noWhatsApp: "089738119900",
        emailCustomer: "putu.ayu@gmail.com",
        jenisLayanan: "Paket Tour Ubud & Kintamani",
        tipeDurasi: "tour",
        tanggalMulai: "2026-12-10",
        tanggalSelesai: "2026-12-10",
        jamMulai: "07:30",
        harga: 850000,
        alamat: "Hotel Kuta",
        kodeBook: "",
        status: "Baru"
      }
    ];
    try {
      const saved = JSON.parse(localStorage.getItem(this.KEYS.ORDERS) || "null");
      if (Array.isArray(saved)) return saved;
    } catch (e) {}
    localStorage.setItem(this.KEYS.ORDERS, JSON.stringify(sampleOrders));
    return sampleOrders;
  },

  addOrder(orderObj) {
    const orders = this.getOrders();
    orders.unshift(orderObj);
    localStorage.setItem(this.KEYS.ORDERS, JSON.stringify(orders));
    return orders;
  },

  saveOrders(orders) {
    localStorage.setItem(this.KEYS.ORDERS, JSON.stringify(orders));
    return orders;
  },

  exportAllBackup() {
    return {
      exportedAt: new Date().toISOString(),
      settings: this.getSettings(),
      services: this.getServices(),
      orders: this.getOrders()
    };
  },

  importBackup(jsonData) {
    if (jsonData.settings) this.saveSettings(jsonData.settings);
    if (Array.isArray(jsonData.services)) this.saveServices(jsonData.services);
    if (Array.isArray(jsonData.orders)) this.saveOrders(jsonData.orders);
  }
};
