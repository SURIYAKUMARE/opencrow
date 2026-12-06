import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, beforeEach, describe, it } from 'node:test';

const tempDir = mkdtempSync(join(tmpdir(), 'opencrow-auth-test-'));
process.env.OPENCROW_DATA_DIR = tempDir;
process.env.VERCEL = '0';

const { sendAuthOtpEmail } = await import('./auth-mail.mjs');
const { handlePortalRequest } = await import('./portal-core.mjs');
const { readStore, saveStore } = await import('./store.mjs');

function makeRequest({ method = 'POST', action, body, cookie, ip = '127.0.0.10', sendOtpEmail }) {
  const headers = {
    'content-type': 'application/json',
    'x-opencrow-request': '1',
    ...(cookie ? { cookie } : {}),
  };
  const payload = body === undefined ? '' : JSON.stringify(body);
  return handlePortalRequest({
    method,
    action,
    getHeader: (name) => headers[name.toLowerCase()],
    readBodyText: async () => payload,
    remoteAddress: ip,
    isHttps: false,
    sendOtpEmail,
  });
}

function sessionCookieFrom(res) {
  const header = res.headers['Set-Cookie'];
  assert.ok(header, 'expected Set-Cookie header');
  const match = header.match(/opencrow_session=([a-f0-9]{64})/);
  assert.ok(match, 'expected 64-hex opencrow_session cookie');
  return `opencrow_session=${match[1]}`;
}

describe('Resend OTP registration and sign-in', () => {
  beforeEach(() => {
    saveStore({
      accounts: [], posts: [], threads: [], ideas: [], preferences: {}, inquiries: [],
      sessions: {}, loginAttempts: {}, otpChallenges: {}, catalog: [], hiddenCatalogIds: [],
      settings: {}, hackathons: [], communityEvents: [],
    });
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.OPENCROW_EMAIL_FROM = 'OpenCrow <noreply@opencrow.test>';
  });

  after(() => {
    delete process.env.RESEND_API_KEY;
    delete process.env.OPENCROW_EMAIL_FROM;
    delete process.env.OPENCROW_DATA_DIR;
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('sendAuthOtpEmail posts valid payload to Resend API', async () => {
    let calledUrl = '';
    let calledInit = null;
    const result = await sendAuthOtpEmail(
      { email: 'learner@example.com', code: '654321', purpose: 'register', name: 'Asha <script>' },
      async (url, init) => {
        calledUrl = url;
        calledInit = init;
        return new Response(JSON.stringify({ id: 'email_123' }), { status: 200 });
      },
    );

    assert.equal(result.ok, true);
    assert.equal(result.id, 'email_123');
    assert.equal(calledUrl, 'https://api.resend.com/emails');
    assert.equal(calledInit.headers.Authorization, 'Bearer re_test_key');
    const body = JSON.parse(calledInit.body);
    assert.deepEqual(body.to, ['learner@example.com']);
    assert.match(body.text, /654321/);
    assert.ok(!body.html.includes('<script>'));
  });

  it('registers a user with OTP, allows password sign-in and OTP sign-in', async () => {
    const sentCodes = [];
    const mockMailer = async ({ email, code, purpose }) => {
      sentCodes.push({ email, code, purpose });
      return { ok: true, id: 'msg_' + sentCodes.length };
    };

    const wsRes = await makeRequest({ method: 'GET', action: 'workspace' });
    assert.equal(wsRes.status, 200);
    assert.equal(wsRes.body.emailAuthEnabled, true);

    const regSend = await makeRequest({
      action: 'auth-otp-send',
      body: { purpose: 'register', name: 'Suriya Kumar', email: 'Suriya@Example.com', password: 'StrongPassword123' },
      sendOtpEmail: mockMailer,
    });
    assert.equal(regSend.status, 200);
    assert.equal(sentCodes.length, 1);
    assert.equal(sentCodes[0].email, 'suriya@example.com');

    const badVerify = await makeRequest({
      action: 'auth-otp-verify',
      body: { purpose: 'register', email: 'suriya@example.com', code: '000000' },
    });
    assert.equal(badVerify.status, 401);

    const regVerify = await makeRequest({
      action: 'auth-otp-verify',
      body: { purpose: 'register', email: 'suriya@example.com', code: sentCodes[0].code },
    });
    assert.equal(regVerify.status, 200);
    assert.equal(regVerify.body.user.name, 'Suriya Kumar');
    assert.equal(regVerify.body.user.role, 'user');
    const regCookie = sessionCookieFrom(regVerify);

    // Confirm password sign-in works for newly registered account
    const pwRes = await makeRequest({
      action: 'sign-in',
      body: { username: 'suriya@example.com', password: 'StrongPassword123' },
    });
    assert.equal(pwRes.status, 200);
    assert.equal(pwRes.body.user.handle, '@suriya@example.com');

    // Confirm OTP sign-in works for existing account
    const loginSend = await makeRequest({
      action: 'auth-otp-send',
      ip: '127.0.0.11',
      body: { purpose: 'sign-in', email: 'suriya@example.com' },
      sendOtpEmail: mockMailer,
    });
    assert.equal(loginSend.status, 200);
    assert.equal(sentCodes.length, 2);

    const loginVerify = await makeRequest({
      action: 'auth-otp-verify',
      ip: '127.0.0.11',
      cookie: regCookie,
      body: { purpose: 'sign-in', email: 'suriya@example.com', code: sentCodes[1].code },
    });
    assert.equal(loginVerify.status, 200);
    assert.equal(loginVerify.body.user.name, 'Suriya Kumar');
  });

  it('rolls back challenge if Resend delivery fails and locks out after 5 wrong OTP guesses', async () => {
    const failedSend = await makeRequest({
      action: 'auth-otp-send',
      body: { purpose: 'register', name: 'Test User', email: 'retry@example.com', password: 'Password123' },
      sendOtpEmail: async () => ({ ok: false, status: 502, error: 'Resend rejected' }),
    });
    assert.equal(failedSend.status, 502);
    assert.equal(Object.keys(readStore().otpChallenges).length, 0);

    // Retry immediately should succeed (not blocked by cooldown after failed send)
    let capturedCode = '';
    const okSend = await makeRequest({
      action: 'auth-otp-send',
      body: { purpose: 'register', name: 'Test User', email: 'retry@example.com', password: 'Password123' },
      sendOtpEmail: async ({ code }) => { capturedCode = code; return { ok: true, id: 'ok_1' }; },
    });
    assert.equal(okSend.status, 200);

    const wrongCode = capturedCode === '111111' ? '222222' : '111111';
    for (let i = 0; i < 4; i++) {
      const attempt = await makeRequest({
        action: 'auth-otp-verify',
        body: { purpose: 'register', email: 'retry@example.com', code: wrongCode },
      });
      assert.equal(attempt.status, 401);
    }
    const fifth = await makeRequest({
      action: 'auth-otp-verify',
      body: { purpose: 'register', email: 'retry@example.com', code: wrongCode },
    });
    assert.equal(fifth.status, 429);
    assert.equal(Object.keys(readStore().otpChallenges).length, 0);
  });

  it('does not leak non-existent emails on sign-in OTP send and rejects unconfigured server', async () => {
    let called = false;
    const unknownRes = await makeRequest({
      action: 'auth-otp-send',
      body: { purpose: 'sign-in', email: 'nobody@example.com' },
      sendOtpEmail: async () => { called = true; return { ok: true, id: 'x' }; },
    });
    assert.equal(unknownRes.status, 200);
    assert.equal(called, false);

    delete process.env.RESEND_API_KEY;
    const disabledRes = await makeRequest({
      action: 'auth-otp-send',
      body: { purpose: 'register', name: 'A', email: 'a@example.com', password: 'Password123' },
    });
    assert.equal(disabledRes.status, 503);
  });

  it('resets an existing password with a dedicated code, invalidates sessions, and preserves the account role', async () => {
    const email = 'recovery@example.test';
    const original = 'original-password';
    const replacement = 'replacement-password';
    process.env.OPENCROW_ADMIN_USERNAME = email;
    process.env.OPENCROW_ADMIN_PASSWORD = original;
    try {
      const signIn = (password) => makeRequest({ action: 'sign-in', body: { username: email, password } });
      const signedIn = await signIn(original);
      assert.equal(signedIn.status, 200);
      const session = sessionCookieFrom(signedIn);
      const originalSalt = readStore().accounts[0].salt;
      const sent = [];
      const mailer = async (message) => { sent.push(message); return { ok: true }; };
      const send = (target) => makeRequest({
        action: 'auth-otp-send', body: { email: target, purpose: 'reset-password' }, sendOtpEmail: mailer,
      });
      const verify = (purpose, code, password = replacement) => makeRequest({
        action: 'auth-otp-verify', body: { email, purpose, code, password },
      });

      const unknown = await send('unknown@example.test');
      const known = await send(email);
      const repeated = await send(email);
      assert.equal(known.status, 200);
      assert.deepEqual(unknown.body, known.body);
      assert.deepEqual(repeated.body, known.body);
      assert.equal(sent.length, 1);
      assert.equal(sent[0].purpose, 'reset-password');
      const { code } = sent[0];
      assert.equal((await verify('sign-in', code)).status, 401);
      assert.equal((await verify('reset-password', code, 'short')).status, 400);

      const done = await verify('reset-password', code);
      assert.equal(done.status, 200);
      assert.deepEqual(done.body, { ok: true });
      assert.equal(done.headers['Set-Cookie'], undefined);
      assert.notEqual(readStore().accounts[0].salt, originalSalt);
      assert.equal((await makeRequest({ method: 'GET', action: 'workspace', cookie: session })).body.user, null);
      assert.equal((await verify('reset-password', code)).status, 401);
      assert.equal((await signIn(original)).status, 401);
      const recovered = await signIn(replacement);
      assert.equal(recovered.status, 200);
      assert.equal(recovered.body.user.id, signedIn.body.user.id);
      assert.equal(recovered.body.user.role, 'admin');

      process.env.OPENCROW_ADMIN_PASSWORD = 'rotated-deployment-password';
      assert.equal((await signIn('rotated-deployment-password')).status, 200);
    } finally {
      delete process.env.OPENCROW_ADMIN_USERNAME;
      delete process.env.OPENCROW_ADMIN_PASSWORD;
    }
  });
});
