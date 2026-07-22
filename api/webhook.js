const { parseReportMessage, CATEGORY_DEFS } = require('../lib/parse');
const { witDateString } = require('../lib/date');
const { getRedis } = require('../lib/redis');

// This endpoint is the URL you paste into Fonnte's "Webhook" setting.
// Fonnte calls it (POST) for every incoming WhatsApp message on your device.
module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(200).send('OK - webhook alive');
    return;
  }

  try {
    const body = req.body || {};
    const GROUP_ID = process.env.GROUP_ID;

    // Fonnte's payload field names can vary a bit by plan/version, so we
    // check a few common ones.
    const senderField = body.sender || body.group || body.from || '';
    const text = body.message || body.text || body.body || '';

    // Only process messages from the target group (skip everything else).
    if (GROUP_ID && senderField && !String(senderField).includes(GROUP_ID.split('@')[0])) {
      res.status(200).json({ ok: true, skipped: 'not_target_group', senderField });
      return;
    }

    const parsed = parseReportMessage(text);
    if (!parsed) {
      // Not a report message (e.g. plain chit-chat) - ignore it.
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

    res.status(200).json({ ok: true, saved: parsed, dateKey });
  } catch (err) {
    console.error('webhook error', err);
    // Always answer 200 to Fonnte so it doesn't retry/disable the webhook.
    res.status(200).json({ ok: false, error: String(err) });
  }
};
