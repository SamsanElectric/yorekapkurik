const { runRecap } = require('../lib/recap');

// Endpoint untuk TES MANUAL — trigger rekap kapan saja tanpa nunggu jam 08.00.
// Buka di browser: https://<domain-kamu>/api/test-recap?secret=ISI_TEST_SECRET&day=today
// - day=today  -> rekap data HARI INI (default, cocok untuk tes cepat setelah kirim pesan contoh)
// - day=yesterday -> rekap data KEMARIN (persis seperti yang cron jalankan tiap pagi)
//
// Wajib set TEST_SECRET di Environment Variables Vercel supaya endpoint ini tidak
// bisa dipicu sembarang orang yang kebetulan tahu URL-nya.
module.exports = async (req, res) => {
  try {
    const TEST_SECRET = process.env.TEST_SECRET;
    if (TEST_SECRET && req.query.secret !== TEST_SECRET) {
      res.status(401).json({ ok: false, error: 'secret salah/tidak ada. Tambahkan ?secret=... di URL.' });
      return;
    }

    const offset = req.query.day === 'yesterday' ? -1 : 0;
    const result = await runRecap(offset);
    res.status(200).json({ ok: true, ...result });
  } catch (err) {
    console.error('test-recap error', err);
    res.status(500).json({ ok: false, error: String(err) });
  }
};
