# OpenCrow

OpenCrow is an AI developer portal with a resource library, discussions, community ideas, and a dashboard. A new workspace starts with no published content or demo account. The technology directory provides tags for real contributions.

## Start a workspace

From the project directory, run:

```sh
npm install
npm run accounts:setup
npm run dev
```

The setup command creates the two accounts, **admin** and **user**, and prints a unique password for each once. Save those passwords securely. Running setup again leaves existing accounts and content intact. Use **Sign in** on the landing page.

- **Administrator** opens the admin dashboard at `/admin` to publish resources and review the submissions inbox.
- **User** opens the community dashboard at `/dashboard` to browse resources, take part in discussions, and access saved resources.
- Visitors see the sign-in landing page. Browsing resources and submitting contact, consulting, or bug reports requires an account.

Published content, account hashes, submissions, and preferences are stored in `.opencrow/workspace.json`. The storage directory is ignored by Git. Set `OPENCROW_DATA_DIR` to use a separate persistent directory. Run one OpenCrow server per data directory. Restarting the server clears sign-in sessions.

## Run a production build

```sh
npm run build
npm start
```

The server defaults to `127.0.0.1:4173`. Configure `HOST` and `PORT` for the host environment. For HTTPS behind a reverse proxy, set `OPENCROW_SECURE_COOKIE=1`. Serve the app through the Node server so the account and content API is available.

Catalogs such as events, ebooks, jobs, and learning tracks show empty states until verified entries are provided.
