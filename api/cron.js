const { runRecap } = require('../lib/recap');

// Dipanggil otomatis tiap hari oleh Vercel Cron (lihat vercel.json).
// Jadwal "0 23 * * *" (UTC) = 08:00 WIT keesokan harinya.
// Merekap data "kemarin" (WIT) lalu kirim ke grup via Fonnte.
module.exports = async (req, res) => {
  try {
    const result = await runRecap(-1);
    res.status(200).json({ ok: true, ...result });
  } catch (err) {
    console.error('cron error', err);
    res.status(500).json({ ok: false, error: String(err) });
  }
};
