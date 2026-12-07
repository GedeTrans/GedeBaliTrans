// =========================================================================
// INTEGRASI NOTIFIKASI: WHATSAPP ORDER (TANPA LINK KALENDER), EMAIL & REMINDER H-1
// =========================================================================

function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

// Pesan WhatsApp Order dari Pengunjung ke Admin (Bersih sesuai format order, TANPA link kalender)
function buildWhatsAppOrderMessage(order) {
  let estimasiLine = `${order.start_date} s/d ${order.end_date}`;
  if (order.duration_type === "Bulanan" && order.monthly_detail) {
    estimasiLine += ` (${order.monthly_detail})`;
  }

  const alamatLine =
    order.delivery_option === "Antar ke Lokasi"
      ? order.delivery_address || "-"
      : "Ambil Sendiri";

  const kodeBookLine = order.book_code ? order.book_code : "-";

  return `Nama : ${order.customer_name}
Jenis Layanan : ${order.service_name} (${order.service_category} - ${order.duration_type})
Harga : ${formatRupiah(order.total_price)}
Estimasi : ${estimasiLine}
No WhatsApp : ${order.customer_wa}
Alamat : ${alamatLine}
No Order : ${order.order_no}
Tanggal Order : ${order.order_date}
Email customer : ${order.customer_email || "-"}
Kode Book : ${kodeBookLine}`;
}

// Kirim Notifikasi Email (ke Customer atau Reminder H-1 ke Email Admin)
async function sendEmailNotification({ toEmail, toName, subject, message, order }) {
  if (
    typeof CONFIG === "undefined" ||
    !CONFIG.EMAILJS_PUBLIC_KEY ||
    CONFIG.EMAILJS_PUBLIC_KEY.includes("YOUR_EMAILJS")
  ) {
    return { sent: false, reason: "not_configured" };
  }

  if (!toEmail) {
    return { sent: false, reason: "no_email" };
  }

  try {
    emailjs.init(CONFIG.EMAILJS_PUBLIC_KEY);
    const params = {
      to_email: toEmail,
      to_name: toName || "Pelanggan",
      subject: subject || "Notifikasi GEDE BALI Trans",
      order_no: order ? order.order_no : "-",
      book_code: order ? order.book_code || "-" : "-",
      service_name: order ? order.service_name : "-",
      price: order ? formatRupiah(order.total_price) : "-",
      estimasi: order ? `${order.start_date} s/d ${order.end_date} ${order.monthly_detail || ""}` : "-",
      address: order ? order.delivery_address || "Ambil Sendiri" : "-",
      order_date: order ? order.order_date : "-",
      message: message
    };

    await emailjs.send(CONFIG.EMAILJS_SERVICE_ID, CONFIG.EMAILJS_TEMPLATE_ID, params);
    return { sent: true };
  } catch (err) {
    console.error("Gagal kirim EmailJS:", err);
    return { sent: false, reason: err.message };
  }
}

// Cek Orderan yang Jadwalnya H-1 (Besok) untuk Reminder Email Admin
function getH1ReminderOrders(ordersList) {
  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const y = tomorrow.getFullYear();
  const m = String(tomorrow.getMonth() + 1).padStart(2, "0");
  const d = String(tomorrow.getDate()).padStart(2, "0");
  const tomorrowStr = `${y}-${m}-${d}`;

  return (ordersList || []).filter((o) => o.start_date === tomorrowStr);
}
