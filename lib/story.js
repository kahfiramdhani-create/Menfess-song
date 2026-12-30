const COLORS = { naksir: '#ffc9cf', rindu: '#c9dcff', maaf: '#d3efdd', makasih: '#ffe7a8' };

// Potong teks jadi baris sesuai lebar; kata yang terlalu panjang dipecah per huruf
function wrap(ctx, text, width) {
  const lines = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width <= width) { line = test; continue; }
      if (line) lines.push(line);
      line = '';
      for (const ch of word) {
        if (ctx.measureText(line + ch).width > width) { lines.push(line); line = ch; }
        else line += ch;
      }
    }
    lines.push(line);
  }
  return lines;
}

export async function makeStory(letter) {
  await document.fonts.load('700 80px Caveat');
  const canvas = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
  const ctx = canvas.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, 1920);
  sky.addColorStop(0, '#232a5c');
  sky.addColorStop(1, '#14183a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.fillStyle = '#ffffff99';
  for (let i = 0; i < 90; i++) ctx.fillRect((i * 397) % 1080, (i * 733) % 1920, 4, 4);

  ctx.fillStyle = COLORS[letter.mood] ?? COLORS.naksir;
  ctx.beginPath();
  ctx.roundRect(80, 250, 920, 1350, 36);
  ctx.fill();

  ctx.fillStyle = '#2b2550';
  ctx.font = '700 80px Caveat, cursive';
  ctx.fillText(`Untuk ${letter.to_name},`, 140, 370, 800);

  // Kecilkan huruf sampai seluruh pesan muat
  let size = 76, lines;
  do {
    size -= 4;
    ctx.font = `600 ${size}px Caveat, cursive`;
    lines = wrap(ctx, letter.message, 800);
  } while (lines.length * size * 1.2 > 850 && size > 24);
  const max = Math.floor(850 / (size * 1.2));
  if (lines.length > max) lines = [...lines.slice(0, max - 1), '…'];
  lines.forEach((l, i) => ctx.fillText(l, 140, 480 + i * size * 1.2));

  ctx.font = '600 60px Caveat, cursive';
  ctx.fillText(`dari ${letter.from_name || 'Seseorang'}`, 140, 1400, 800);
  ctx.font = '700 40px Nunito, sans-serif';
  ctx.fillText(`♪ ${letter.song_title}`, 140, 1490, 800);
  ctx.font = '400 36px Nunito, sans-serif';
  ctx.fillText(letter.artist, 140, 1545, 800);
  ctx.fillStyle = '#f6f3ff';
  ctx.textAlign = 'center';
  ctx.font = '700 70px Caveat, cursive';
  ctx.fillText('Surat Berlagu', 540, 1730);

  const blob = await new Promise((done) => canvas.toBlob(done, 'image/png'));
  return new File([blob], 'surat-berlagu.png', { type: 'image/png' });
}
