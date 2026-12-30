import { db } from '@/lib/db';
import { allowed } from '@/lib/limit';
import { notify } from '@/lib/notify';

export async function POST(req) {
  const { id } = await req.json().catch(() => ({}));
  // Satu orang hanya bisa melaporkan satu surat sekali sehari, maksimal 10 laporan per jam
  if (!(await allowed(req, `lapor:${id}`, 1, 86400)) || !(await allowed(req, 'lapor', 10, 3600)))
    return Response.json({ ok: false }, { status: 429 });
  const { error } = await db().rpc('report_letter', { letter_id: id });
  if (!error) await notify(`Ada laporan untuk surat ${id}. Buka: ${process.env.SITE_URL || 'http://127.0.0.1:3000'}/admin`);
  return Response.json({ ok: !error }, { status: error ? 400 : 200 });
}
