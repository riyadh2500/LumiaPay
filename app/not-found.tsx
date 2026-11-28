import Link from 'next/link'

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      background: 'var(--canvas)',
    }}>
      <div style={{
        maxWidth: '400px',
        textAlign: 'center',
      }}>
        <div style={{
          fontSize: '64px',
          fontWeight: 900,
          marginBottom: '16px',
          background: 'linear-gradient(135deg, var(--accent), var(--accent-secondary))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          404
        </div>
        <h1 style={{
          fontSize: '24px',
          fontWeight: 800,
          color: 'var(--ink)',
          marginBottom: '12px',
        }}>
          Page Not Found
        </h1>
        <p style={{
          fontSize: '14px',
          color: 'var(--muted)',
          marginBottom: '24px',
          lineHeight: 1.6,
        }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link href="/dashboard" style={{
          display: 'inline-block',
          padding: '12px 24px',
          background: 'var(--accent)',
          color: 'white',
          borderRadius: '12px',
          fontSize: '14px',
          fontWeight: 700,
          textDecoration: 'none',
          transition: 'opacity 0.2s',
        }}>
          Go to Dashboard
        </Link>
      </div>
    </div>
  )
}
