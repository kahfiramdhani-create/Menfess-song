import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import Letter from '@/components/Letter';

export const metadata = { title: 'Ada surat untukmu', robots: { index: false } };

export default async function Page({ params }) {
  const { id } = await params;
  const { data } = await db().from('letters')
    .select('id,to_name,from_name,message,is_public,song_title,artist,preview_url,clip_start')
    .eq('id', id).eq('hidden', false).maybeSingle();
  if (!data) notFound();
  return <Letter letter={data} />;
}
