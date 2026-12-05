import { ArrowRight, Eye, EyeOff, LockKeyhole, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardPath, usePortal } from '../context/PortalContext';

export function SignInDialog() {
  const { theme, signIn, setAuthModalOpen } = usePortal();
  const navigate = useNavigate();
  const dialog = useRef<HTMLDialogElement>(null);
  const usernameField = useRef<HTMLInputElement>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  useEffect(() => {
    const modal = dialog.current;
    if (modal && !modal.open) {
      modal.showModal();
      usernameField.current?.focus();
    }
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      const account = await signIn(username, password);
      navigate(dashboardPath(account.role), { replace: true });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="oc-sign-in"
      aria-labelledby="sign-in-title"
      aria-describedby="sign-in-description"
      onClose={() => setAuthModalOpen(false)}
      onCancel={(event) => { if (busy) event.preventDefault(); }}
      onClick={(event) => {
        if (!busy && event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="oc-sign-in-layout">
        <div className="oc-sign-in-art" aria-hidden="true" />
        <div className="oc-sign-in-content">
          <button className="oc-sign-in-close" type="button" aria-label="Close sign-in" disabled={busy}
            onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
          <img className="oc-sign-in-brand" src={theme === 'dark' ? '/opencrow-logo-dark.png' : '/opencrow-logo-light.png'} alt="" width={748} height={256} />
          <h2 id="sign-in-title">Sign in to OpenCrow</h2>
          <p id="sign-in-description">Sign in with your OpenCrow account to open your workspace.</p>

          <form className="oc-sign-in-form" onSubmit={submit} aria-busy={busy}>
            <div className="oc-sign-in-field">
              <label htmlFor="sign-in-username">Username</label>
              <div className="oc-sign-in-input">
                <UserRound size={18} aria-hidden="true" />
                <input id="sign-in-username" name="username" ref={usernameField} autoComplete="username"
                  autoCapitalize="none" spellCheck={false} required value={username} placeholder="Your email or username"
                  aria-describedby={error ? 'sign-in-error' : undefined}
                  aria-invalid={Boolean(error)}
                  onChange={(event) => setUsername(event.target.value)} />
              </div>
            </div>
            <div className="oc-sign-in-field">
              <label htmlFor="sign-in-password">Password</label>
              <div className="oc-sign-in-input">
                <LockKeyhole size={18} aria-hidden="true" />
                <input id="sign-in-password" name="password" type={passwordVisible ? 'text' : 'password'}
                  autoComplete="current-password" required value={password}
                  aria-describedby={[capsLock && 'sign-in-caps', error && 'sign-in-error'].filter(Boolean).join(' ') || undefined}
                  aria-invalid={Boolean(error)}
                  onKeyDown={(event) => setCapsLock(event.getModifierState('CapsLock'))}
                  onKeyUp={(event) => setCapsLock(event.getModifierState('CapsLock'))}
                  onBlur={() => setCapsLock(false)}
                  onChange={(event) => setPassword(event.target.value)} />
                <button className="oc-sign-in-visibility" type="button"
                  aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                  onClick={() => setPasswordVisible((visible) => !visible)}>
                  {passwordVisible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
                </button>
              </div>
              {capsLock && <p id="sign-in-caps" className="oc-sign-in-hint" role="status">Caps Lock is on.</p>}
            </div>
            {error && <p id="sign-in-error" className="oc-sign-in-error" role="alert">{error}</p>}
            <button className="oc-sign-in-submit" type="submit" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={18} aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </dialog>
  );
}
