// دالة Vercel تضيف البريد الإلكتروني إلى قائمة Brevo، والمفتاح يبقى على الخادم فقط
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "طريقة الطلب غير مسموحة" });
  }

  const email = (req.body && req.body.email ? String(req.body.email) : "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "البريد الإلكتروني غير صالح" });
  }

  const key = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  if (!key || !listId) {
    return res.status(500).json({ error: "خدمة البريد غير مضبوطة في Vercel" });
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: {
        "api-key": key,
        "Content-Type": "application/json",
        "accept": "application/json"
      },
      body: JSON.stringify({ email, listIds: [listId], updateEnabled: true })
    });

    if (response.ok || response.status === 204) {
      return res.status(200).json({ ok: true });
    }
    const text = await response.text();
    return res.status(response.status).json({ error: text });
  } catch (err) {
    return res.status(502).json({ error: err.message });
  }
}
