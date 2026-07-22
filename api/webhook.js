const { parseReportMessage, CATEGORY_DEFS } = require('../lib/parse');
const { witDateString } = require('../lib/date');
const { getRedis } = require('../lib/redis');

// URL ini yang dipasang di webhook Fonnte. Kalau device Fonnte kamu SUDAH
// punya webhook lain yang lagi dipakai (misal integrasi Google Apps Script),
// set FORWARD_WEBHOOK_URL di Environment Variables ke URL lama itu — setiap
// pesan yang masuk otomatis di-"oper" apa adanya ke URL lama itu juga.
module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(200).send('OK - webhook alive');
    return;
  }

  const body = req.body || {};
  const FORWARD_URL = process.env.FORWARD_WEBHOOK_URL;

  const forwardPromise = FORWARD_URL
    ? fetch(FORWARD_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).catch((err) => console.error('forward to old webhook failed', err))
    : Promise.resolve();

  try {
    const GROUP_ID = process.env.GROUP_ID;
    const senderField = body.sender || body.group || body.from || '';
    const text = body.message || body.text || body.body || '';

    if (GROUP_ID && senderField && !String(senderField).includes(GROUP_ID.split('@')[0])) {
      await forwardPromise;
      res.status(200).json({ ok: true, skipped: 'not_target_group', senderField });
      return;
    }

    const parsed = parseReportMessage(text);
    if (!parsed) {
      await forwardPromise;
      res.status(200).json({ ok: true, skipped: 'no_report_block_found', received: body });
      return;
    }

    const redis = getRedis();
    const dateKey = witDateString(new Date());
    const pipeline = redis.pipeline();
    for (const def of CATEGORY_DEFS) {
      if (parsed[def.key] !== undefined) {
        pipeline.incrby(`recap:${dateKey}:${def.key}`, parsed[def.key]);
      }
    }
    pipeline.incr(`recap:${dateKey}:count`);
    await pipeline.exec();

    await forwardPromise;
    res.status(200).json({ ok: true, saved: parsed, dateKey });
  } catch (err) {
    console.error('webhook error', err);
    await forwardPromise;
    res.status(200).json({ ok: false, error: String(err) });
  }
};
