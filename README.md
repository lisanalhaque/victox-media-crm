# VICTOX MEDIA CRM

A MERN web app for **VICTOX MEDIA**, a digital marketing agency. It tracks website enquiries (leads), clients and marketing campaigns in one place.

```
Visitor submits enquiry → Lead saved as "New" → Admin assigns it to an Executive
→ Executive updates status/notes → Admin converts lead to Client
→ Campaigns are created for the client → Dashboard shows the results
```

## Live demo

| Part | URL |
| --- | --- |
| Website + CRM (Vercel) | `https://<your-project>.vercel.app` |
| API (Render) | `https://<your-service>.onrender.com/api/health` |

> Replace these after deploying (see **Deployment** below).

### Demo logins (created by `npm run seed`)

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@victoxmedia.com | Admin@123 |
| Marketing Executive | sneha@victoxmedia.com | Exec@123 |
| Marketing Executive | rahul@victoxmedia.com | Exec@123 |

## Features

- **Public landing page**: header with working anchor links, hero, services (SEO, Social Media Marketing, Google Ads, Branding, Web Design), why choose us, enquiry form, footer. The form creates a lead through a public API.
- **Authentication**: JWT login, session restore on refresh, protected routes, role-based redirects (admin → Dashboard, executive → My Leads), logout, auto-logout when the token expires.
- **Dashboard**: total leads, active campaigns, total clients, conversion rate, bar chart (leads by status), line chart (leads per month, last 6 months), recent leads. All numbers come from one MongoDB aggregation (`$facet`). Executives see stats for their own leads.
- **Leads**: debounced search, status filter, pagination, detail view, assign to executive (admin), update status and notes, delete (admin), convert to client (admin).
- **Clients**: full CRUD with search; executives get read-only access. Clients with campaigns cannot be deleted (prevents orphaned campaigns).
- **Campaigns**: full CRUD linked to a client, filter by status and platform, search by name.
- **Users** (admin only): list team members with their lead counts, create executives.
- **Optional email**: Nodemailer emails the admin about every new lead. It is fire-and-forget inside try/catch, so email problems never break the form.

## Tech stack

| Layer | Tools |
| --- | --- |
| Database | MongoDB Atlas + Mongoose (database: `victoxmedia`) |
| Backend | Node.js, Express, express-validator, JWT, bcryptjs, Nodemailer |
| Frontend | React 18 + Vite, React Router, Axios, Recharts |
| Styling | Plain CSS with CSS variables, BEM class names, mobile-first |
| Hosting | Vercel (client), Render (server) |

## Project structure

```
victox-media-crm/
├── server/
│   ├── config/        db.js (connect), constants.js (allowed statuses, platforms...)
│   ├── models/        User, Lead, Client, Campaign
│   ├── controllers/   one file per resource: auth, lead, client, campaign, user, dashboard
│   ├── routes/        maps URLs + middleware to controllers
│   ├── middleware/    auth.js (protect, authorize), validate.js, errorHandler.js
│   ├── utils/         ApiError, asyncHandler, validators, pagination, sendEmail, generateToken
│   ├── scripts/       seed.js
│   ├── app.js         express app (CORS, JSON, routes, errors)
│   └── server.js      connects to MongoDB, then starts listening
└── client/
    ├── index.html     SEO + Open Graph meta tags
    ├── vercel.json    SPA rewrite so React Router routes work on refresh
    └── src/
        ├── components/   Navbar, Sidebar, Modal, DataTable, StatCard, Loader, StatusBadge,
        │                 ConfirmDialog, Toast, FormField, Pagination, forms, charts, landing/
        ├── pages/        Landing, Login, Dashboard, Leads, LeadDetail, Clients, Campaigns, Users, 404
        ├── context/      AuthContext, ToastContext
        ├── services/     api.js (Axios instance + token interceptor + endpoint helpers)
        ├── hooks/        useFetch, useForm, useDebounce
        ├── utils/        validation, formatters, apiErrors
        ├── constants/    index.js (dropdown options, nav), siteContent.js (landing copy)
        ├── assets/       WebP images
        └── styles/       variables.css, global.css, components/*.css, pages/*.css
```

## Run locally

Requirements: Node.js 18+, a MongoDB Atlas cluster (free tier is fine).

```bash
# 1. Backend
cd server
cp .env.example .env      # then fill in MONGO_URI, JWT_SECRET, CLIENT_URL
npm install
npm run seed              # WARNING: clears and refills users, leads, clients, campaigns
npm run dev               # http://localhost:5000/api/health

# 2. Frontend (new terminal)
cd client
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev               # http://localhost:5173
```

### Environment variables

**server/.env**

| Name | Example | Notes |
| --- | --- | --- |
| PORT | 5000 | Render sets this automatically |
| MONGO_URI | `mongodb+srv://.../victoxmedia?...` | The app also forces `dbName: 'victoxmedia'` |
| JWT_SECRET | long random string | Never commit |
| JWT_EXPIRES_IN | 7d | |
| CLIENT_URL | `http://localhost:5173,https://x.vercel.app` | Comma-separated list of allowed origins |
| EMAIL_SERVICE / EMAIL_USER / EMAIL_PASS | gmail / you@gmail.com / app password | Optional. Leave blank to disable emails |

**client/.env**

| Name | Example |
| --- | --- |
| VITE_API_URL | `http://localhost:5000/api` |

## API

All responses share one shape: `{ success, message?, data?, pagination?, errors? }`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | /api/health | Public | Health check |
| POST | /api/auth/login | Public | Log in, returns `{ token, user }` |
| GET | /api/auth/me | Logged in | Current user (session restore) |
| POST | /api/leads | Public | Enquiry form creates a lead |
| GET | /api/leads?search=&status=&page=&limit= | Logged in | Admin: all leads. Executive: own leads |
| GET | /api/leads/:id | Logged in | Lead detail (same scoping) |
| PATCH | /api/leads/:id | Logged in | Update status/notes; `assignedTo` admin only |
| DELETE | /api/leads/:id | Admin | Delete lead |
| GET | /api/clients?search=&page=&limit= | Logged in | List clients |
| GET | /api/clients/:id | Logged in | Client detail |
| POST | /api/clients | Admin | Create client |
| PUT | /api/clients/:id | Admin | Update client |
| DELETE | /api/clients/:id | Admin | Delete client (blocked if it has campaigns) |
| POST | /api/clients/convert/:leadId | Admin | Convert lead to client, marks lead Converted |
| GET | /api/campaigns?status=&platform=&client=&search=&page= | Logged in | List campaigns |
| GET | /api/campaigns/:id | Logged in | Campaign detail |
| POST | /api/campaigns | Admin | Create campaign |
| PUT | /api/campaigns/:id | Admin | Update campaign |
| DELETE | /api/campaigns/:id | Admin | Delete campaign |
| GET | /api/users?role= | Admin | List users with assigned lead counts |
| POST | /api/users | Admin | Create executive |
| GET | /api/dashboard/stats | Logged in | Totals, leads by status, leads per month, recent leads |

Status codes used: 200, 201, 400 (validation), 401 (not logged in), 403 (wrong role), 404, 409 (duplicate / conflict), 500.

## Deployment

### Backend on Render

1. New → **Web Service** → connect the GitHub repo.
2. **Root Directory**: `server`
3. **Build Command**: `npm install`
4. **Start Command**: `npm start` (runs `node server.js`)
5. **Environment variables**: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL` (your Vercel URL, no trailing slash), and optionally the `EMAIL_*` vars. Do not set `PORT`; Render provides it.
6. In MongoDB Atlas → Network Access, allow `0.0.0.0/0` (Render IPs change).
7. Seed once from your machine with the production `MONGO_URI`: `npm run seed`.
8. Check `https://<service>.onrender.com/api/health`.

### Frontend on Vercel

1. New Project → import the repo.
2. **Root Directory**: `client` (Vite is detected; build `npm run build`, output `dist`).
3. **Environment variable**: `VITE_API_URL=https://<service>.onrender.com/api`
4. Deploy. `vercel.json` rewrites every path to `index.html`, so refreshing `/app/leads` works.
5. Add the Vercel URL to `CLIENT_URL` on Render and redeploy the API.

> Tip: Render's free tier sleeps after inactivity, so the first request can take ~30 seconds. Open the health URL before a demo.

## Design decisions (interview notes)

- **Role checks live on the server.** The UI hides buttons, but `authorize('admin')` and the lead `scopeFilter` are what actually protect data.
- **Role is read from the database on every request**, not from the token, so a role change or deleted user takes effect immediately.
- **Passwords**: hashed with bcrypt in a pre-save hook, `select: false` on the schema, and stripped again in `toJSON`.
- **Validation twice**: instant feedback in the browser (`utils/validation.js`), real enforcement with express-validator.
- **One aggregation for the dashboard** (`$facet`) instead of four queries; empty months/statuses are filled with 0 so charts stay stable.
- **No duplicate fetches**: `useFetch` re-runs only when its `useCallback` fetcher changes; search is debounced 400 ms; stale responses are ignored.
- **Code splitting**: CRM pages are `React.lazy` loaded, so website visitors never download Recharts.
- **Accessibility**: one `<h1>` per page, native `<dialog>` modals (focus trap + Esc), labels on every input, `aria-invalid` + `aria-describedby` for errors, skip links, visible focus rings, reduced-motion support.

## Future scope

- **Client portal**: let clients log in to see their own campaigns and reports.
- **Email notifications**: notify executives on assignment and send follow-up reminders.
- **Report export**: download leads and campaign performance as CSV/PDF.
- Activity log per lead, file uploads, and refresh-token auth with httpOnly cookies.
