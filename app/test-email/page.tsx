'use client';

import { useState } from 'react';

export default function TestEmailPage() {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  async function handleTest() {
    if (!email || !fullName) {
      alert('Please fill in all fields');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, fullName })
      });

      const data = await res.json();
      setResult(data);
    } catch (error) {
      setResult({ error: 'Failed to test email' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'var(--background)', 
      padding: 40 
    }}>
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>
          Email Test Tool
        </h1>
        <p style={{ color: 'var(--muted)', marginBottom: 32 }}>
          Test merchant credentials email sending
        </p>

        <div className="card" style={{ padding: 32 }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ 
              display: 'block', 
              fontSize: 14, 
              fontWeight: 600, 
              marginBottom: 8 
            }}>
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter test name"
              style={{
                width: '100%',
                padding: 12,
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--card)',
                color: 'var(--ink)',
                fontSize: 14
              }}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ 
              display: 'block', 
              fontSize: 14, 
              fontWeight: 600, 
              marginBottom: 8 
            }}>
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email to test"
              style={{
                width: '100%',
                padding: 12,
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--card)',
                color: 'var(--ink)',
                fontSize: 14
              }}
            />
          </div>

          <button
            onClick={handleTest}
            disabled={loading}
            style={{
              width: '100%',
              padding: 14,
              background: loading ? '#9ca3af' : '#667eea',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 15,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Testing...' : 'Send Test Email'}
          </button>
        </div>

        {result && (
          <div className="card" style={{ 
            padding: 32, 
            marginTop: 24,
            background: result.success ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            border: result.success ? '2px solid #10b981' : '2px solid #ef4444'
          }}>
            <h3 style={{ 
              fontSize: 18, 
              fontWeight: 600, 
              marginBottom: 16,
              color: result.success ? '#10b981' : '#ef4444'
            }}>
              {result.success ? '✅ Success!' : '❌ Failed'}
            </h3>
            
            <pre style={{
              background: 'var(--background)',
              padding: 16,
              borderRadius: 8,
              overflow: 'auto',
              fontSize: 12,
              fontFamily: 'monospace',
              maxHeight: 400
            }}>
              {JSON.stringify(result, null, 2)}
            </pre>

            {result.success && (
              <div style={{ 
                marginTop: 16, 
                padding: 12, 
                background: 'rgba(16, 185, 129, 0.1)',
                borderRadius: 6 
              }}>
                <p style={{ fontSize: 14, margin: 0 }}>
                  ✉️ Check your inbox at <strong>{email}</strong>
                </p>
              </div>
            )}

            {!result.success && result.error && (
              <div style={{ 
                marginTop: 16, 
                padding: 12, 
                background: 'rgba(239, 68, 68, 0.1)',
                borderRadius: 6 
              }}>
                <p style={{ fontSize: 14, margin: 0, color: '#ef4444' }}>
                  <strong>Error:</strong> {result.error}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="card" style={{ 
          padding: 24, 
          marginTop: 24,
          background: 'rgba(249, 115, 22, 0.1)',
          border: '1px solid rgba(249, 115, 22, 0.3)'
        }}>
          <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: '#ea580c' }}>
            ⚠️ Important Notes:
          </h4>
          <ul style={{ 
            fontSize: 13, 
            color: 'var(--muted)', 
            margin: 0, 
            paddingLeft: 20,
            lineHeight: 1.8
          }}>
            <li>Resend free tier can only send to verified email addresses</li>
            <li>Use the email you signed up with on Resend</li>
            <li>Check spam folder if email doesn't arrive</li>
            <li>Check terminal logs for detailed error messages</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
