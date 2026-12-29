import { db } from '@/lib/db';

export async function POST(req) {
  const { id } = await req.json().catch(() => ({}));
  const { error } = await db().rpc('report_letter', { letter_id: id });
  return Response.json({ ok: !error }, { status: error ? 400 : 200 });
}
