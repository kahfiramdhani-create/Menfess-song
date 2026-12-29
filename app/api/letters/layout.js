import './globals.css';

export const metadata = { title: 'Surat Berlagu', description: 'Kirim menfess dengan lagu' };

export default function Layout({ children }) {
  return (
    <html lang="id">
      <body>
        <nav><a href="/">Surat Berlagu</a><a className="btn" href="/tulis">Tulis surat</a></nav>
        {children}
      </body>
    </html>
  );
}
