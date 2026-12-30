import { db } from '@/lib/db';
import { allowed } from '@/lib/limit';

export async function POST(req) {
  const { id } = await req.json().catch(() => ({}));
  if (!/^[0-9a-f-]{36}$/i.test(id ?? '')) return Response.json({ ok: false }, { status: 400 });
  // satu ♥ per surat per orang per hari
  if (!(await allowed(req, `hati:${id}`, 1, 86400))) return Response.json({ ok: false }, { status: 429 });
  const { data, error } = await db().rpc('add_heart', { letter_id: id });
  return Response.json({ ok: !error, hearts: data }, { status: error ? 500 : 200 });
}
