// دالة تعمل على خادم Netlify، تستدعي API وتعيد البيانات للموقع
// المفتاح يُقرأ من متغيرات البيئة في Netlify ولا يظهر للزوار
exports.handler = async () => {
  const key = process.env.FOOTBALL_API_KEY;

  if (!key) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "المفتاح FOOTBALL_API_KEY غير مضبوط في Netlify" })
    };
  }

  try {
    const res = await fetch("https://api.football-data.org/v4/matches", {
      headers: { "X-Auth-Token": key }
    });
    const body = await res.text();
    return {
      statusCode: res.status,
      headers: { "Content-Type": "application/json" },
      body
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: err.message })
    };
  }
};
