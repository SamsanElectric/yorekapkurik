const CATEGORY_DEFS = [
  { key: 'wo_pln_mobile', label: '⚡ WO PLN Mobile Selesai', patterns: [/wo\s*pln\s*mobile[^:\n]*:\s*([\d\-]+)/i] },
  { key: 'wo_cc_123', label: '⚡ WO CC 123 Selesai', patterns: [/wo\s*cc\s*123[^:\n]*:\s*([\d\-]+)/i] },
  { key: 'nyala_sementara', label: '📱 Nyala Sementara', patterns: [/nyala\s*sementara[^:\n]*:\s*([\d\-]+)/i] },
  { key: 'bintang5', label: '⭐ Bintang 5', patterns: [/⭐{5}\s*:\s*([\d\-]+)/, /bintang\s*5[^:\n]*:\s*([\d\-]+)/i] },
  { key: 'p0', label: '🦺 P0', patterns: [/\bp0\b[^:\n]*:\s*([\d\-]+)/i] },
  { key: 'soe', label: '👷 SOE', patterns: [/\bsoe\b[^:\n]*:\s*([\d\-]+)/i] },
  { key: 'appsheet', label: '🖥️ APPSHEET', patterns: [/appsheet[^:\n]*:\s*([\d\-]+)/i] },
];

function parseValue(raw) {
  if (raw === undefined || raw === null) return null;
  const trimmed = String(raw).trim();
  if (trimmed === '-' || trimmed === '') return 0;
  const n = parseInt(trimmed, 10);
  return Number.isNaN(n) ? null : n;
}

// Parses a single WhatsApp message and returns an object of {categoryKey: number}
// for every category found in the text. Returns null if no category matched at all.
function parseReportMessage(text) {
  if (!text) return null;
  const result = {};
  let matchedAny = false;
  for (const def of CATEGORY_DEFS) {
    for (const p of def.patterns) {
      const m = text.match(p);
      if (m) {
        const v = parseValue(m[1]);
        if (v !== null) {
          result[def.key] = v;
          matchedAny = true;
        }
        break;
      }
    }
  }
  return matchedAny ? result : null;
}

module.exports = { CATEGORY_DEFS, parseReportMessage };
