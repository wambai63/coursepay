# Course Pay

Course Pay is a platform for parents and students in Nigeria to find extracurricular classes (coding, arts, sports, music, languages and more), book seats for up to 5 children, and track their bookings in one place.

**Repository:** https://github.com/wambai63/coursepay

> Classes, lecturers, schedules and prices are sample data. Online payment is not connected yet: bookings are saved and seats are reserved, but no money is taken.

## Features

- **Browse classes:** search by title, subject or lecturer, and filter by category, age, price, duration and online/in-person.
- **Class details:** lecturer, schedule, sessions with spots left, and the number of students enrolled.
- **Cart and checkout:** book several classes at once for up to 5 children per booking.
- **Accounts:** register, sign in, and edit your profile.
- **Dashboard:** your classes, upcoming start dates and order history.
- **Contact form:** messages are saved for the Course Pay team.
- **Admin section** (`/admin`, admins only): view and search all orders, mark them paid or completed, add/edit/delete classes and their sessions, and read contact messages.

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router, Zustand, React Hook Form + Zod, Framer Motion |
| Backend | Node.js, Express 5 REST API, TypeScript |
| Database | MongoDB (Atlas) with Mongoose |
| Security | bcrypt password hashing, JWT login tokens, Zod validation, Helmet, CORS, rate limiting |

## Project structure

```
coursepay/
├── src/                  Frontend (React)
│   ├── pages/            One file per page
│   ├── components/       Reusable UI pieces
│   ├── store/            App state: auth, cart, catalogue, orders
│   ├── lib/              API client, validation, helpers
│   └── data/             Class catalogue used to seed the database
├── public/               Images and logo
└── server/               Backend (Express + MongoDB)
    ├── src/models/       Database models: User, Course, Order, ContactMessage
    ├── src/routes/       API routes
    ├── src/scripts/      Seed script
    └── postman/          Postman collection for testing the API
```

## Getting started

### 1. Requirements

- Node.js 20.19+ or 22.12+
- A MongoDB Atlas account (the free tier is enough)

### 2. Install

```bash
git clone https://github.com/wambai63/coursepay.git
cd coursepay
npm install
cd server
npm install
```

### 3. Connect to MongoDB

The real connection details are kept out of GitHub on purpose. Create your own:

1. In Atlas, create a cluster, a database user (**Security → Database Access**), and allow your IP address (**Security → Network Access**).
2. Copy your connection string from **Clusters → Connect → Drivers**.
3. In the `server` folder, copy the template and fill it in:

   ```bash
   cp .env.example .env
   ```

   | Variable | What to put |
   | --- | --- |
   | `MONGODB_URI` | Your connection string, with your database user's password and `coursepay` as the database name |
   | `JWT_SECRET` | A long random string. Generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
   | `PORT` | `4000` |
   | `CORS_ORIGIN` | `http://localhost:5173` |

   Never commit `.env`. It is already ignored by git.

4. Load the classes and the demo account into your database:

   ```bash
   npm run seed
   ```

### 4. Run

Use two terminals, both from the `coursepay` folder:

```bash
npm run dev:api   # API on http://localhost:4000/api
npm run dev       # Website on http://localhost:5173
```

Open http://localhost:5173. To try the dashboard straight away, sign in with the demo account:

- Email: `demo@coursepay.ng`
- Password: `demo1234`

## Admin access

1. In `server/.env`, add the admin account you want:

   ```
   SEED_ADMIN_EMAIL=you@example.com
   SEED_ADMIN_PASSWORD=a-strong-password
   ```

2. In the `server` folder, run `npm run seed`.
3. Sign in on the website with that email and password, open **My Dashboard**, then **Admin**.

Admin pages are also checked on the server, so a normal account can't use them even by typing the address.

## Scripts

| Command | Where | What it does |
| --- | --- | --- |
| `npm run dev` | root | Start the website |
| `npm run dev:api` | root | Start the API |
| `npm run build` | root | Typecheck and build the website for production |
| `npm run typecheck` | root | Check the website's TypeScript |
| `npm run seed` | `server/` | Load classes and the demo account. Safe to re-run: existing bookings are kept |
| `npm run build` / `npm start` | `server/` | Build and run the API in production |

## API overview

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Server and database status |
| POST | `/api/auth/register` · `/api/auth/login` | Create an account · sign in |
| GET / PATCH | `/api/auth/me` | View · update your profile |
| GET | `/api/classes` | List classes (supports search and filters) |
| GET | `/api/classes/:id` | One class |
| POST | `/api/orders` | Place a booking |
| GET | `/api/orders/mine` | Your orders |
| POST | `/api/contact` | Send a message |

Admin-only routes and full details are in [server/README.md](server/README.md).

To test the API in Postman, import [server/postman/coursepay.postman_collection.json](server/postman/coursepay.postman_collection.json), run **Login as demo**, then any other request.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `bad auth : authentication failed` | Wrong database username or password in `MONGODB_URI`. Reset the user's password in Atlas (letters and numbers only) and update `.env` |
| Connection times out | Your IP isn't allowed. Add it under Atlas **Network Access** |
| `querySrv ECONNREFUSED` | Your network's DNS can't look up the Atlas address. The server retries with public DNS automatically. If it still fails, turn off any VPN, try another network, or use the long `mongodb://` connection string (Atlas **Connect → Drivers**, choose an older driver version) |
| Website says it can't reach the server | Start the API with `npm run dev:api` |
| `Port 4000 is already in use` | Stop the other server, or change `PORT` in `.env` |
| `Failed to resolve import` when running the website | If the project is inside OneDrive, move it to a folder outside OneDrive, delete both `node_modules` folders and run `npm install` again |
