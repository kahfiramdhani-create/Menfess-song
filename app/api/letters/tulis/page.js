'use client';
import { useRef, useState } from 'react';

export default function Tulis() {
  const [q, setQ] = useState('');
  const [songs, setSongs] = useState([]);
  const [song, setSong] = useState(null);
  const [start, setStart] = useState(0);
  const [form, setForm] = useState({ to: '', from: '', message: '', isPublic: true });
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState('');
  const audio = useRef(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function search() {
    setStatus('Mencari…');
    const res = await fetch(`/api/songs?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    setSongs(res.ok ? data : []);
    setStatus(res.ok ? (data.length ? '' : 'Lagu tidak ditemukan') : data.error);
  }

  function play() {
    audio.current.currentTime = start;
    audio.current.play();
  }

  async function send() {
    if (!song) return setStatus('Pilih lagu dulu');
    setBusy(true);
    const res = await fetch('/api/letters', {
      method: 'POST',
      body: JSON.stringify({ ...form, trackId: song.trackId, start }),
    });
    const data = await res.json().catch(() => ({ error: 'Server bermasalah' }));
    setBusy(false);
    if (!res.ok) return setStatus(data.error);
    setStatus('');
    setLink(`${location.origin}/surat/${data.id}`);
  }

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

      <div className="search">
        <input placeholder="Cari lagu" value={q} onChange={(e) => setQ(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && search()} />
        <button className="btn" onClick={search}>Cari</button>
      </div>
      {songs.map((s) => (
        <button key={s.trackId} className="song"
                onClick={() => { setSong(s); setSongs([]); setStart(0); }}>
          <img src={s.artwork} alt="" width={44} height={44} />
          <span>{s.title}<small>{s.artist}</small></span>
        </button>
      ))}
      {song && (
        <div className="card">
          <b>{song.title}</b> · {song.artist}
          <label>Klip mulai detik {start} sampai {start + 10}
            <input type="range" min={0} max={20} value={start} onChange={(e) => setStart(+e.target.value)} />
          </label>
          <audio ref={audio} src={song.preview}
                 onTimeUpdate={(e) => e.target.currentTime >= start + 10 && e.target.pause()} />
          <button className="btn" onClick={play}>▶ Dengarkan klip</button>
        </div>
      )}

      <label className="check">
        <input type="checkbox" checked={form.isPublic}
               onChange={(e) => setForm({ ...form, isPublic: e.target.checked })} />
        Tampilkan di publik (matikan untuk kirim pribadi)
      </label>
      <p role="status">{status}</p>
      <button className="btn" disabled={busy} onClick={send}>{busy ? 'Mengirim…' : 'Kirim surat'}</button>
    </main>
  );
}
