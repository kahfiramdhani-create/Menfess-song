export function videoIdFrom(text) {
  return text.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^ ]*&)?v=|shorts\/|embed\/))([\w-]{11})/)?.[1] ?? null;
}

// oEmbed gagal kalau video privat, hilang, atau tidak boleh disematkan
export async function lookup(videoId) {
  const url = encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`);
  const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${url}`);
  if (!res.ok) return null;
  const v = await res.json();
  return { videoId, title: v.title, artist: v.author_name, artwork: v.thumbnail_url };
}
