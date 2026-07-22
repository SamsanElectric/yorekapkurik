const { Redis } = require('@upstash/redis');

// Reads either Vercel KV's default env var names or plain Upstash names,
// so this works whether you connect storage via the Vercel dashboard
// (KV_REST_API_URL/TOKEN) or set Upstash vars yourself.
function getRedis() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    throw new Error('Redis env vars belum ada. Hubungkan Upstash Redis lewat tab Storage di Vercel dashboard, atau set UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN manual di Settings > Environment Variables.');
  }
  return new Redis({ url, token });
}

module.exports = { getRedis };
