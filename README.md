# OpenCrow

OpenCrow is an AI developer portal with a resource library, discussions, community ideas, and a dashboard. Signed-in members can browse the curated library as soon as the workspace is set up. Community contributions are added by members and administrators.

## Start a workspace

From the project directory, run:

```sh
npm install
npm run accounts:setup
npm run dev
```

The setup command creates the two accounts, **admin** and **user**, and prints a unique password for each once. Save those passwords securely. Running setup again leaves existing accounts and content intact. Use **Sign in** on the landing page.

- **Administrator** opens the admin dashboard at `/admin` to manage user accounts, landing-page copy and announcements, published posts, resource links, discussions and ideas, and inbox submissions.
- **User** opens the community dashboard at `/dashboard` to browse resources, take part in discussions, and access saved resources.
- Visitors see the sign-in landing page. Browsing resources and submitting contact, consulting, or bug reports requires an account.

Under **Admin dashboard → Users**, an administrator can create accounts with a generated password that is displayed once, change account roles, and disable or re-enable access. A role or status change ends existing sessions for that account. The workspace always retains at least one active administrator.

Under **Admin dashboard → Programs → Hackathons**, organizers create and publish events with registration and submission deadlines. Signed-in participants can register solo or form a team with a private invite code. The captain submits a project link and summary. Organizers score submissions after the deadline and publish the leaderboard when every submission is scored.

Under **Admin dashboard → Programs**, select **Workshops & events** to add or edit a draft or published listing. Dated sessions without an external link accept OpenCrow RSVPs. The admin can see the RSVP roster. Organizer-linked sessions send visitors to the original source for registration. Choose **Hackathons** in the same Programs section to manage competitions.

The hackathon editor has three steps for branding, registration and deadlines, and event links. Captains can share private invite codes or list their teams for join requests. Organizers can search teams, download a CSV, and review checkpoint artifact links. Announcements appear inside the event for the selected registered teams. Registration answers and checkpoint feedback are visible only to their intended audience.

Members of submitting teams can publish a participation certificate after results go live. Its verification link and locally generated QR code display the member’s name and the event title publicly until the member revokes the link.

Set `RESEND_API_KEY` and `OPENCROW_EMAIL_FROM` (a verified sender) in the server environment to enable email OTP sign-in, self-registration verification, password recovery, and hackathon emails. Registration confirmations are sent automatically to participants whose OpenCrow username is an email address. In a published event’s **Email notifications** panel, administrators can send unsent confirmations, missing-submission reminders before the deadline, and notices to shortlisted finalists. Delivery status counts messages accepted by the provider. For audiences over 100, send the next batch from the same panel.

### Repository evaluation

Enter a public GitHub repository alongside the project link, or use it as the project link. OpenCrow checks the default branch at submission time and records its commit. It reports repository structure, common dependencies, a recent commit sample, and possible secret patterns found in a small file sample. Only counts are saved for secret-pattern matches. The judge sees exact source-file overlap with other checked teams in the event. Overlap and commit history are review signals and do not prove plagiarism.

Organizers can choose **Run full evaluation** for a submission. A successful initial repository check pins the revision for later stages. The organizer decides the final score and publishes results separately.

- `OPENCROW_GITHUB_TOKEN` is optional for a higher GitHub API request limit. OpenCrow checks public repositories only.
- For build, test, and integration results, configure `OPENCROW_RUNNER_URL` and `OPENCROW_RUNNER_TOKEN` for a trusted external runner. The service receives an HTTPS `POST` with bearer authentication and JSON `{ "repository": "https://github.com/owner/repo", "commit": "..." }`. It must respond within eight seconds. Return the same `commit` and either a `status` of `queued` or `running`, or a completed result with `build`, `tests`, and optionally `integration` values of `passed`, `failed`, or `skipped`. Use the repository and commit as an idempotency key so rerunning the evaluation checks for completed results without starting duplicate jobs. Execute submitted code only in an isolated runner with restricted network and resources, without production credentials. OpenCrow does not execute submitted code in its web server.
- To generate a judge-only AI note, configure `OPENAI_API_KEY` and `OPENCROW_EVALUATION_MODEL` with a model that supports structured output. This sends the organizer brief and the static checklist to the selected model. Repository file contents, secret values, and team fingerprints are excluded.

### Coding practice

OpenCrow includes original exercises and links to the [LeetCode problem catalog](https://leetcode.com/problemset/). JavaScript and SQLite use local runtimes. C, C++, Python, and Java use the compiler configurations below.

- **Private Judge0 CE.** Set `OPENCROW_JUDGE0_URL` to your self-hosted instance's HTTPS base URL, and set `OPENCROW_JUDGE0_TOKEN` for the instance's `X-Auth-Token` header. This setting routes all remote runs to your own worker, with capacity determined by that server. Use isolated workers with network access disabled, batch API support, and language IDs 50, 54, 71, and 62. [Judge0 CE API documentation](https://ce.judge0.com/docs)
- **OneCompiler.** Set `OPENCROW_ONECOMPILER_API_KEY` to an API Console key with code execution enabled. OneCompiler is the first hosted provider and sends each exercise's test cases in one batch. [OneCompiler Code Execution API](https://onecompiler.com/apis/code-execution)
- **JDoodle.** Set `OPENCROW_JDOODLE_CLIENT_ID` and `OPENCROW_JDOODLE_CLIENT_SECRET`. JDoodle precedes hosted Judge0. Each test case uses one execution credit. [JDoodle Compiler API](https://www.jdoodle.com/docs/api/rest)
- **Hosted Judge0 CE.** Set `OPENCROW_JUDGE0_RAPIDAPI_KEY` to a key subscribed to [Judge0 CE on RapidAPI](https://rapidapi.com/judge0-official/api/judge0-ce). The key is sent only to the official Judge0 CE RapidAPI host.

OpenCrow does not enforce a per-user run quota. Hosted compiler accounts still apply their own usage limits, and individual executions remain bounded by runtime and memory limits.

For Vercel, add the settings to the Production environment and redeploy. Store provider keys as sensitive environment variables.

To host Judge0 separately from the Vercel app, use the [Judge0 deployment files](deploy/judge0/README.md).

The compiler receives the solution and test input. OpenCrow checks the resulting standard output against each expected value and records attempts in the learner's browser. For the native runners, each argument occupies one line and integer lists use spaces. Exercises live in `src/data/coding-exercises.json`.

Published content, account hashes, submissions, preferences, and sessions are stored locally in `.opencrow/workspace.json`. The storage directory is ignored by Git. Set `OPENCROW_DATA_DIR` to use a separate persistent directory. Run one OpenCrow server per local data directory.

## Run a production build

```sh
npm run build
npm start
```

The server defaults to `127.0.0.1:4173`. Configure `HOST` and `PORT` for the host environment. For HTTPS behind a reverse proxy, set `OPENCROW_SECURE_COOKIE=1`. Serve the app through the Node server so the account and content API is available.

## Deploy on Vercel

1. Link the Vercel project and connect a **private Vercel Blob** store to the production environment.
2. From a local workspace with an active administrator, run `npx vercel env run -e production -- npm run accounts:seed-cloud` for initial provisioning. This seeds account records and password hashes in a new cloud workspace. It leaves an existing cloud workspace intact.
3. Deploy the project. `vercel.json` routes API requests to `api/portal.js` and serves the frontend for direct links. Vercel uses secure, HTTP-only session cookies. Account data and sessions stay in private Blob storage.

The starter catalog includes books, tutorials, datasets, videos, Wikipedia and Wikimedia references, AI ethics material, and community links. Admin catalog edits and visibility settings are saved in the workspace store. Event schedules, job openings, and credential details come from the organizer, employer, or credential provider.
