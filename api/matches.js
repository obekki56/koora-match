// دالة Vercel: تجلب المباريات حسب اليوم (بتوقيت الجزائر)، أو جدول ترتيب دوري محدد، أو قائمة الدوريات المتاحة لمفتاحك
// المفتاح يبقى على الخادم فقط، ولا تُقبل إلا الدوريات المسموحة
const ALLOWED_LEAGUES = ["PL", "PD", "SA", "BL1", "FL1", "DED", "PPL", "ELC", "BSA", "CL", "EL", "CLI"];
const TZ = "Africa/Algiers";

function addDays(str, n) {
  const d = new Date(str + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function localDay(utcDate) {
  return new Date(utcDate).toLocaleDateString("en-CA", { timeZone: TZ });
}

export default async function handler(req, res) {
  const key = process.env.FOOTBALL_API_KEY;
  if (!key) {
    return res.status(500).json({ error: "المفتاح FOOTBALL_API_KEY غير مضبوط في Vercel" });
  }

  const { date, standings, competitions } = req.query || {};

  // قائمة الدوريات المتاحة لمفتاحك (للفحص فقط)
  if (competitions) {
    try {
      const response = await fetch("https://api.football-data.org/v4/competitions", {
        headers: { "X-Auth-Token": key }
      });
      const text = await response.text();
      res.setHeader("Content-Type", "application/json");
      return res.status(response.status).send(text);
    } catch (err) {
      return res.status(502).json({ error: err.message });
    }
  }

  // جدول الترتيب
  if (standings) {
    if (!ALLOWED_LEAGUES.includes(standings)) {
      return res.status(400).json({ error: "دوري غير مسموح" });
    }
    try {
      const response = await fetch(`https://api.football-data.org/v4/competitions/${standings}/standings`, {
        headers: { "X-Auth-Token": key }
      });
      const text = await response.text();
      res.setHeader("Content-Type", "application/json");
      res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
      return res.status(response.status).send(text);
    } catch (err) {
      return res.status(502).json({ error: err.message });
    }
  }

  // المباريات
  let url = "https://api.football-data.org/v4/matches";
  if (date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: "صيغة التاريخ غير صحيحة" });
    }
    // نطلب يومين لتجنب مشكلة النهاية غير الشاملة، ثم نصفّي النتائج حسب يوم الجزائر
    url += `?dateFrom=${date}&dateTo=${addDays(date, 1)}`;
  }

  try {
    const response = await fetch(url, { headers: { "X-Auth-Token": key } });
    const text = await response.text();

    if (!response.ok || !date) {
      res.setHeader("Content-Type", "application/json");
      return res.status(response.status).send(text);
    }

    const data = JSON.parse(text);
    data.matches = (data.matches || []).filter(m => localDay(m.utcDate) === date);

    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=120");
    return res.status(200).json(data);
  } catch (err) {
    return res.status(502).json({ error: err.message });
  }
}
