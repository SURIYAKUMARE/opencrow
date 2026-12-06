import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { metric } from '@vercel/functions';

export const OTP_TTL_MS = 10 * 60 * 1000;
export const OTP_COOLDOWN_MS = 30 * 1000;
export const OTP_MAX_ATTEMPTS = 5;

export function getResendConfig() {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.OPENCROW_EMAIL_FROM?.trim();
  return key && from ? { key, from } : null;
}

export function isAuthEmailConfigured() {
  return Boolean(getResendConfig());
}

function hashOtp(salt, code) {
  return createHash('sha256').update(`${salt}:${code}`).digest('hex');
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);
}

export function createOtpChallenge({ purpose, email, name, passwordSalt, passwordHash, account }) {
  const code = String(randomInt(100000, 1000000));
  const codeSalt = randomBytes(16).toString('hex');
  const now = Date.now();
  return {
    code,
    sentAt: now,
    record: {
      purpose,
      email,
      ...(name ? { name } : {}),
      ...(passwordSalt && passwordHash ? { passwordSalt, passwordHash } : {}),
      ...(account ? { accountId: account.id, credentialHash: account.hash } : {}),
      codeSalt,
      codeHash: hashOtp(codeSalt, code),
      sentAt: now,
      expires: now + OTP_TTL_MS,
      attempts: 0,
    },
  };
}

export function verifyOtpCode(challenge, code) {
  if (!challenge || typeof code !== 'string' || !/^\d{6}$/.test(code)) return false;
  const expected = Buffer.from(challenge.codeHash || '', 'hex');
  const actual = Buffer.from(hashOtp(challenge.codeSalt || '', code), 'hex');
  return expected.length === 32 && actual.length === 32 && timingSafeEqual(actual, expected);
}

export async function sendAuthOtpEmail({ email, code, purpose, name }, fetcher = fetch) {
  const settings = getResendConfig();
  if (!settings) {
    return { ok: false, status: 503, error: 'Email verification via Resend is not configured on this server.' };
  }

  const startedAt = performance.now();
  const cleanName = typeof name === 'string' ? name.replace(/[\r\n]+/g, ' ').trim() : '';
  const greeting = cleanName ? `Hi ${cleanName},` : 'Hi,';
  const { subject, actionLine } = {
    register: {
      subject: 'Verify your OpenCrow account',
      actionLine: 'Use this 6-digit code to verify your email and finish creating your OpenCrow account:',
    },
    'sign-in': {
      subject: 'Your OpenCrow sign-in code',
      actionLine: 'Use this 6-digit code to sign in to your OpenCrow workspace:',
    },
    'reset-password': {
      subject: 'Reset your OpenCrow password',
      actionLine: 'Use this 6-digit code to choose a new password for your OpenCrow account:',
    },
  }[purpose];
  const text = [
    greeting,
    '',
    actionLine,
    '',
    code,
    '',
    'This code expires in 10 minutes. If you did not request it, you can safely ignore this email.',
  ].join('\n');
  const html = `
    <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#111827">
      <h2 style="margin:0 0 12px;font-size:20px">${escapeHtml(subject)}</h2>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.5">${escapeHtml(greeting)} ${escapeHtml(actionLine)}</p>
      <div style="margin:20px 0;padding:14px 18px;border-radius:10px;background:#f3f4f6;font-size:28px;font-weight:700;letter-spacing:6px;text-align:center;font-family:ui-monospace,SFMono-Regular,Menlo,monospace">${escapeHtml(code)}</div>
      <p style="margin:0;font-size:13px;color:#4b5563">This code expires in 10 minutes. If you did not request it, you can safely ignore this email.</p>
    </div>
  `.trim();

  let outcome = 'error';
  try {
    const response = await fetcher('https://api.resend.com/emails', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(6500),
      headers: {
        Authorization: 'Bearer ' + settings.key,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: settings.from,
        to: [email],
        subject,
        text,
        html,
      }),
    });
    if (!response.ok) {
      outcome = 'rejected';
      return {
        ok: false,
        status: 502,
        error: 'Resend rejected the verification email. Check RESEND_API_KEY and your verified OPENCROW_EMAIL_FROM sender.',
      };
    }
    const result = await response.json().catch(() => null);
    if (!result?.id) {
      outcome = 'rejected';
      return { ok: false, status: 502, error: 'Email provider did not confirm delivery.' };
    }
    outcome = 'accepted';
    return { ok: true, id: result.id };
  } catch {
    outcome = 'error';
    return { ok: false, status: 502, error: 'Could not reach the email provider. Try again shortly.' };
  } finally {
    metric('opencrow.auth.otp_email', 1, { purpose, outcome });
    metric('opencrow.auth.resend_duration_ms', performance.now() - startedAt, { purpose, outcome });
  }
}
