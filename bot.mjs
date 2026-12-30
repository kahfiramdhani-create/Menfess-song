// Jalankan: node --env-file=.env.local bot.mjs
const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat, SITE_URL } = process.env;
if (!token || !chat) throw new Error('Isi TELEGRAM_BOT_TOKEN dan TELEGRAM_CHAT_ID di .env.local');
const link = `${SITE_URL || 'https://menfess-song.vercel.app'}/admin`;
const api = (method, body) =>
  fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then((r) => r.json());

console.log('Bot aktif. Kirim /admin di Telegram.');
let offset = 0;
for (;;) {
  try {
    const data = await api('getUpdates', { offset, timeout: 30 });
    if (!data.ok) throw new Error(data.description);
    for (const u of data.result) {
      offset = u.update_id + 1;
      // hanya pemilik yang dilayani
      if (String(u.message?.chat.id) === chat && u.message.text?.startsWith('/admin'))
        await api('sendMessage', { chat_id: chat, text: `Halaman admin: ${link}` });
    }
  } catch (e) {
    console.error('Gagal, coba lagi 5 detik:', e.message);
    await new Promise((r) => setTimeout(r, 5000));
  }
}
