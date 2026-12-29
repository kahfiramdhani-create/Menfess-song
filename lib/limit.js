import 'server-only';
import { createHmac } from 'node:crypto';
import { db } from './db';

// true kalau masih di bawah batas. IP disimpan sebagai hash, bukan aslinya.
export async function allowed(req, action, max, seconds) {
  const ip = req.headers.get('x-real-ip')
    ?? req.headers.get('x-forwarded-for')?.split(',')[0].trim()
    ?? 'local';
  const who = createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY).update(ip).digest('hex');
  const { data, error } = await db().rpc('take_slot', {
    p_who: who, p_action: action, p_max: max, p_seconds: seconds,
  });
  if (error) console.error('rate limit:', error.message);
  return data === true;
}
