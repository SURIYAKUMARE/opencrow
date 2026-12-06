import assert from 'node:assert/strict';
import { preparePracticeRun, runPracticeCompiler } from '../../server/practice-compiler.mjs';

const id = 'amazon-l1-quiet-deliveries';
const solutions = {
  c: `#include <stdio.h>
#include <stdlib.h>
int main(void) {
    char line[810000];
    int limit, previous = 0, count = 0;
    if (!fgets(line, sizeof line, stdin) || scanf("%d", &limit) != 1) return 1;
    char *cursor = line, *end;
    for (int i = 0; ; ++i) {
        long current = strtol(cursor, &end, 10);
        if (end == cursor) break;
        if (i > 0 && previous >= limit && current < limit) ++count;
        previous = (int)current;
        cursor = end;
    }
    printf("%d\\n", count);
}`,
  cpp: `#include <iostream>
#include <sstream>
#include <string>
int main() {
    std::string line;
    int limit, previous, current, count = 0;
    if (!std::getline(std::cin, line) || !(std::cin >> limit)) return 1;
    std::istringstream loads(line);
    if (loads >> previous) {
        while (loads >> current) {
            if (previous >= limit && current < limit) ++count;
            previous = current;
        }
    }
    std::cout << count << '\\n';
}`,
  python: `loads = list(map(int, input().split()))
limit = int(input())
print(sum(left >= limit > right for left, right in zip(loads, loads[1:])))`,
  java: `import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.StringTokenizer;
public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer loads = new StringTokenizer(input.readLine());
        int limit = Integer.parseInt(input.readLine().trim());
        int count = 0;
        if (loads.hasMoreTokens()) {
            int previous = Integer.parseInt(loads.nextToken());
            while (loads.hasMoreTokens()) {
                int current = Integer.parseInt(loads.nextToken());
                if (previous >= limit && current < limit) ++count;
                previous = current;
            }
        }
        System.out.println(count);
    }
}`,
};

async function checkAll(run) {
  for (const [language, source] of Object.entries(solutions)) {
    for (const [intent, count] of [['sample', 2], ['full', 6]]) {
      const result = await run({ id, language, source, intent });
      const action = intent === 'sample' ? 'Run' : 'Submit';
      assert.equal(result.checks?.length, count, `${language} ${action}: ${result.error ?? 'Unexpected test count'}`);
      assert.ok(result.checks.every(({ passed }) => passed), `${language} ${action}: one or more cases failed`);
      console.log(`${language} ${action}: ${count}/${count} passed`);
    }
  }
}

if (process.argv.includes('--live')) {
  const { OPENCROW_TEST_USERNAME: username, OPENCROW_TEST_PASSWORD: password } = process.env;
  assert.ok(username && password, 'Set OPENCROW_TEST_USERNAME and OPENCROW_TEST_PASSWORD for a test account.');
  const site = 'https://opencrow-ai.vercel.app';
  const headers = { 'Content-Type': 'application/json', 'X-OpenCrow-Request': '1' };
  const request = (action, body, cookie) => fetch(`${site}/api/${action}`, {
    method: 'POST',
    headers: { ...headers, ...(cookie ? { Cookie: cookie } : {}) },
    body: JSON.stringify(body),
    redirect: 'error',
    signal: AbortSignal.timeout(25000),
  });
  const login = await request('sign-in', { username, password });
  assert.equal(login.status, 200, 'Test account sign-in failed.');
  const cookie = login.headers.getSetCookie().find((value) => value.startsWith('opencrow_session='))?.split(';', 1)[0];
  assert.ok(cookie, 'OpenCrow did not create a test session.');
  try {
    await checkAll(async (job) => {
      const response = await request('practice-run', job, cookie);
      return response.json();
    });
  } finally {
    await request('sign-out', {}, cookie);
  }
} else {
  const { OPENCROW_JUDGE0_URL: url, OPENCROW_JUDGE0_TOKEN: token } = process.env;
  assert.ok(url && token, 'Set OPENCROW_JUDGE0_URL and OPENCROW_JUDGE0_TOKEN for the private compiler.');
  const endpoint = new URL(url);
  assert.ok(endpoint.protocol === 'https:' && !endpoint.username && !endpoint.password && !endpoint.search && !endpoint.hash,
    'Use the HTTPS Judge0 base URL.');
  endpoint.pathname = endpoint.pathname.replace(/\/$/, '') + '/submissions/batch';
  const anonymous = await fetch(endpoint, { redirect: 'error', signal: AbortSignal.timeout(10000) });
  assert.ok([401, 403].includes(anonymous.status), 'The Judge0 batch endpoint must reject unauthenticated requests.');
  await checkAll((job) => runPracticeCompiler(preparePracticeRun(job, {
    field: (input, key) => input[key],
    fail: (_status, message) => { throw new Error(message); },
  })));
}
