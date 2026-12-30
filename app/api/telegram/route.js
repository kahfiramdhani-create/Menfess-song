import { notify } from '@/lib/notify';

export async function POST(req) {
  // Hanya terima kiriman dari Telegram yang membawa secret yang benar
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || req.headers.get('x-telegram-bot-api-secret-token') !== secret)
    return new Response('Ditolak', { status: 401 });

  const msg = (await req.json().catch(() => ({}))).message;
  // Hanya pemilik yang dibalas
  if (String(msg?.chat?.id) === process.env.TELEGRAM_CHAT_ID && msg.text?.startsWith('/admin'))
    await notify(`Halaman admin: ${process.env.SITE_URL}/admin`);
  return Response.json({ ok: true });
}
