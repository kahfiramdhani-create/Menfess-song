'use client';
import { useState } from 'react';

export default function Admin() {
  const [password, setPassword] = useState('');
  const [rows, setRows] = useState(null);
  const [status, setStatus] = useState('');

  async function call(action, id) {
    if (action === 'delete' && !window.confirm('Hapus permanen beserta balasannya?')) return;
    const res = await fetch('/api/admin', { method: 'POST', body: JSON.stringify({ password, action, id }) });
    const data = await res.json().catch(() => ({ error: 'Server bermasalah' }));
    setStatus(res.ok ? '' : data.error);
    if (res.ok) setRows(data);
  }

  return (
    <main className="form">
      <h1>Admin</h1>
      <div className="search">
        <input type="password" placeholder="Kata sandi" value={password}
               onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && call()} />
        <button className="btn" onClick={() => call()}>Muat</button>
      </div>
      <p role="status">{status}</p>
      {rows?.length === 0 && <p>Tidak ada laporan.</p>}
      {rows?.map((r) => (
        <div key={r.id} className="card">
          <b>{r.reply_to ? 'Balasan' : 'Surat'} untuk {r.to_name}, dari {r.from_name || 'Seseorang'}</b>
          <span className="message">{r.message}</span>
          <small>{r.reports} laporan{r.hidden ? ', tersembunyi' : ''}</small>
          <div className="search">
            <button className="btn" onClick={() => call('hide', r.id)}>Sembunyikan</button>
            <button className="btn" onClick={() => call('restore', r.id)}>Pulihkan</button>
            <button className="btn" onClick={() => call('delete', r.id)}>Hapus</button>
          </div>
        </div>
      ))}
    </main>
  );
}
