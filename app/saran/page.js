'use client';
import { useState } from 'react';

export default function Saran() {
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function send() {
    setBusy(true);
    const res = await fetch('/api/feedback', { method: 'POST', body: JSON.stringify({ message }) });
    const data = await res.json().catch(() => ({ error: 'Server bermasalah' }));
    setBusy(false);
    setStatus(res.ok ? 'Terima kasih, saranmu sudah terkirim.' : data.error);
    if (res.ok) setMessage('');
  }

  return (
    <main className="form">
      <h1>Saran & masukan</h1>
      <textarea placeholder="Ada ide atau kendala?" maxLength={500} rows={6}
                value={message} onChange={(e) => setMessage(e.target.value)} />
      <p role="status">{status}</p>
      <button className="btn" disabled={busy || !message.trim()} onClick={send}>Kirim saran</button>
    </main>
  );
}
