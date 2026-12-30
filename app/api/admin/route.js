import { createHash, timingSafeEqual } from 'node:crypto';
import { db } from '@/lib/db';
import { allowed } from '@/lib/limit';

const hash = (s) => createHash('sha256').update(s).digest();
const fail = (error, status) => Response.json({ error }, { status });

export async function POST(req) {
  const { password, action, id } = await req.json().catch(() => ({}));
  const real = process.env.ADMIN_PASSWORD;
  if (!real || real.length < 12) return fail('ADMIN_PASSWORD belum diisi (minimal 12 karakter)', 500);
  if (!(await allowed(req, 'admin', 60, 3600))) return fail('Terlalu banyak percobaan, coba lagi nanti', 429);
  if (!timingSafeEqual(hash(String(password ?? '')), hash(real))) return fail('Kata sandi salah', 401);

  const table = () => db().from('letters');
  let result = {};
  if (action === 'hide') result = await table().update({ hidden: true }).eq('id', id);
  if (action === 'restore') result = await table().update({ hidden: false, reports: 0 }).eq('id', id);
  if (action === 'delete') result = await table().delete().eq('id', id);
  if (result.error) return fail('Aksi gagal', 500);

  const { data, error } = await table()
    .select('id,to_name,from_name,message,reports,hidden,reply_to')
    .or('reports.gt.0,hidden.eq.true')
    .order('reports', { ascending: false }).limit(100);
  if (error) return fail('Gagal memuat', 500);
  return Response.json(data);
}
