'use client';
import { useEffect, useImperativeHandle, useRef } from 'react';

let api;
const loadApi = () =>
  (api ??= new Promise((done) => {
    if (window.YT?.Player) return done(window.YT);
    window.onYouTubeIframeAPIReady = () => done(window.YT);
    document.head.append(Object.assign(document.createElement('script'), { src: 'https://www.youtube.com/iframe_api' }));
  }));

// Pemutar harus selalu terlihat (aturan YouTube)
export default function YouTube({ ref, videoId, start, end, autoPlay, onDuration }) {
  const box = useRef(null);
  const player = useRef(null);

  useEffect(() => {
    let dead = false;
    loadApi().then((YT) => {
      if (dead) return;
      const host = box.current.appendChild(document.createElement('div'));
      const report = (e) => e.target.getDuration?.() > 0 && onDuration?.(Math.floor(e.target.getDuration()));
      const p = new YT.Player(host, {
        videoId, width: '100%', height: '100%',
        playerVars: { playsinline: 1, rel: 0, start, end, autoplay: autoPlay ? 1 : 0 },
        events: { onReady: (e) => { player.current = p; report(e); }, onStateChange: report },
      });
    });
    return () => {
      dead = true;
      player.current = null;
      box.current?.replaceChildren();
    };
  }, [videoId]);

  useImperativeHandle(ref, () => ({
    play: () => player.current?.loadVideoById({ videoId, startSeconds: start, endSeconds: end }),
    time: () => Math.floor(player.current?.getCurrentTime() ?? 0),
  }));

  return <div className="yt" ref={box} />;
}
