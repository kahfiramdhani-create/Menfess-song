'use client';
import { useEffect, useRef, useState } from 'react';
import { MOODS } from '@/lib/mood';
import YouTube from '@/components/YouTube';

export default function Tulis() {
  const [q, setQ] = useState('');
  const [songs, setSongs] = useState([]);
  const [song, setSong] = useState(null);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(30);
  const [duration, setDuration] = useState(600);
  const [form, setForm] = useState({ to: '', from: '', message: '', mood: 'naksir', openDate: '', isPublic: true });
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  useEffect(() => setReplyTo(new URLSearchParams(location.search).get('balas')), []);
  const video = useRef(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function search() {
    setStatus('Mencari…');
    const res = await fetch(`/api/songs?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    setSongs(res.ok ? data : []);
    setStatus(res.ok ? (data.length ? '' : 'Lagu tidak ditemukan') : data.error);
  }

  const clock = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  // Mulai dan selesai selalu berjarak minimal 5 detik
  const cutStart = (t) => { setStart(t); if (end < t + 5) setEnd(t + 5); };
  const cutEnd = (t) => { setEnd(t); if (start > t - 5) setStart(Math.max(0, t - 5)); };

  async function send() {
    if (!song) return setStatus('Pilih lagu dulu');
    setBusy(true);
    const res = await fetch('/api/letters', {
      method: 'POST',
      body: JSON.stringify({
        ...form, videoId: song.videoId, start, end, replyTo,
        openAt: form.openDate ? new Date(`${form.openDate}T00:00`).toISOString() : null,
      }),
    });
    const data = await res.json().catch(() => ({ error: 'Server bermasalah' }));
    setBusy(false);
    if (!res.ok) return setStatus(data.error);
    setStatus('');
    setLink(`${location.origin}/surat/${data.id}`);
  }

  if (link && replyTo) return (
    <main>
      <h1>Balasan terkirim 💌</h1>
      <p>Balasanmu sekarang tampil di bawah surat itu.</p>
      <a className="btn" href={`/surat/${replyTo}`}>Lihat surat</a>
    </main>
  );

  if (link) return (
    <main>
      <h1>Surat terkirim 💌</h1>
      <p><a href={link}>{link}</a></p>
      <button className="btn" onClick={() => navigator.clipboard.writeText(link)}>Salin link</button>
    </main>
  );

  return (
    <main className="form">
      <input placeholder="Untuk siapa?" maxLength={40} value={form.to} onChange={set('to')} />
      <input placeholder="Dari (boleh kosong)" maxLength={40} value={form.from} onChange={set('from')} />
      <textarea placeholder="Isi suratmu…" maxLength={500} rows={6} value={form.message} onChange={set('message')} />

      <div className="moods" role="group" aria-label="Suasana surat">
        {Object.entries(MOODS).map(([key, label]) => (
          <button key={key} type="button" data-mood={key} aria-pressed={form.mood === key}
                  onClick={() => setForm({ ...form, mood: key })}>{label}</button>
        ))}
      </div>

      <div className="search">
        <input placeholder="Cari lagu atau tempel link YouTube" value={q} onChange={(e) => setQ(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && search()} />
        <button className="btn" onClick={search}>Cari</button>
      </div>
      {songs.map((s) => (
        <button key={s.videoId} className="song"
                onClick={() => { setSong(s); setSongs([]); setStart(0); setEnd(30); setDuration(600); }}>
          <img src={s.artwork} alt="" width={44} height={44} />
          <span>{s.title}<small>{s.artist}</small></span>
        </button>
      ))}
      {song && (
        <div className="card">
          <span><b>{song.title}</b> · {song.artist}</span>
          <YouTube key={song.videoId} ref={video} videoId={song.videoId} start={start} end={end} onDuration={setDuration} />
          <label>Mulai {clock(start)}
            <input type="range" min={0} max={Math.max(0, duration - 5)} value={start} onChange={(e) => cutStart(+e.target.value)} />
          </label>
          <label>Selesai {clock(end)}
            <input type="range" min={5} max={duration} value={end} onChange={(e) => cutEnd(+e.target.value)} />
          </label>
          <div className="search">
            <button type="button" className="btn" onClick={() => cutStart(video.current.time())}>Mulai di sini</button>
            <button type="button" className="btn" onClick={() => cutEnd(Math.max(5, video.current.time()))}>Selesai di sini</button>
          </div>
          <button type="button" className="btn" onClick={() => video.current.play()}>▶ Dengarkan potongan</button>
        </div>
      )}

      {!replyTo && <>
      <label>Kapsul waktu: baru bisa dibuka tanggal (boleh kosong)
        <input type="date" value={form.openDate} onChange={set('openDate')}
               min={new Date(Date.now() + 864e5).toLocaleDateString('en-CA')} />
      </label>

      <label className="check">
        <input type="checkbox" checked={form.isPublic}
               onChange={(e) => setForm({ ...form, isPublic: e.target.checked })} />
        Tampilkan di publik (matikan untuk kirim pribadi)
      </label>
      </>}
      <p><small>{replyTo
        ? 'Balasan akan terhapus otomatis bersama suratnya, paling lama 7 hari.'
        : 'Surat terhapus otomatis setelah 7 hari. Kapsul waktu dihitung sejak tanggal bukanya.'}</small></p>
      <p role="status">{status}</p>
      <button className="btn" disabled={busy} onClick={send}>{busy ? 'Mengirim…' : 'Kirim surat'}</button>
    </main>
  );
}
