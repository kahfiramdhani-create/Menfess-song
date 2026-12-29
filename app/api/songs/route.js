export async function GET(req) {
  const q = new URL(req.url).searchParams.get('q')?.trim();
  if (!q) return Response.json([]);
  const res = await fetch(
    `https://itunes.apple.com/search?media=music&entity=song&limit=8&country=ID&term=${encodeURIComponent(q)}`
  );
  if (!res.ok) return Response.json({ error: 'Pencarian lagu gagal' }, { status: 502 });
  const { results } = await res.json();
  return Response.json(
    results.filter((s) => s.previewUrl).map((s) => ({
      trackId: s.trackId, title: s.trackName, artist: s.artistName,
      artwork: s.artworkUrl100, preview: s.previewUrl,
    }))
  );
}
