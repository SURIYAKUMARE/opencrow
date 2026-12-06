import { ArrowRight, Eye, EyeOff, KeyRound, LockKeyhole, Mail, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardPath, usePortal } from '../context/PortalContext';

type AuthMode = 'password' | 'email-code' | 'register' | 'reset-password';
type OtpStep = 'request' | 'verify';

export function SignInDialog({ initialMode }: { initialMode: 'password' | 'register' }) {
  const { theme, emailAuthEnabled, signIn, sendAuthOtp, verifyAuthOtp, resetPassword, setAuthModalOpen, showToast } = usePortal();
  const navigate = useNavigate();
  const dialog = useRef<HTMLDialogElement>(null);
  const usernameField = useRef<HTMLInputElement>(null);
  const codeField = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [otpStep, setOtpStep] = useState<OtpStep>('request');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  useEffect(() => {
    const modal = dialog.current;
    if (modal && !modal.open) {
      modal.showModal();
      usernameField.current?.focus();
    }
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (otpStep === 'verify') codeField.current?.focus();
  }, [otpStep]);

  function switchMode(next: AuthMode) {
    if (busy || next === mode) return;
    if (next !== 'password' && !email && username.includes('@')) setEmail(username);
    setMode(next);
    setOtpStep('request');
    setOtpCode('');
    setPassword('');
    setConfirmPassword('');
    setPasswordVisible(false);
    setError('');
    setStatusMessage('');
    setCooldown(0);
    setCapsLock(false);
  }

  async function requestCode() {
    if (busy || !emailAuthEnabled) return;
    setError('');
    setBusy(true);
    try {
      const purpose = mode === 'email-code' || mode === 'password' ? 'sign-in' : mode;
      const result = await sendAuthOtp({
        purpose,
        email,
        ...(purpose === 'register' ? { name, password } : {}),
      });
      setStatusMessage(result.message);
      setCooldown(result.cooldownSeconds || 30);
      setOtpStep('verify');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not send verification code.');
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError('');

    if (mode === 'password') {
      setBusy(true);
      try {
        const account = await signIn(username, password);
        navigate(dashboardPath(account.role), { replace: true });
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : 'Sign-in failed.');
      } finally {
        setBusy(false);
      }
      return;
    }

    if (otpStep === 'request') {
      await requestCode();
      return;
    }

    if (mode === 'reset-password' && password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'reset-password') {
        await resetPassword({ email, code: otpCode, password });
        setUsername(email);
        setPassword('');
        setConfirmPassword('');
        setPasswordVisible(false);
        setOtpCode('');
        setOtpStep('request');
        setMode('password');
        setStatusMessage('Password updated. Sign in with your new password.');
        return;
      }
      const purpose = mode === 'register' ? 'register' : 'sign-in';
      const account = await verifyAuthOtp({ purpose, email, code: otpCode });
      showToast(purpose === 'register' ? 'Account verified and signed in' : 'Signed in');
      navigate(dashboardPath(account.role), { replace: true });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Verification failed.');
    } finally {
      setBusy(false);
    }
  }

  const { title, description } = {
    password: { title: 'Sign in to OpenCrow', description: 'Sign in with your OpenCrow account to open your workspace.' },
    'email-code': { title: 'Sign in with email', description: 'Enter your account email to receive a 6-digit sign-in code.' },
    register: { title: 'Create your OpenCrow account', description: 'Verify your email with a 6-digit code to join OpenCrow.' },
    'reset-password': { title: 'Reset your password', description: 'Enter your account email to get a reset code and choose a new password.' },
  }[mode];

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
          <h2 id="sign-in-title">{title}</h2>
          <p id="sign-in-description">{description}</p>

          <div className="oc-sign-in-tabs" role="tablist" aria-label="Authentication method">
            <button type="button" role="tab" aria-selected={mode === 'password'} disabled={busy}
              className={'oc-sign-in-tab' + (mode === 'password' ? ' is-active' : '')}
              onClick={() => switchMode('password')}>
              Password
            </button>
            <button type="button" role="tab" aria-selected={mode === 'email-code'} disabled={busy}
              className={'oc-sign-in-tab' + (mode === 'email-code' ? ' is-active' : '')}
              onClick={() => switchMode('email-code')}>
              Email code
            </button>
            <button type="button" role="tab" aria-selected={mode === 'register'} disabled={busy}
              className={'oc-sign-in-tab' + (mode === 'register' ? ' is-active' : '')}
              onClick={() => switchMode('register')}>
              Create account
            </button>
          </div>

          <form className="oc-sign-in-form" onSubmit={submit} aria-busy={busy}>
            {mode === 'password' && (
              <>
                {statusMessage && <p className="oc-sign-in-status" role="status">{statusMessage}</p>}
                <div className="oc-sign-in-field">
                  <label htmlFor="sign-in-username">Username or email</label>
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
                <button className="oc-sign-in-link justify-self-end" type="button" disabled={busy}
                  onClick={() => switchMode('reset-password')}>Forgot password?</button>
                {error && <p id="sign-in-error" className="oc-sign-in-error" role="alert">{error}</p>}
                <button className="oc-sign-in-submit" type="submit" disabled={busy}>
                  {busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={18} aria-hidden="true" />
                </button>
              </>
            )}

            {mode !== 'password' && otpStep === 'request' && (
              <>
                {!emailAuthEnabled && (
                  <p className="oc-sign-in-notice" role="status">
                    Email verification is unavailable right now. Existing members can still sign in with a password.
                  </p>
                )}
                {mode === 'register' && (
                  <div className="oc-sign-in-field">
                    <label htmlFor="sign-up-name">Full name</label>
                    <div className="oc-sign-in-input">
                      <UserRound size={18} aria-hidden="true" />
                      <input id="sign-up-name" name="name" autoComplete="name" required maxLength={100}
                        value={name} placeholder="Your full name"
                        onChange={(event) => setName(event.target.value)} />
                    </div>
                  </div>
                )}
                <div className="oc-sign-in-field">
                  <label htmlFor="sign-in-email">Email address</label>
                  <div className="oc-sign-in-input">
                    <Mail size={18} aria-hidden="true" />
                    <input id="sign-in-email" name="email" type="email" autoComplete="email"
                      autoCapitalize="none" spellCheck={false} required maxLength={80} value={email}
                      placeholder="you@domain.com"
                      aria-describedby={error ? 'sign-in-error' : undefined}
                      aria-invalid={Boolean(error)}
                      onChange={(event) => setEmail(event.target.value)} />
                  </div>
                </div>
                {mode === 'register' && (
                  <div className="oc-sign-in-field">
                    <label htmlFor="sign-up-password">Password (minimum 8 characters)</label>
                    <div className="oc-sign-in-input">
                      <LockKeyhole size={18} aria-hidden="true" />
                      <input id="sign-up-password" name="new-password" type={passwordVisible ? 'text' : 'password'}
                        autoComplete="new-password" required minLength={8} maxLength={1024} value={password}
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
                )}
                {error && <p id="sign-in-error" className="oc-sign-in-error" role="alert">{error}</p>}
                <button className="oc-sign-in-submit" type="submit" disabled={busy || !emailAuthEnabled}>
                  {busy ? 'Sending code…' : mode === 'register' ? 'Send verification code' : mode === 'reset-password' ? 'Send reset code' : 'Send sign-in code'}
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </>
            )}

            {mode !== 'password' && otpStep === 'verify' && (
              <>
                {statusMessage && <p className="oc-sign-in-status" role="status">{statusMessage}</p>}
                <div className="oc-sign-in-field">
                  <label htmlFor="sign-in-otp">6-digit verification code</label>
                  <div className="oc-sign-in-input">
                    <KeyRound size={18} aria-hidden="true" />
                    <input id="sign-in-otp" name="one-time-code" ref={codeField} type="text" inputMode="numeric"
                      autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={otpCode}
                      placeholder="123456"
                      aria-describedby={error ? 'sign-in-error' : undefined}
                      aria-invalid={Boolean(error)}
                      onChange={(event) => setOtpCode(event.target.value.replace(/\D/g, '').slice(0, 6))} />
                  </div>
                </div>
                {mode === 'reset-password' && (
                  <>
                    <div className="oc-sign-in-field">
                      <label htmlFor="reset-new-password">New password (minimum 8 characters)</label>
                      <div className="oc-sign-in-input">
                        <LockKeyhole size={18} aria-hidden="true" />
                        <input id="reset-new-password" name="new-password" type={passwordVisible ? 'text' : 'password'}
                          autoComplete="new-password" required minLength={8} maxLength={1024} value={password}
                          onChange={(event) => setPassword(event.target.value)} />
                        <button className="oc-sign-in-visibility" type="button"
                          aria-label={passwordVisible ? 'Hide passwords' : 'Show passwords'}
                          onClick={() => setPasswordVisible((visible) => !visible)}>
                          {passwordVisible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
                        </button>
                      </div>
                    </div>
                    <div className="oc-sign-in-field">
                      <label htmlFor="reset-confirm-password">Confirm new password</label>
                      <div className="oc-sign-in-input">
                        <LockKeyhole size={18} aria-hidden="true" />
                        <input id="reset-confirm-password" name="confirm-password" type={passwordVisible ? 'text' : 'password'}
                          autoComplete="new-password" required minLength={8} maxLength={1024} value={confirmPassword}
                          onChange={(event) => setConfirmPassword(event.target.value)} />
                      </div>
                    </div>
                  </>
                )}
                {error && <p id="sign-in-error" className="oc-sign-in-error" role="alert">{error}</p>}
                <button className="oc-sign-in-submit" type="submit" disabled={busy || otpCode.length !== 6}>
                  {busy ? 'Verifying…' : mode === 'register' ? 'Verify & create account' : mode === 'reset-password' ? 'Reset password' : 'Verify & sign in'}
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
                <div className="oc-sign-in-actions">
                  <button type="button" className="oc-sign-in-link" disabled={busy || cooldown > 0} onClick={() => void requestCode()}>
                    {cooldown > 0 ? `Resend code (${cooldown}s)` : 'Resend code'}
                  </button>
                  <button type="button" className="oc-sign-in-link" disabled={busy}
                    onClick={() => {
                      setOtpStep('request'); setOtpCode(''); setError(''); setStatusMessage('');
                      if (mode === 'reset-password') { setPassword(''); setConfirmPassword(''); setPasswordVisible(false); }
                    }}>
                    {mode === 'register' ? 'Edit details' : 'Use another email'}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </dialog>
  );
}
