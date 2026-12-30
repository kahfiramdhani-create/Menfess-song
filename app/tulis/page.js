'use client';
import { useEffect, useRef, useState } from 'react';
import { MOODS } from '@/lib/mood';

export default function Tulis() {
  const [q, setQ] = useState('');
  const [songs, setSongs] = useState([]);
  const [song, setSong] = useState(null);
  const [start, setStart] = useState(0);
  const [len, setLen] = useState(30);
  const [form, setForm] = useState({ to: '', from: '', message: '', mood: 'naksir', openDate: '', isPublic: true });
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  useEffect(() => setReplyTo(new URLSearchParams(location.search).get('balas')), []);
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
      body: JSON.stringify({
        ...form, trackId: song.trackId, start, replyTo, len,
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
          <label>Durasi klip
            <select value={len} onChange={(e) => { setLen(+e.target.value); setStart(0); audio.current?.pause(); }}>
              <option value={10}>10 detik</option>
              <option value={20}>20 detik</option>
              <option value={30}>30 detik (penuh)</option>
            </select>
          </label>
          <label>Klip mulai detik {start} sampai {start + len}
            <input type="range" min={0} max={30 - len} disabled={len === 30} value={start} onChange={(e) => setStart(+e.target.value)} />
          </label>
          <audio ref={audio} src={song.preview}
                 onTimeUpdate={(e) => e.target.currentTime >= start + len && e.target.pause()} />
          <button className="btn" onClick={play}>▶ Dengarkan klip</button>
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
