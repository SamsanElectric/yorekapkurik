const { CATEGORY_DEFS } = require('./parse');
const { witDateString, formatWitDateIndo } = require('./date');
const { getRedis } = require('./redis');

function buildRecapMessage(dateKey, sums, count) {
  const get = (k) => sums[k] ?? 0;
  const p0 = get('p0');
  const appsheet = get('appsheet');
  const ratioLine = p0 > 0
    ? `📊 Rasio APPSHEET/P0      : ${(appsheet / p0).toFixed(2)} (${appsheet}/${p0})`
    : `📊 Rasio APPSHEET/P0      : N/A (P0 = 0)`;

  return `🚀 *KURIR HEBAT - MERAUKE MEROKET* 🚀
📅 Rekap Piket: ${formatWitDateIndo(dateKey)}

⚡ WO PLN Mobile Selesai   : ${get('wo_pln_mobile')}
⚡ WO CC 123 Selesai       : ${get('wo_cc_123')}
📱 Nyala Sementara         : ${get('nyala_sementara')}
⭐ Bintang 5               : ${get('bintang5')}
🦺 P0                      : ${p0}
👷 SOE                     : ${get('soe')}
🖥️ APPSHEET                : ${appsheet}

${ratioLine}

✅ Total Laporan Masuk: ${count} laporan

⚠️ *Pesan Keselamatan* ⚠️
Utamakan keselamatan kerja di setiap piket. Gunakan APD lengkap, patuhi SOP, dan selalu koordinasi dengan tim sebelum bertindak di lapangan. Tetap waspada, sampai rumah dengan selamat. 🙏`;
}

// dateOffsetDays: -1 = kemarin (dipakai cron harian), 0 = hari ini (dipakai saat test manual)
async function runRecap(dateOffsetDays) {
  const FONNTE_TOKEN = process.env.FONNTE_TOKEN;
  const GROUP_ID = process.env.GROUP_ID;
  if (!FONNTE_TOKEN || !GROUP_ID) {
    throw new Error('FONNTE_TOKEN atau GROUP_ID belum di-set di Environment Variables');
  }

  const redis = getRedis();
  const dateKey = witDateString(new Date(), dateOffsetDays);

  const sums = {};
  for (const def of CATEGORY_DEFS) {
    const v = await redis.get(`recap:${dateKey}:${def.key}`);
    sums[def.key] = v ? Number(v) : 0;
  }
  const countRaw = await redis.get(`recap:${dateKey}:count`);
  const count = countRaw ? Number(countRaw) : 0;

  const message = buildRecapMessage(dateKey, sums, count);

  const resp = await fetch('https://api.fonnte.com/send', {
    method: 'POST',
    headers: {
      Authorization: FONNTE_TOKEN,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      target: GROUP_ID,
      message,
      countryCode: '62',
    }),
  });
  const fonnteResult = await resp.json();

  return { dateKey, sums, count, message, fonnteResult };
}

module.exports = { runRecap, buildRecapMessage };
