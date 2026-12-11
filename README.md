# Vana Sattvik

React + Vite storefront with a Node/Express API and a SQLite database.

## Run locally

```bash
npm install
npm run dev
```

- Website: http://localhost:5173
- API: http://localhost:3001/api (Vite forwards `/api` requests to it)
- Database: `server/data/vana-sattvik.db` is created and seeded automatically on first start. Delete the file to reset all data.

Seeded administrator: `admin@vanasattvik.com` / `Admin123!` (change it before going live). The admin invitation code for registering new administrators defaults to `VANA123`.

## Pages

| URL | Access |
| --- | --- |
| `/`, `/products`, `/products/:id`, `/about`, `/contact`, `/faq` | Public |
| `/cart`, `/checkout`, `/checkout/payment`, `/order-submitted`, `/orders`, `/profile`, `/addresses`, `/delete-account` | Logged-in customer (otherwise redirected to `/login` and back) |
| `/admin` | Administrator (otherwise redirected to `/admin/login`) |
| `/welcome`, `/login`, `/register`, `/admin/login`, `/admin/register` | Sign-in pages |

Messages sent from the Contact Us page are stored in the `contact_messages` table and shown in the admin dashboard's Messages tab.

## Other scripts

| Command | What it does |
| --- | --- |
| `npm run build` | Production build of the frontend into `dist/` |
| `npm start` | Runs the API and serves the built `dist/` on port 3001 |
| `npm test` | API tests against an in-memory database |
| `npm run lint` | ESLint |

## Environment variables (optional)

| Variable | Default |
| --- | --- |
| `PORT` | `3001` |
| `DB_PATH` | `server/data/vana-sattvik.db` |
| `ADMIN_INVITATION_CODE` | `VANA123` |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | `admin@vanasattvik.com` / `Admin123!` |
| `LOGIN_RATE_LIMIT_MAX` (failed logins per IP per 15 minutes) | `10` |
| `CONTACT_RATE_LIMIT_MAX` (contact messages per IP per 15 minutes) | `5` |
