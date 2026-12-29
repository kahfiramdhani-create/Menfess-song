'use client';
import { useRef, useState } from 'react';

export default function Letter({ letter }) {
  const [open, setOpen] = useState(false);
  const [reported, setReported] = useState(false);
  const audio = useRef(null);
  const start = letter.clip_start;

  function play() {
    audio.current.currentTime = start;
    audio.current.play().catch(() => {});
  }

  async function report() {
    const res = await fetch('/api/report', { method: 'POST', body: JSON.stringify({ id: letter.id }) });
    if (res.ok) setReported(true);
  }

  return (
    <main className="center">
      <audio ref={audio} src={letter.preview_url}
             onTimeUpdate={(e) => e.target.currentTime >= start + 10 && e.target.pause()} />
      {!open ? (
        <button className={`envelope big ${letter.is_public ? '' : 'sealed'}`}
                onClick={() => { setOpen(true); play(); }}>
          <span>Untuk: {letter.to_name}</span>
          <small>{letter.is_public ? 'Ketuk untuk membuka' : 'Surat khusus untukmu, ketuk segelnya'}</small>
        </button>
      ) : (
        <article className="paper">
          <p>Untuk <b>{letter.to_name}</b>,</p>
          <p className="message">{letter.message}</p>
          <p>— {letter.from_name || 'Seseorang'}</p>
          <p>🎵 {letter.song_title} · {letter.artist}</p>
          <button className="btn" onClick={play}>Putar lagi</button>{' '}
          <button className="link" onClick={report} disabled={reported}>
            {reported ? 'Sudah dilaporkan' : 'Laporkan'}
          </button>
        </article>
      )}
    </main>
  );
}
