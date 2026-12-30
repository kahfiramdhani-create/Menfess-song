import { db } from '@/lib/db';
import { locked } from '@/lib/date';

export const dynamic = 'force-dynamic';

export default async function Home({ searchParams }) {
  const cari = (await searchParams).cari?.trim() ?? '';
  let query = db().from('letters').select('id,to_name,mood,hearts,open_at')
    .eq('is_public', true).eq('hidden', false)
    .order('created_at', { ascending: false }).limit(24);
  if (cari) query = query.ilike('to_name', `%${cari.replace(/[%_\\]/g, '')}%`);
  const { data, error } = await query;

  const { data: replies } = await db().from('letters').select('reply_to')
    .in('reply_to', (data ?? []).map((l) => l.id)).eq('hidden', false);
  const total = {};
  replies?.forEach((r) => { total[r.reply_to] = (total[r.reply_to] ?? 0) + 1; });

  return (
    <main>
      <header className="hero">
        <h1>Ada lagu yang belum sampai</h1>
        <p>Buka amplopnya. Siapa tahu salah satunya untukmu.</p>
      </header>
      <form className="search">
        <input name="cari" defaultValue={cari} placeholder="Cari namamu…" />
        <button className="btn">Cari</button>
      </form>
      {error && <p>Surat gagal dimuat. Cek pengaturan Supabase.</p>}
      {data?.length === 0 && <p className="empty">{cari ? `Belum ada surat untuk “${cari}”.` : 'Langit masih kosong. Kirim surat pertama.'}</p>}
      <div className="sky">
        {data?.map((l, i) => (
          <a key={l.id} href={`/surat/${l.id}`} className="envelope" data-mood={l.mood}
             style={{ animationDelay: `-${(i % 7) * 0.9}s`, animationDuration: `${5 + (i % 4)}s` }}>
            <i className="seal" aria-hidden="true">♪</i>
            <span>{locked(l.open_at) ? '🔒 ' : ''}Untuk {l.to_name}</span>
            {(l.hearts > 0 || total[l.id]) && <b className="count">{l.hearts > 0 && `♥ ${l.hearts} `}{total[l.id] && `💬 ${total[l.id]}`}</b>}
          </a>
        ))}
      </div>
    </main>
  );
}
