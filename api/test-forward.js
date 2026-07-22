// Endpoint KHUSUS UNTUK TES — buktikan dulu forward ke webhook lama berhasil,
// SEBELUM kamu ganti webhook asli di Fonnte. Tidak menyentuh Fonnte sama sekali.
//
// Buka di browser: https://<domain-kamu>/api/test-forward?secret=ISI_TEST_SECRET
//
// Ini akan kirim 1 contoh payload (mirip format asli Fonnte) ke FORWARD_WEBHOOK_URL,
// lalu tunjukkan persis apa balasan dari webhook lama itu. Setelah itu, CEK LANGSUNG
// di sistem lama kamu (Google Sheet / dashboard lama) apakah data contoh ini muncul
// dan kebaca dengan benar. Kalau iya -> aman untuk pindah webhook di Fonnte.
module.exports = async (req, res) => {
  const TEST_SECRET = process.env.TEST_SECRET;
  if (TEST_SECRET && req.query.secret !== TEST_SECRET) {
    res.status(401).json({ ok: false, error: 'secret salah/tidak ada. Tambahkan ?secret=... di URL.' });
    return;
  }

  const FORWARD_URL = process.env.FORWARD_WEBHOOK_URL;
  if (!FORWARD_URL) {
    res.status(400).json({ ok: false, error: 'FORWARD_WEBHOOK_URL belum di-set di Environment Variables' });
    return;
  }

  const samplePayload = {
    device: '628XXXXXXXXXX',
    sender: process.env.GROUP_ID || '120363409073192200@g.us',
    member: '6281234567890',
    name: 'TES BOT REKAP',
    message: '[TES OTOMATIS dari bot rekap - boleh diabaikan/dihapus] Halo, ini pesan tes forwarding.',
  };

  try {
    const resp = await fetch(FORWARD_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(samplePayload),
    });
    const text = await resp.text();
    res.status(200).json({
      ok: true,
      sentTo: FORWARD_URL,
      samplePayload,
      oldWebhookStatus: resp.status,
      oldWebhookResponseBody: text,
      note: 'Sekarang cek langsung di sistem lama kamu (Sheet/dashboard) apakah "TES OTOMATIS dari bot rekap" ini muncul dan terbaca benar.',
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err) });
  }
};
