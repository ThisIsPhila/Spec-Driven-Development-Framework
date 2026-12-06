import { useState, type FormEvent } from 'react';
import { isCloudConfigured, resendVerification, signInCloud, signUpCloud } from '../services/dataSource';

export function CloudAuthForm({ onSignedIn }: { onSignedIn: () => void }) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [pending, setPending] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email')).trim();
    const password = String(form.get('password'));
    setBusy(true);
    setMessage('');
    try {
      const result = await (mode === 'signin' ? signInCloud : signUpCloud)(email, password);
      setPending(result.needsVerification ? email : '');
      if (result.needsVerification || result.error) {
        setMessage(result.error ?? 'Check your inbox for a verification link, then sign in.');
      } else if (result.user) {
        onSignedIn();
      } else {
        setMessage('Sign-in could not be completed. Please try again.');
      }
    } catch {
      setMessage('Could not reach the account service. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setBusy(true);
    try {
      setMessage(await resendVerification(pending) ?? 'Check your inbox for a new verification link.');
    } catch {
      setMessage('Could not resend the message. Try again.');
    } finally {
      setBusy(false);
    }
  }

  if (!isCloudConfigured()) return <p>Cloud accounts are unavailable here. You can still use local projects.</p>;
  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="flex gap-2">
        {(['signin', 'signup'] as const).map((choice) => (
          <button key={choice} type="button" disabled={busy} aria-pressed={mode === choice}
            onClick={() => { setMode(choice); setPending(''); setMessage(''); }}
            className="sdd-rule-all px-3 py-2 text-sm"
            style={mode === choice ? { background: 'var(--ink)', color: 'var(--paper)' } : undefined}>
            {choice === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        ))}
      </div>
      <label className="grid gap-1 text-sm">Email
        <input className="sdd-rule-all px-3 py-2" name="email" type="email" autoComplete="email" required />
      </label>
      <label className="grid gap-1 text-sm">Password
        <input className="sdd-rule-all px-3 py-2" name="password" type="password"
          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
          minLength={mode === 'signup' ? 8 : undefined} required />
      </label>
      <button type="submit" disabled={busy} className="px-4 py-2"
        style={{ background: 'var(--accent)', color: '#fff' }}>
        {busy ? 'Working…' : mode === 'signin' ? 'Sign in to workspace' : 'Create cloud account'}
      </button>
      {message && <p role="status" className="text-sm">{message}</p>}
      {pending && <button type="button" disabled={busy} onClick={resend} className="sdd-rule-all px-3 py-2 text-sm">Resend verification email</button>}
    </form>
  );
}
