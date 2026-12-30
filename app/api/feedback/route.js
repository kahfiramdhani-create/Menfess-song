import { db } from '@/lib/db';
import { allowed } from '@/lib/limit';
import { notify } from '@/lib/notify';

export async function POST(req) {
  const body = await req.json().catch(() => null);
  const message = String(body?.message ?? '').trim();
  if (!message || message.length > 500) return Response.json({ error: 'Isi 1 sampai 500 huruf' }, { status: 400 });
  if (!(await allowed(req, 'saran', 3, 3600)))
    return Response.json({ error: 'Maksimal 3 saran per jam' }, { status: 429 });
  const { error } = await db().from('feedback').insert({ message });
  if (error) return Response.json({ error: 'Gagal menyimpan' }, { status: 500 });
  await notify(`Saran baru:\n${message}`);
  return Response.json({ ok: true });
}
