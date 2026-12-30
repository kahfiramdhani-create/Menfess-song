import { db } from '@/lib/db';
import { allowed } from '@/lib/limit';
import { lookup } from '@/lib/youtube';
import { MOODS } from '@/lib/mood';

const KATA_KASAR = ['anjing', 'bangsat', 'kontol', 'memek'];
const fail = (error, status = 400) => Response.json({ error }, { status });

export async function POST(req) {
  const body = await req.json().catch(() => null);
  const to = String(body?.to ?? '').trim();
  const from = String(body?.from ?? '').trim();
  const message = String(body?.message ?? '').trim();
  const videoId = String(body?.videoId ?? '');
  const start = Math.floor(Number(body?.start));
  const len = Math.floor(Number(body?.end)) - start;

  if (!to || to.length > 40 || from.length > 40) return fail('Nama maksimal 40 huruf');
  if (!message || message.length > 500) return fail('Pesan 1 sampai 500 huruf');
  if (!/^[\w-]{11}$/.test(videoId)) return fail('Pilih lagu dulu');
  if (!(start >= 0 && start <= 36000 && len >= 5 && len <= 600)) return fail('Potongan lagu harus 5 detik sampai 10 menit');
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

  // Data lagu diambil ulang di server
  const song = await lookup(videoId);
  if (!song) return fail('Video tidak bisa diputar di website lain');

  const { data, error } = await db().from('letters').insert({
    to_name: to, from_name: from || null, message,
    is_public: !replyTo && body.isPublic === true,
    reply_to: replyTo,
    open_at: replyTo ? null : openAt,
    mood: Object.hasOwn(MOODS, body.mood) ? body.mood : 'naksir',
    video_id: videoId, song_title: song.title, artist: song.artist,
    artwork: song.artwork, clip_start: start, clip_len: len,
  }).select('id').single();

  if (error) return fail('Gagal menyimpan surat', 500);
  return Response.json(data);
}
