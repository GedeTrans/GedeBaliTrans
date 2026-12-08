/**
 * BACKEND AUTO-REMINDER H-1 (WHATSAPP GATEWAY & EMAIL) - GEDE BALI TRANS
 */
const CONFIG = {
  whatsappGatewayUrl: "https://api.fonnte.com/send",
  whatsappToken: "ISI_TOKEN_WHATSAPP_GATEWAY_ANDA",
  adminPhone: "6281234567890",
  emailWebhookUrl: "https://api.emailjs.com/api/v1.0/email/send",
  emailServiceId: "service_gedebalitrans",
  emailTemplateId: "template_reminder_h1",
  emailPublicKey: "ISI_PUBLIC_KEY_EMAILJS_ANDA",
  adminEmail: "order@gedebalitrans.com"
};

async function sendWhatsApp(targetPhone, message) {
  const res = await fetch(CONFIG.whatsappGatewayUrl, {
    method: "POST",
    headers: { "Authorization": CONFIG.whatsappToken, "Content-Type": "application/json" },
    body: JSON.stringify({ target: targetPhone, message })
  });
  return res.json();
}

async function sendEmailReminder(order) {
  const res = await fetch(CONFIG.emailWebhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: CONFIG.emailServiceId,
      template_id: CONFIG.emailTemplateId,
      user_id: CONFIG.emailPublicKey,
      template_params: {
        to_email: CONFIG.adminEmail,
        customer_name: order.customerName,
        service_name: order.serviceName,
        start_date: order.startDate,
        total_price: order.totalPrice
      }
    })
  });
  return res.text();
}

async function runH1ReminderCheck(ordersList) {
  const now = new Date();
  for (const order of ordersList) {
    if (order.remindedH1) continue;
    const start = new Date(`${order.startDate}T08:00:00+08:00`);
    const hoursDiff = (start - now) / (1000 * 60 * 60);
    if (hoursDiff > 0 && hoursDiff <= 24) {
      const msg = `Om Swastiastu / Halo Kak ${order.customerName},\n\nPengingat jadwal *GEDE BALI TRANS* besok (H-1):\n- Layanan: ${order.serviceName}\n- Tanggal: ${order.startDate}\n- Durasi: ${order.duration}\n- Antar Jemput: ${order.deliveryOption}\n- Total: ${order.totalPrice}\n\nArmada & driver kami siap melayani Anda. Terima kasih!`;
      await sendWhatsApp(order.customerPhone, msg);
      await sendWhatsApp(CONFIG.adminPhone, `[REMINDER H-1 ADMIN]\n${msg}`);
      await sendEmailReminder(order);
      order.remindedH1 = true;
    }
  }
}

module.exports = { runH1ReminderCheck };
