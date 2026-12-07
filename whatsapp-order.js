/**
 * GEDE BALI Trans - Format Pesan WhatsApp, Notif Email & Notif Kalender
 */

function formatTanggalIndo(dateStr) {
  if (!dateStr) return "-";
  const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const dt = new Date(dateStr);
  if (isNaN(dt.getTime())) return String(dateStr);
  const d = String(dt.getDate()).padStart(2, "0");
  const m = bulan[dt.getMonth()];
  const y = dt.getFullYear();
  return `${d} ${m} ${y}`;
}

function getHariIndo(dateStr) {
  if (!dateStr) return "";
  const hari = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const dt = new Date(dateStr);
  if (isNaN(dt.getTime())) return "";
  return hari[dt.getDay()];
}

function getJamStr(dateStr, fallbackJam = "") {
  if (dateStr && String(dateStr).includes("T")) {
    const part = String(dateStr).split("T")[1];
    if (part) return part.slice(0, 5);
  }
  return fallbackJam || "";
}

function formatRupiah(val) {
  if (typeof val === "string" && val.trim().startsWith("Rp")) return val.trim();
  const num = Number(String(val || 0).replace(/[^0-9]/g, ""));
  if (isNaN(num)) return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0
  }).format(num);
}

function generateNoOrder() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rnd = Math.floor(100 + Math.random() * 900);
  return `ORD-${y}${m}${d}-${rnd}`;
}

/**
 * Menyusun pesan WhatsApp customer dengan urutan persis:
 * Nama :
 * Jenis Layanan :
 * Harga :
 * Estimasi : (dari tanggal ke tanggal berapa , ) jika bulanan muncul detail jam hari tanggal
 * No WhatsApp :
 * Alamat : ( jika antar )
 * No Order :
 * Tanggal Order :
 * Email customer : untuk menerima notif dari admin :
 * Kode Book : ( jika booking )
 */
function buildOrderWhatsAppText(order) {
  const noOrder = order.noOrder || generateNoOrder();
  const tglOrder = formatTanggalIndo(order.tanggalOrder || new Date());
  const hargaFmt = formatRupiah(order.harga);

  const tglMulaiFmt = formatTanggalIndo(order.tanggalMulai);
  const tglSelesaiFmt = formatTanggalIndo(order.tanggalSelesai || order.tanggalMulai);
  const jam = getJamStr(order.tanggalMulai, order.jamMulai);
  const hari = getHariIndo(order.tanggalMulai);

  const isBulanan = String(order.tipeDurasi || "").toLowerCase().includes("bulanan");
  let estimasiText = `${tglMulaiFmt} s/d ${tglSelesaiFmt}`;
  if (isBulanan) {
    const detailParts = [
      jam ? `Jam ${jam} WITA` : "",
      hari ? `Hari ${hari}` : "",
      tglMulaiFmt !== "-" ? `Tanggal ${tglMulaiFmt}` : ""
    ].filter(Boolean).join(", ");
    estimasiText = `${tglMulaiFmt} s/d ${tglSelesaiFmt}${detailParts ? ` (${detailParts})` : ""}`;
  }

  let alamatGabung = "";
  if (order.pakaiAntar && order.alamatAntar && order.alamatAntar.trim()) {
    alamatGabung = order.alamatAntar.trim();
  }
  if (order.titikJemput || order.titikTujuan) {
    const rute = [
      order.titikJemput ? `Jemput: ${order.titikJemput.trim()}` : "",
      order.titikTujuan ? `Tujuan: ${order.titikTujuan.trim()}` : ""
    ].filter(Boolean).join(" -> ");
    alamatGabung = alamatGabung ? `${alamatGabung} (${rute})` : rute;
  }

  const baris = [
    `Nama : ${order.nama || "-"}`,
    `Jenis Layanan : ${order.jenisLayanan || "-"}`,
    `Harga : ${hargaFmt}`,
    `Estimasi : ${estimasiText}`,
    `No WhatsApp : ${order.noWhatsApp || "-"}`
  ];

  if (alamatGabung) {
    baris.push(`Alamat : ${alamatGabung}`);
  }

  baris.push(`No Order : ${noOrder}`);
  baris.push(`Tanggal Order : ${tglOrder}`);
  baris.push(`Email customer : ${order.emailCustomer || "-"}`);

  if (order.kodeBook && order.kodeBook.trim()) {
    baris.push(`Kode Book : ${order.kodeBook.trim()}`);
  }

  return {
    text: baris.join("\n"),
    noOrder,
    tglOrder,
    hargaFmt,
    estimasiText,
    alamatGabung
  };
}

/**
 * Mengirim notifikasi email otomatis ke customer via EmailJS jika dikonfigurasi
 */
async function sendCustomerEmailNotification(order, customNote = "Pesanan Anda telah diterima & sedang diproses oleh Admin GEDE BALI Trans.") {
  const emailTo = (order.emailCustomer || "").trim();
  if (!emailTo || !emailTo.includes("@")) return { ok: false, reason: "no_email" };

  const ejs = GBT_CONFIG.emailjs;
  if (ejs && ejs.enabled && ejs.publicKey && ejs.serviceId && ejs.templateId) {
    try {
      const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: ejs.serviceId,
          template_id: ejs.templateId,
          user_id: ejs.publicKey,
          template_params: {
            to_email: emailTo,
            to_name: order.nama || "Pelanggan",
            no_order: order.noOrder || "-",
            tanggal_order: order.tglOrder || "-",
            jenis_layanan: order.jenisLayanan || "-",
            harga: order.hargaFmt || formatRupiah(order.harga),
            estimasi: order.estimasiText || "-",
            alamat: order.alamatGabung || "-",
            kode_book: order.kodeBook || "-",
            catatan_admin: customNote
          }
        })
      });
      return { ok: res.ok };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }
  return { ok: false, reason: "emailjs_not_configured" };
}

/**
 * Membuka Google Calendar Event ringkas untuk jadwal order/kalender admin
 */
function openCalendarEventForOrder(order) {
  const startRaw = (order.tanggalMulai || "").replace(/[^0-9]/g, "");
  const baseDate = startRaw.length >= 8 ? startRaw.slice(0, 8) : new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const datesParam = `${baseDate}T080000/${baseDate}T100000`;
  const title = encodeURIComponent(`${order.jenisLayanan || "Order"} - ${order.nama || "Customer"} (${order.noOrder || ""})`);
  const details = encodeURIComponent(`No Order: ${order.noOrder || "-"}\nPelanggan: ${order.nama || "-"} (${order.noWhatsApp || "-"})\nLayanan: ${order.jenisLayanan || "-"}\nHarga: ${formatRupiah(order.harga)}`);
  window.open(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${datesParam}&details=${details}`, "_blank");
}

async function submitCustomerBookingOrder(orderInput) {
  const built = buildOrderWhatsAppText(orderInput);
  const settings = typeof GBTStore !== "undefined" ? GBTStore.getSettings() : null;
  const firstActiveAdmin = settings && Array.isArray(settings.admins)
    ? (settings.admins.find(a => a.active && a.phone) || settings.admins[0])
    : null;
  const targetPhone = (orderInput.adminPhone || (firstActiveAdmin && firstActiveAdmin.phone) || "6287830373084").replace(/[^0-9]/g, "");

  if (typeof GBTStore !== "undefined") {
    GBTStore.addOrder({
      noOrder: built.noOrder,
      tanggalOrder: built.tglOrder,
      nama: orderInput.nama || "-",
      noWhatsApp: orderInput.noWhatsApp || "-",
      emailCustomer: orderInput.emailCustomer || "-",
      jenisLayanan: orderInput.jenisLayanan || "-",
      tipeDurasi: orderInput.tipeDurasi || "harian",
      tanggalMulai: orderInput.tanggalMulai || "",
      tanggalSelesai: orderInput.tanggalSelesai || orderInput.tanggalMulai || "",
      jamMulai: orderInput.jamMulai || "",
      harga: orderInput.harga || 0,
      alamat: built.alamatGabung || "",
      kodeBook: orderInput.kodeBook || ""
    });
  }

  sendCustomerEmailNotification({
    ...orderInput,
    noOrder: built.noOrder,
    tglOrder: built.tglOrder,
    hargaFmt: built.hargaFmt,
    estimasiText: built.estimasiText,
    alamatGabung: built.alamatGabung
  });

  const waUrl = `https://wa.me/${targetPhone}?text=${encodeURIComponent(built.text)}`;
  window.open(waUrl, "_blank");
  return built.text;
}
