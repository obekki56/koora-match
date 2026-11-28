// دالة Vercel: تجلب المباريات حسب اليوم، أو جدول ترتيب دوري محدد
// المفتاح يبقى على الخادم فقط، ولا تُقبل إلا الدوريات المسموحة
const ALLOWED_LEAGUES = ["PL", "PD", "SA", "BL1", "FL1", "DED", "PPL", "ELC", "BSA", "CL"];

export default async function handler(req, res) {
  const key = process.env.FOOTBALL_API_KEY;
  if (!key) {
    return res.status(500).json({ error: "المفتاح FOOTBALL_API_KEY غير مضبوط في Vercel" });
  }

  const { date, standings } = req.query || {};
  let url;

  if (standings) {
    if (!ALLOWED_LEAGUES.includes(standings)) {
      return res.status(400).json({ error: "دوري غير مسموح" });
    }
    url = `https://api.football-data.org/v4/competitions/${standings}/standings`;
  } else {
    url = "https://api.football-data.org/v4/matches";
    if (date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({ error: "صيغة التاريخ غير صحيحة" });
      }
      url += `?dateFrom=${date}&dateTo=${date}`;
    }
  }

  try {
    const response = await fetch(url, { headers: { "X-Auth-Token": key } });
    const data = await response.text();
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=120");
    return res.status(response.status).send(data);
  } catch (err) {
    return res.status(502).json({ error: err.message });
  }
}
