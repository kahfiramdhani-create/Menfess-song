import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Home({ searchParams }) {
  const cari = (await searchParams).cari?.trim() ?? '';
  let query = db().from('letters').select('id,to_name')
    .eq('is_public', true).eq('hidden', false)
    .order('created_at', { ascending: false }).limit(24);
  if (cari) query = query.ilike('to_name', `%${cari.replace(/[%_\\]/g, '')}%`);
  const { data, error } = await query;

  return (
    <main>
      <form className="search">
        <input name="cari" defaultValue={cari} placeholder="Cari namamu…" />
        <button className="btn">Cari</button>
      </form>
      {error && <p>Surat gagal dimuat. Cek pengaturan Supabase.</p>}
      {data?.length === 0 && <p>Belum ada surat.</p>}
      <div className="sky">
        {data?.map((l, i) => (
          <a key={l.id} href={`/surat/${l.id}`} className="envelope"
             style={{ animationDelay: `-${(i % 7) * 0.9}s`, animationDuration: `${5 + (i % 4)}s` }}>
            <span>Untuk: {l.to_name}</span>
          </a>
        ))}
      </div>
    </main>
  );
}
