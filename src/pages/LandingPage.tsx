import { ArrowRight, Eye, EyeOff, LockKeyhole, Moon, Sun, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { dashboardPath, usePortal } from '../context/PortalContext';

export function LandingPage() {
  const { user, theme, setThemeMode, loadingWorkspace, signIn, settings } = usePortal();
  const navigate = useNavigate();
  const usernameField = useRef<HTMLInputElement>(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  useEffect(() => {
    if (!loadingWorkspace && !user && (!document.activeElement || document.activeElement === document.body)) {
      usernameField.current?.focus();
    }
  }, [loadingWorkspace, user]);

  if (user) return <Navigate to={dashboardPath(user.role)} replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || loadingWorkspace) return;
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
    <div className="oc-login-page">
      <button
        className="oc-icon-button oc-login-theme"
        type="button"
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        onClick={() => setThemeMode(theme === 'dark' ? 'light' : 'dark')}
      >
        {theme === 'dark' ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
      </button>

      <main id="main-content" tabIndex={-1} className="oc-login-main">
        <section className="oc-login-card" aria-labelledby="sign-in-title">
          <img
            className="oc-login-brand"
            src={theme === 'dark' ? '/opencrow-logo-dark.png' : '/opencrow-logo-light.png'}
            alt="OpenCrow"
            width={748}
            height={256}
          />
          <h1 id="sign-in-title">Sign in</h1>
          <p className="oc-login-subtitle">Enter your username and password to continue.</p>
          {settings.announcement && <p className="oc-site-announcement">{settings.announcement}</p>}

          <form className="oc-sign-in-form" onSubmit={submit} aria-busy={busy}>
            <div className="oc-sign-in-field">
              <label htmlFor="sign-in-username">Username or email</label>
              <div className="oc-sign-in-input">
                <UserRound size={18} aria-hidden="true" />
                <input
                  id="sign-in-username"
                  name="username"
                  ref={usernameField}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={username}
                  placeholder="Your email or username"
                  aria-describedby={error ? 'sign-in-error' : undefined}
                  aria-invalid={Boolean(error)}
                  onChange={(event) => setUsername(event.target.value)}
                />
              </div>
            </div>

            <div className="oc-sign-in-field">
              <label htmlFor="sign-in-password">Password</label>
              <div className="oc-sign-in-input">
                <LockKeyhole size={18} aria-hidden="true" />
                <input
                  id="sign-in-password"
                  name="password"
                  type={passwordVisible ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  placeholder="Your password"
                  aria-describedby={[capsLock && 'sign-in-caps', error && 'sign-in-error'].filter(Boolean).join(' ') || undefined}
                  aria-invalid={Boolean(error)}
                  onKeyDown={(event) => setCapsLock(event.getModifierState('CapsLock'))}
                  onKeyUp={(event) => setCapsLock(event.getModifierState('CapsLock'))}
                  onBlur={() => setCapsLock(false)}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  className="oc-sign-in-visibility"
                  type="button"
                  aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                  onClick={() => setPasswordVisible((visible) => !visible)}
                >
                  {passwordVisible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
                </button>
              </div>
              {capsLock && <p id="sign-in-caps" className="oc-sign-in-hint" role="status">Caps Lock is on.</p>}
            </div>

            {error && <p id="sign-in-error" className="oc-sign-in-error" role="alert">{error}</p>}

            <button className="oc-sign-in-submit" type="submit" disabled={busy || loadingWorkspace}>
              {busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={18} aria-hidden="true" />
            </button>
          </form>
        </section>
      </main>

      <Footer showLinks={false} />
    </div>
  );
}
