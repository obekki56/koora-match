// دالة Vercel تستدعي API من الخادم، والمفتاح يُقرأ من متغيرات البيئة ولا يظهر للزوار
export default async function handler(req, res) {
  const key = process.env.FOOTBALL_API_KEY;

  if (!key) {
    return res.status(500).json({ error: "المفتاح FOOTBALL_API_KEY غير مضبوط في Vercel" });
  }

  try {
    const response = await fetch("https://api.football-data.org/v4/matches", {
      headers: { "X-Auth-Token": key }
    });
    const data = await response.text();
    res.setHeader("Content-Type", "application/json");
    return res.status(response.status).send(data);
  } catch (err) {
    return res.status(502).json({ error: err.message });
  }
}
