import { db } from '@/lib/db';
import { allowed } from '@/lib/limit';

const KATA_KASAR = ['anjing', 'bangsat', 'kontol', 'memek'];
const fail = (error, status = 400) => Response.json({ error }, { status });

export async function POST(req) {
  const body = await req.json().catch(() => null);
  const to = String(body?.to ?? '').trim();
  const from = String(body?.from ?? '').trim();
  const message = String(body?.message ?? '').trim();
  const start = Math.min(20, Math.max(0, Math.floor(Number(body?.start) || 0)));
  const trackId = Number(body?.trackId);

  if (!to || to.length > 40 || from.length > 40) return fail('Nama maksimal 40 huruf');
  if (!message || message.length > 500) return fail('Pesan 1 sampai 500 huruf');
  if (!Number.isSafeInteger(trackId)) return fail('Pilih lagu dulu');
  const all = `${to} ${from} ${message}`.toLowerCase();
  if (KATA_KASAR.some((w) => new RegExp(`\\b${w}\\b`).test(all))) return fail('Ada kata kasar');

  if (!(await allowed(req, 'kirim', 5, 3600)))
    return fail('Belum bisa mengirim. Maksimal 5 surat per jam.', 429);

  // Data lagu diambil ulang di server agar URL audio tidak bisa dipalsukan
  const res = await fetch(`https://itunes.apple.com/lookup?id=${trackId}&country=ID`);
  const song = res.ok ? (await res.json()).results?.[0] : null;
  if (!song?.previewUrl) return fail('Lagu tidak ditemukan');

  const { data, error } = await db().from('letters').insert({
    to_name: to, from_name: from || null, message,
    is_public: body.isPublic === true,
    track_id: trackId, song_title: song.trackName, artist: song.artistName,
    artwork: song.artworkUrl100, preview_url: song.previewUrl, clip_start: start,
  }).select('id').single();

  if (error) return fail('Gagal menyimpan surat', 500);
  return Response.json(data);
}
