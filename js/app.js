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
  const saved = localStorage.getItem("GBT_STORE_V1");
  if (!saved) {
    localStorage.setItem("GBT_STORE_V1", JSON.stringify
