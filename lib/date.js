const WIT_OFFSET_MS = 9 * 60 * 60 * 1000; // Asia/Jayapura = UTC+9

// Returns "YYYY-MM-DD" for the WIT calendar date of `date`, optionally
// shifted by `offsetDays` (e.g. -1 for "yesterday in WIT").
function witDateString(date, offsetDays = 0) {
  const ms = date.getTime() + WIT_OFFSET_MS + offsetDays * 24 * 60 * 60 * 1000;
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const MONTHS_ID = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

function formatWitDateIndo(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${d} ${MONTHS_ID[m - 1]} ${y}`;
}

module.exports = { witDateString, formatWitDateIndo };
