const STYLE = {
  naksir: ['#f4a9b4', '💘'], rindu: ['#a9c6ea', '🌙'], maaf: ['#b4d9b2', '🕊️'], makasih: ['#f6d579', '🌻'],
};
const INK = '#3d3029';
const HAND = '"Gochi Hand", cursive';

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

// Gambar sesuatu yang dimiringkan, titik (0,0) di tengahnya
function tilted(ctx, x, y, deg, draw) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((deg * Math.PI) / 180);
  draw();
  ctx.restore();
}

function box(ctx, x, y, w, h, color, shadow) {
  ctx.save();
  if (shadow) Object.assign(ctx, { shadowColor: '#3d302944', shadowBlur: 40, shadowOffsetY: 18 });
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

export async function makeStory(letter) {
  await Promise.all([`80px ${HAND}`, '400 40px Kalam', '700 40px Kalam'].map((f) => document.fonts.load(f)));
  const [color, sticker] = STYLE[letter.mood] ?? STYLE.naksir;
  const canvas = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
  const ctx = canvas.getContext('2d');
  const text = (str, x, y, font, fill = INK, max) => {
    ctx.font = font;
    ctx.fillStyle = fill;
    ctx.fillText(str, x, y, max);
  };

  box(ctx, 0, 0, 1080, 1920, '#f3ead8');
  for (let x = 0; x < 1080; x += 48) box(ctx, x, 0, 2, 1920, '#8a735026');
  for (let y = 0; y < 1920; y += 48) box(ctx, 0, y, 1080, 2, '#8a735026');

  ctx.textAlign = 'center';
  text('Surat Berlagu', 540, 160, `96px ${HAND}`);
  text('ada lagu yang sampai untukmu', 540, 220, '400 40px Kalam', '#8a7350');

  // Coretan kecil di sekeliling
  [['♥', 110, 150, -15, color], ['✦', 965, 190, 10, '#d9a441'], ['♪', 60, 1270, -20, '#b4483c'],
   ['✿', 1010, 1260, 15, color], ['✦', 100, 1780, 0, '#d9a441'], ['♥', 985, 1770, 18, color]]
    .forEach(([ch, x, y, deg, fill]) => tilted(ctx, x, y, deg, () => text(ch, 0, 0, `80px ${HAND}`, fill)));

  // Kertas surat
  tilted(ctx, 540, 735, -1.5, () => {
    box(ctx, -450, -455, 900, 910, '#fffdf6', true);
    for (let y = -250; y <= 390; y += 80) box(ctx, -450, y, 900, 2, '#c9d8e6');
    box(ctx, -360, -455, 3, 910, '#d9877f');

    ctx.textAlign = 'left';
    text(`Untuk ${letter.to_name},`, -320, -320, `84px ${HAND}`, INK, 740);

    let size = 108, lines;
    do {
      size -= 4;
      ctx.font = `${size}px ${HAND}`;
      lines = wrap(ctx, letter.message, 720);
    } while (lines.length * size * 1.25 > 520 && size > 28);
    const step = size * 1.25;
    const top = 30 - (lines.length * step) / 2 + size;
    ctx.textAlign = 'center';
    lines.slice(0, Math.floor(540 / step)).forEach((l, i) => text(l, 45, top + i * step, `${size}px ${HAND}`));

    ctx.textAlign = 'right';
    text(`— ${letter.from_name || 'Seseorang'}`, 400, 385, `64px ${HAND}`, INK, 700);
  });

  // Selotip dan stiker suasana
  tilted(ctx, 200, 290, -35, () => box(ctx, -110, -32, 220, 64, color + 'cc'));
  tilted(ctx, 540, 280, 2, () => box(ctx, -130, -30, 260, 60, '#e8c97acc'));
  tilted(ctx, 940, 330, 12, () => {
    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.textAlign = 'center';
    text(sticker, 0, 30, '84px sans-serif');
  });

  // Kartu lagu dengan piringan hitam
  tilted(ctx, 540, 1500, 2, () => {
    box(ctx, -440, -210, 880, 420, '#ffffff', true);
    box(ctx, -420, -190, 380, 380, color);
    const disc = (r, fill) => {
      ctx.beginPath();
      ctx.arc(-230, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
    };
    disc(165, '#221c1a');
    ctx.strokeStyle = '#ffffff1f';
    ctx.lineWidth = 3;
    for (let r = 80; r < 160; r += 18) {
      ctx.beginPath();
      ctx.arc(-230, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    disc(62, color);
    disc(10, '#fffdf6');

    ctx.textAlign = 'left';
    ctx.font = '700 52px Kalam';
    let title = wrap(ctx, letter.song_title, 420);
    if (title.length > 3) title = [...title.slice(0, 2), `${title[2]}…`];
    const y = -40 - (title.length - 1) * 32;
    title.forEach((l, i) => text(l, -5, y + i * 64, '700 52px Kalam'));
    text(letter.artist.replace(/ - Topic$/, ''), -5, y + title.length * 64 + 10, '400 40px Kalam', '#8a7350', 420);
    text('▶ ▮▮ ♪ ılıılıılı', -5, 160, '40px sans-serif', '#b4483c', 420);
  });
  tilted(ctx, 540, 1290, -3, () => box(ctx, -110, -28, 220, 56, '#e8c97acc'));

  ctx.textAlign = 'center';
  text('tulis suratmu di', 540, 1805, '400 36px Kalam', '#8a7350');
  text(location.host, 540, 1865, '700 48px Kalam', INK, 900);

  const blob = await new Promise((done) => canvas.toBlob(done, 'image/png'));
  return new File([blob], 'surat-berlagu.png', { type: 'image/png' });
}
