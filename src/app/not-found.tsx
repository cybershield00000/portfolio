import Link from 'next/link';

export default function NotFound() {
  return (
    <html lang="en" className="dark">
      <body
        style={{
          margin: 0,
          minHeight: '100dvh',
          display: 'grid',
          placeItems: 'center',
          backgroundColor: '#07080b',
          color: '#f8fafc',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          padding: '2rem',
        }}
      >
        <main style={{ maxWidth: '32rem', textAlign: 'center' }}>
          <p
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, monospace',
              fontSize: '0.75rem',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              color: '#e5c158',
              marginBottom: '1rem',
            }}
          >
            404 • Route Not Found
          </p>
          <h1 style={{ fontSize: 'clamp(2rem, 6vw, 3.5rem)', margin: '0 0 1rem', lineHeight: 1.1 }}>
            Signal Lost
          </h1>
          <p style={{ color: '#94a3b8', lineHeight: 1.6, margin: '0 0 2rem' }}>
            The requested path does not exist on this system.
          </p>
          <Link
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0.75rem 1.75rem',
              borderRadius: '9999px',
              backgroundColor: '#f8fafc',
              color: '#07080b',
              fontSize: '0.875rem',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Return Home
          </Link>
        </main>
      </body>
    </html>
  );
}
