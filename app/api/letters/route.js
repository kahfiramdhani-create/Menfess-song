import { db } from '@/lib/db';
import { allowed } from '@/lib/limit';
import { MOODS } from '@/lib/mood';

const KATA_KASAR = ['anjing', 'bangsat', 'kontol', 'memek'];
const fail = (error, status = 400) => Response.json({ error }, { status });

export async function POST(req) {
  const body = await req.json().catch(() => null);
  const to = String(body?.to ?? '').trim();
  const from = String(body?.from ?? '').trim();
  const message = String(body?.message ?? '').trim();
  const len = [10, 20, 30].includes(body?.len) ? body.len : 30;
  const start = Math.min(30 - len, Math.max(0, Math.floor(Number(body?.start) || 0)));
  const trackId = Number(body?.trackId);

  if (!to || to.length > 40 || from.length > 40) return fail('Nama maksimal 40 huruf');
  if (!message || message.length > 500) return fail('Pesan 1 sampai 500 huruf');
  if (!Number.isSafeInteger(trackId)) return fail('Pilih lagu dulu');
  const all = `${to} ${from} ${message}`.toLowerCase();
  if (KATA_KASAR.some((w) => new RegExp(`\\b${w}\\b`).test(all))) return fail('Ada kata kasar');

  if (!(await allowed(req, 'kirim', 5, 3600)))
    return fail('Belum bisa mengirim. Maksimal 5 surat per jam.', 429);

  let openAt = null;
  if (body.openAt) {
    const t = Date.parse(body.openAt);
    if (!(t > Date.now() && t < Date.now() + 366 * 864e5))
      return fail('Tanggal buka harus antara besok dan satu tahun lagi');
    openAt = new Date(t).toISOString();
  }

  // Balasan tidak masuk beranda, hanya untuk surat asli yang sudah bisa dibuka
  let replyTo = null;
  if (body.replyTo) {
    const { data: parent } = await db().from('letters').select('id,open_at,reply_to')
      .eq('id', String(body.replyTo)).eq('hidden', false).maybeSingle();
    if (!parent || parent.reply_to || new Date(parent.open_at) > new Date())
      return fail('Surat ini tidak bisa dibalas');
    replyTo = parent.id;
  }

  // Data lagu diambil ulang di server agar URL audio tidak bisa dipalsukan
  const res = await fetch(`https://itunes.apple.com/lookup?id=${trackId}&country=ID`);
  const song = res.ok ? (await res.json()).results?.[0] : null;
  if (!song?.previewUrl) return fail('Lagu tidak ditemukan');

  const { data, error } = await db().from('letters').insert({
    to_name: to, from_name: from || null, message,
    is_public: !replyTo && body.isPublic === true,
    reply_to: replyTo,
    open_at: replyTo ? null : openAt,
    mood: Object.hasOwn(MOODS, body.mood) ? body.mood : 'naksir',
    track_id: trackId, song_title: song.trackName, artist: song.artistName,
    artwork: song.artworkUrl100, preview_url: song.previewUrl, clip_start: start, clip_len: len,
  }).select('id').single();

  if (error) return fail('Gagal menyimpan surat', 500);
  return Response.json(data);
}
