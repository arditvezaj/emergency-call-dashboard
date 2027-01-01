# EmergencyHub dashboard

Web dashboard for emergency centers and administrators. It talks only to the
EmergencyCall API (NestJS); it has no database access of its own.

| Area      | For            | What it does                                                             |
| --------- | -------------- | ------------------------------------------------------------------------ |
| `/center` | Centers        | Own reports, live alarms, map, notifications, profile                    |
| `/admin`  | Administrators | All reports, assigning reports, centers, users, platform-wide statistics |

## Run it

You need Node.js 22 or newer, pnpm and a running API.

```bash
pnpm install
cp .env.example .env   # set NESTJS_API_URL
pnpm dev
```

| Variable                   | Required | Meaning                                                                          |
| -------------------------- | -------- | -------------------------------------------------------------------------------- |
| `NESTJS_API_URL`           | yes      | Address of the API, for example `http://localhost:4321`. Only the server uses it |
| `DEMO_MODE`                | no       | `1` runs the dashboard on invented data, without an API (see below)              |
| `NEXT_PUBLIC_MAP_TILE_URL` | no       | Map tile address. The default is OpenStreetMap's public server                   |

With `DEMO_MODE=1` no API is needed. The login page offers the two roles, every
visitor gets a private copy of the sample data in memory (`lib/demo.ts`), and a
banner says that it is a demo. Set it when you build and when you run.

OpenStreetMap's public tiles are meant for light use. Use a tile provider with
a service agreement in production. `NEXT_PUBLIC_` values are read when you run
`pnpm build`, so rebuild after changing them.

```bash
pnpm build && pnpm start   # production
pnpm typecheck
pnpm lint
pnpm test
```

GitHub Actions runs these checks and a build for every pull request
(`.github/workflows/ci.yml`).

## How it works

- **Session** (`lib/session.ts`, `proxy.ts`): tokens are kept in `httpOnly`
  cookies, so scripts in the browser cannot read them. `proxy.ts` refreshes the
  session before it expires and keeps each role in its own area. The API makes
  the real access decisions. Refresh tokens work once, so simultaneous requests
  share one refresh in memory. Across several server instances one of them can
  still lose that race; refreshing a day early means its token keeps working.
- **API client** (`lib/api.ts`): server-only. Pages and the server actions in
  `app/actions` use it.
- **Live updates** (`components/live`): each tab keeps one connection to
  `/api/live`, which passes on the event stream of the API. A new emergency
  rings until somebody acknowledges it. When the connection drops, a banner
  shows, the dashboard reconnects and then rings for what it missed. A proxy or
  host in front of the dashboard must allow long, unbuffered responses.
- **Theme**: light or dark follows the computer until somebody picks one with
  the button in the header.
- **Sound**: browsers block sound until the first click. "Enable sound" shows
  until the alarm can play.
