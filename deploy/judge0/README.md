# Host the OpenCrow compiler

Run Judge0 on a dedicated x86-64 Linux server with Docker Compose. The published Judge0 image uses privileged containers for its execution sandbox. Follow the [Judge0 release instructions](https://github.com/judge0/judge0/releases/tag/v1.13.1) for the Linux kernel and cgroup setup. Point a DNS hostname at the server and allow inbound HTTP and HTTPS for Caddy's TLS setup.

From this directory on the server, create the Compose settings once. Substitute the DNS hostname you configured for `judge.example.org`.

```sh
(
  umask 077
  set -C
  {
    printf 'JUDGE0_HOSTNAME=judge.example.org\n'
    printf 'JUDGE0_AUTH_TOKEN=%s\n' "$(openssl rand -hex 32)"
    printf 'JUDGE0_SECRET_KEY_BASE=%s\n' "$(openssl rand -hex 64)"
    printf 'JUDGE0_POSTGRES_PASSWORD=%s\n' "$(openssl rand -hex 32)"
    printf 'JUDGE0_REDIS_PASSWORD=%s\n' "$(openssl rand -hex 32)"
  } > .env
)
docker compose config --quiet
docker compose up -d
```

Caddy exposes the authenticated batch endpoint. Judge0, its workers, PostgreSQL, and Redis use an internal network. Judge0 disables network access for submissions, and OpenCrow sets individual execution time and memory limits.

From the OpenCrow repository root on a machine with Node.js, configure `OPENCROW_JUDGE0_URL` with the new HTTPS endpoint and `OPENCROW_JUDGE0_TOKEN` with the generated `JUDGE0_AUTH_TOKEN`. Run the direct compiler check:

```sh
node deploy/judge0/smoke.mjs
```

After the direct check passes, set the same variables in Vercel Production and mark the token Sensitive. Redeploy OpenCrow. Set `OPENCROW_TEST_USERNAME` and `OPENCROW_TEST_PASSWORD` in your local shell for an OpenCrow test account, then verify production:

```sh
node deploy/judge0/smoke.mjs --live
```

Both checks run two sample cases and six full cases for each of C, C++, Python, and Java. This uses the Amazon Lesson 1 exercise “Count quiet delivery windows.”
