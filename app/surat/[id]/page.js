import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import Letter from '@/components/Letter';
import { locked, formatDate } from '@/lib/date';

export const metadata = { title: 'Ada surat untukmu', robots: { index: false } };

export default async function Page({ params }) {
  const { id } = await params;
  // Cek kunci dulu: isi surat terkunci tidak boleh sampai ke browser
  const { data: gate } = await db().from('letters')
    .select('to_name,open_at').eq('id', id).eq('hidden', false).maybeSingle();
  if (!gate) notFound();
  if (locked(gate.open_at)) return (
    <main className="center">
      <div>
        <h1>🔒 Untuk {gate.to_name}</h1>
        <p style={{ textAlign: 'center' }}>Surat ini baru bisa dibuka {formatDate(gate.open_at)}.</p>
      </div>
    </main>
  );
  const res = await db().from('letters').select('id,from_name,message,song_title,artist')
    .eq('reply_to', id).eq('hidden', false).order('created_at').limit(50);
  const replies = res.data ?? [];
  const { data } = await db().from('letters')
    .select('id,to_name,from_name,message,is_public,song_title,artist,preview_url,clip_start,clip_len,video_id,mood,hearts,reply_to')
    .eq('id', id).eq('hidden', false).maybeSingle();
  if (!data) notFound();
  return <Letter letter={data} replies={replies} />;
}
