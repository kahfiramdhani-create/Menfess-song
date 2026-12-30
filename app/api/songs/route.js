import { allowed } from '@/lib/limit';
import { videoIdFrom, lookup } from '@/lib/youtube';

const decode = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const fail = (error, status) => Response.json({ error }, { status });

export async function GET(req) {
  const q = new URL(req.url).searchParams.get('q')?.trim().slice(0, 200);
  if (!q) return Response.json([]);

  // Link YouTube tidak memakan jatah pencarian
  const id = videoIdFrom(q);
  if (id) {
    const song = await lookup(id);
    return song ? Response.json([song]) : fail('Video tidak bisa diputar di website lain', 404);
  }

  if (!process.env.YOUTUBE_API_KEY) return fail('Pencarian belum aktif, tempel link YouTube saja', 500);
  if (!(await allowed(req, 'cari', 10, 3600))) return fail('Batas pencarian tercapai, tempel link YouTube saja', 429);

  const params = new URLSearchParams({
    part: 'snippet', type: 'video', videoEmbeddable: 'true', videoCategoryId: '10', maxResults: '8', q: q.toLowerCase(),
  });
  // Kata kunci yang sama disimpan sehari supaya hemat jatah
  const res = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}&key=${process.env.YOUTUBE_API_KEY}`,
    { next: { revalidate: 86400 } });
  if (!res.ok) return fail('Pencarian gagal atau jatah habis, tempel link YouTube saja', 502);
  const { items } = await res.json();
  return Response.json(items.map((v) => ({
    videoId: v.id.videoId, title: decode(v.snippet.title), artist: decode(v.snippet.channelTitle),
    artwork: v.snippet.thumbnails.default.url,
  })));
}
