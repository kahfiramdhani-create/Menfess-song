'use client';
import { useRef, useState } from 'react';
import { makeStory } from '@/lib/story';
import YouTube from './YouTube';

export default function Letter({ letter, replies }) {
  const [open, setOpen] = useState(false);
  const [reported, setReported] = useState(false);
  const [hearts, setHearts] = useState(letter.hearts);
  const [liked, setLiked] = useState(false);
  const audio = useRef(null);
  const video = useRef(null);
  const start = letter.clip_start;

  function play() {
    if (letter.video_id) return video.current?.play();
    audio.current.currentTime = start;
    audio.current.play().catch(() => {});
  }

  async function love() {
    setLiked(true);
    const res = await fetch('/api/heart', { method: 'POST', body: JSON.stringify({ id: letter.id }) });
    if (res.ok) setHearts((await res.json()).hearts);
    else if (res.status !== 429) setLiked(false);
  }

  async function story() {
    const file = await makeStory(letter);
    if (navigator.canShare?.({ files: [file] })) {
      try { return await navigator.share({ files: [file] }); }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const url = URL.createObjectURL(file);
    Object.assign(document.createElement('a'), { href: url, download: file.name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  async function report() {
    const res = await fetch('/api/report', { method: 'POST', body: JSON.stringify({ id: letter.id }) });
    if (res.ok) setReported(true);
  }

  return (
    <main className="center">
      {!letter.video_id && <audio ref={audio} src={letter.preview_url}
             onTimeUpdate={(e) => e.target.currentTime >= start + letter.clip_len && e.target.pause()} />}
      {!open ? (
        <button data-mood={letter.mood} className={`envelope big ${letter.is_public ? '' : 'sealed'}`}
                onClick={() => { setOpen(true); play(); }}>
          <span>Untuk: {letter.to_name}</span>
          <small>{letter.is_public ? 'Ketuk untuk membuka' : 'Surat khusus untukmu, ketuk segelnya'}</small>
        </button>
      ) : (
        <article className="paper" data-mood={letter.mood}>
          <p>Untuk <b>{letter.to_name}</b>,</p>
          <p className="message">{letter.message}</p>
          <p>— {letter.from_name || 'Seseorang'}</p>
          <p>🎵 {letter.song_title} · {letter.artist}</p>
          {letter.video_id && (
            <YouTube ref={video} videoId={letter.video_id} start={start} end={start + letter.clip_len} autoPlay />
          )}
          <button className="btn" onClick={play}>Putar lagi</button>{' '}
          <button className="btn heart" onClick={love} disabled={liked} aria-label="Beri hati">♥ {hearts}</button>{' '}
          <button className="btn" onClick={story}>Bagikan ke Story</button>{' '}
          <button className="link" onClick={report} disabled={reported}>
            {reported ? 'Sudah dilaporkan' : 'Laporkan'}
          </button>
          {!letter.reply_to && (
            <p><a className="btn" href={`/tulis?balas=${letter.id}`}>Balas dengan lagu</a></p>
          )}
        </article>
      )}
      {open && replies.length > 0 && (
        <section className="replies">
          <h2>Balasan ({replies.length})</h2>
          {replies.map((r) => (
            <a key={r.id} className="card" href={`/surat/${r.id}`}>
              <span className="message">{r.message}</span>
              <small>Dari {r.from_name || 'Seseorang'}, lagu {r.song_title} oleh {r.artist}</small>
            </a>
          ))}
        </section>
      )}
    </main>
  );
}
