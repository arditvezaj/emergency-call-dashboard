# Emergency Call Dashboard

A web dashboard for emergency centers, built with Next.js 16, React 19, TypeScript and Supabase. Reports sent from the [Emergency Call mobile app](https://github.com/arditvezaj/emergency-call-app) show up here in real time with a sound alarm. Staff can then review each report, follow its status and see trends.

## Features

- **Live emergency alerts:** new reports arrive through Supabase Realtime and open an "Incoming Emergency" pop-up with a repeating alarm (made with the Web Audio API, so no sound files are needed). It shows the type, location and reporter, with buttons to dismiss or open the report
- **Overview:** stat cards for total, active, in-progress and resolved reports. Charts show reports over the last 7 days, by type and by status, next to a list of the 5 latest reports
- **Reports table:** every report with pagination, plus a detail modal for reading a report and changing its status (Active → In Progress → Resolved)
- **Notifications:** a bell icon with in-app notifications for new reports
- **Authentication:** Supabase Auth with email login. Dashboard routes are protected by `proxy.ts`, the Next.js 16 replacement for middleware
- **Profile and settings:** emergency center profile with an edit modal, plus settings, help and privacy policy pages
- **Theming:** light and dark mode with `next-themes`

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, server components, server actions) |
| UI library | React 19 |
| Language | TypeScript |
| Backend | Supabase: Postgres, Auth, Realtime, row-level security |
| UI components | shadcn/ui (Radix UI), Tailwind CSS 4, Lucide icons |
| Charts | Recharts |
| Forms | React Hook Form, Zod |
| Toasts | Sonner |
| Analytics | Vercel Analytics |

## Project structure

```
app/
  (dashboard)/dashboard/   # Overview, reports, profile, settings, help
  actions/reports.ts       # Server actions for updating reports
  auth/, login/            # Supabase auth flow and login page
  privacy-policy/
components/
  dashboard/               # Shell, emergency alert, charts, stats, reports table, report modal, notification bell
  ui/                      # shadcn/ui primitives
lib/
  supabase/                # Server and browser Supabase clients
  types.ts                 # Report and user types
hooks/                     # Shared React hooks
scripts/
  001_create_schema.sql    # Tables, RLS policies, triggers, realtime
  002_seed_demo_data.sql   # Demo data
proxy.ts                   # Protects dashboard routes and refreshes the session
```

## Getting started

Requirements: Node.js 20 or newer, pnpm (or npm), and a Supabase project.

1. **Set up the database.** In the Supabase SQL editor, run `scripts/001_create_schema.sql`. To load demo data, also run `scripts/002_seed_demo_data.sql`.

2. **Add environment variables.** Create `.env.local` in the project root:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
   NESTJS_API_URL=http://localhost:4321
   ```

3. **Install and run:**

   ```bash
   pnpm install
   pnpm dev        # http://localhost:3000
   ```

| Script | What it does |
| --- | --- |
| `pnpm dev` | Starts the dev server |
| `pnpm build` | Builds for production |
| `pnpm start` | Serves the production build |
| `pnpm lint` | Runs ESLint |

## Roadmap

- [ ] Map view of report locations
- [ ] Assign reports to a specific emergency center by type and area
- [ ] Severity levels and a count of critical reports
- [ ] Audit trail of status changes
- [ ] Tests and a CI workflow

## Related repositories

- `emergency-call-app`: Expo mobile app for reporting emergencies
- `emergency-call-backend`: NestJS API

## License

MIT
