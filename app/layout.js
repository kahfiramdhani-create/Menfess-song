import './globals.css';

export const metadata = { title: 'Surat Berlagu', description: 'Kirim menfess dengan lagu' };
export const viewport = { themeColor: '#232a5c' };

export default function Layout({ children }) {
  return (
    <html lang="id">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Nunito:wght@400;700;800&display=swap" />
      </head>
      <body>
        <nav>
          <a className="brand" href="/">Surat Berlagu <span aria-hidden="true">♪</span></a>
          <a className="btn" href="/tulis">Tulis surat</a>
        </nav>
        {children}
        <footer>
          <a href="/saran">Saran & masukan</a>
          {process.env.SOCIABUZZ_URL && (
            <a className="btn" href={process.env.SOCIABUZZ_URL} target="_blank" rel="noopener noreferrer">
              ☕ Dukung kami
            </a>
          )}
        </footer>
      </body>
    </html>
  );
}
