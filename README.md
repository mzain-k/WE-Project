# Futsal Hub

A responsive MERN web application for coordinating futsal matches on the NUST Balochistan Campus turf. Students post a match for a one-hour slot, and other students join by picking an exact position on the pitch. A sports society admin manages the turf.

Built as the Web Engineering course project at NUST Balochistan Campus (NBC).

**Live demo:** YOUR_VERCEL_URL
**API:** YOUR_RENDER_URL/api/health

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [Solution Overview](#solution-overview)
3. [Features](#features)
4. [Tech Stack](#tech-stack)
5. [System Architecture](#system-architecture)
6. [Project Structure](#project-structure)
7. [Database Design](#database-design)
8. [Business Rules](#business-rules)
9. [API Reference](#api-reference)
10. [Pages and Navigation](#pages-and-navigation)
11. [UI and Design System](#ui-and-design-system)
12. [Getting Started](#getting-started)
13. [Environment Variables](#environment-variables)
14. [Creating the Admin Account](#creating-the-admin-account)
15. [Deployment](#deployment)
16. [Security](#security)
17. [Testing Checklist](#testing-checklist)
18. [Known Limitations](#known-limitations)
19. [Future Scope](#future-scope)
20. [Author](#author)

---

## Problem Statement

The university has a futsal turf, but there is no organized way for students to use it. Matches are arranged through scattered WhatsApp groups and word of mouth, which causes:

- **Slot conflicts:** two groups arrive for the same hour because nobody can see what is booked.
- **Incomplete teams:** organizers cannot tell how many players have actually committed.
- **No position coordination:** players do not know who is playing where before arriving.
- **No accountability:** there is no record of who booked the turf or who confirmed.
- **Hard for individuals:** a student without a team has no simple way to find a match to join.

## Solution Overview

Futsal Hub is a single place where students can:

1. See turf availability by date and one-hour slot.
2. Post a match, either as one player or with a complete team.
3. Join any open match by tapping a specific position on a visual pitch.
4. Manage their own matches, while the sports society admin oversees the whole turf.

A slot is locked the moment it is booked, so double booking is impossible.

---

## Features

### Students
- Sign up and log in with name, CMS ID, batch, program, and password
- Browse all upcoming matches with a date filter and an "Open matches only" toggle
- Post a match on a valid date (next 14 days) and a one-hour slot
- Two booking modes:
  - **Join as a player:** the poster takes one position in Team A, the rest stay open
  - **Full team:** the poster enters all 6 players (plus 2 optional reserves) with name and CMS ID, and that side is closed to others
- Join a match by tapping an empty position on the pitch (6 players and 2 optional reserves per team)
- Leave a match, which frees the position
- Poster can edit the match note or cancel the match (the slot becomes free again)
- "My matches" page with Upcoming and Past tabs
- Profile page with match statistics and editable details

### Admin (sports society president)
- View and cancel any upcoming match
- Block and unblock slots (tournaments, maintenance, events) with a reason
- Search and remove users (their upcoming matches are cancelled and their positions freed)

### General
- Fully responsive for mobile, tablet, and desktop
- Vertical pitch on phones and horizontal pitch on larger screens
- Bottom tab bar on mobile and top navbar on tablet and desktop
- Match status is automatic: Open, Full, Completed, Cancelled

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Tailwind CSS, Axios, lucide-react |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Security | helmet, express-rate-limit, CORS |
| Hosting | Vercel (client), Render (server), MongoDB Atlas (database) |

---

## System Architecture

```
React (Vite) client  --HTTPS/JSON-->  Express REST API  --Mongoose-->  MongoDB Atlas
 Vercel                                Render                           Cloud
```

- The client stores the JWT in `localStorage` and sends it as `Authorization: Bearer <token>` on every request.
- The API verifies the token in the `protect` middleware, and `adminOnly` guards admin routes.
- All dates are plain `YYYY-MM-DD` strings and slots are integer start hours, evaluated in the `Asia/Karachi` time zone.

---

## Project Structure

```
nbc-futsal/
├── .gitignore
├── README.md
├── server/
│   ├── config/
│   │   ├── db.js                 # MongoDB connection
│   │   └── turf.js               # Turf hours, booking window, positions
│   ├── controllers/
│   │   ├── authController.js     # signup, login, profile
│   │   ├── matchController.js    # slots, matches, join, leave, cancel
│   │   └── adminController.js    # slot blocks, user management
│   ├── middleware/
│   │   └── auth.js               # protect, adminOnly
│   ├── models/
│   │   ├── User.js
│   │   ├── Match.js
│   │   └── SlotBlock.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── matchRoutes.js
│   │   └── adminRoutes.js
│   ├── utils/
│   │   └── dateTime.js           # Time zone aware date and slot helpers
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── client/
    ├── vercel.json               # SPA rewrite for deep links
    ├── .env.example
    ├── index.html
    └── src/
        ├── api/axios.js          # Axios instance with auth interceptors
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── Layout.jsx        # Top navbar and mobile tab bar
        │   ├── ProtectedRoute.jsx
        │   ├── Pitch.jsx         # SVG pitch, positions, reserve benches
        │   ├── MatchCard.jsx
        │   ├── StatusBadge.jsx
        │   └── admin/
        │       ├── AdminMatches.jsx
        │       ├── AdminSlots.jsx
        │       └── AdminUsers.jsx
        ├── pages/
        │   ├── Login.jsx
        │   ├── Signup.jsx
        │   ├── Home.jsx
        │   ├── NewBooking.jsx
        │   ├── MatchDetails.jsx
        │   ├── MyMatches.jsx
        │   ├── Profile.jsx
        │   ├── Admin.jsx
        │   └── NotFound.jsx
        ├── utils/
        │   ├── constants.js
        │   └── dateTime.js
        ├── App.jsx
        ├── main.jsx
        └── index.css
```

---

## Database Design

### User
| Field | Type | Notes |
|---|---|---|
| name | String | required |
| cmsId | String | required, unique |
| batch | String | required |
| program | String | required |
| password | String | bcrypt hash, hidden by default |
| role | String | `student` (default) or `admin` |

### Match
| Field | Type | Notes |
|---|---|---|
| createdBy | ObjectId (User) | the poster |
| date | String | `YYYY-MM-DD` |
| slotStart | Number | start hour, e.g. `18` means 6 PM to 7 PM |
| status | String | `open`, `full`, `completed`, `cancelled` |
| note | String | optional, max 200 characters |
| teamAClosed / teamBClosed | Boolean | true when a side was filled by the poster |
| isActive | Boolean | false after cancellation, which frees the slot |
| players | Array | see below |

Each entry in `players`:

| Field | Type | Notes |
|---|---|---|
| team | String | `A` or `B` |
| position | String | `GK`, `DF1`, `DF2`, `MD1`, `MD2`, `FW`, `R1`, `R2` |
| isReserve | Boolean | true for `R1` and `R2` |
| name, cmsId | String | stored directly, so a poster can list players without accounts |
| user | ObjectId (User) | set when the player joined with their own account |

**Slot lock:** a unique partial index on `(date, slotStart)` where `isActive` is true. The database itself rejects a second active match on the same slot, even if two students post at the same instant.

### SlotBlock (admin)
| Field | Type | Notes |
|---|---|---|
| date | String | `YYYY-MM-DD` |
| slotStart | Number | start hour |
| reason | String | optional |
| createdBy | ObjectId (User) | the admin |

Unique index on `(date, slotStart)`.

---

## Business Rules

1. One active match per one-hour slot per date (database enforced).
2. Bookings are allowed for today and the next 13 days (14 days total), and never for a slot that has already started.
3. Each team has 6 main positions and up to 2 optional reserves.
4. One position can hold only one player, and a CMS ID can appear only once per match.
5. A full-team booking needs all 6 main positions filled, and that side is closed to other students.
6. A match becomes **Full** when all 12 main positions are filled and returns to **Open** if someone leaves.
7. A match becomes **Completed** automatically once its slot has ended.
8. Cancelling a match frees its slot immediately.
9. Only the poster (or an admin) can edit or cancel a match.
10. Players added by a poster without accounts cannot leave on their own; the poster cancels instead.
11. Blocked slots cannot be booked, and a booked slot cannot be blocked until its match is cancelled.
12. Admin accounts cannot be removed.

Turf hours (opening and closing hour), the booking window, and the time zone are configured in `server/config/turf.js`.

---

## API Reference

All routes are prefixed with `/api`. Routes marked **Auth** need a valid JWT. Routes marked **Admin** need an admin account.

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/signup` | Public | Create an account |
| POST | `/auth/login` | Public | Log in with CMS ID and password |
| GET | `/auth/me` | Auth | Current user |
| PATCH | `/auth/me` | Auth | Update name, batch, program |

### Slots and matches
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/slots?date=YYYY-MM-DD` | Auth | Slot availability for a date |
| GET | `/matches?date=&open=true` | Auth | Upcoming matches, optional date and open-only filters |
| POST | `/matches` | Auth | Post a match (`mode`: `player` or `fullTeam`) |
| GET | `/matches/mine` | Auth | Matches I posted or joined |
| GET | `/matches/:id` | Auth | Match details with all players |
| PATCH | `/matches/:id` | Poster / Admin | Edit the note |
| DELETE | `/matches/:id` | Poster / Admin | Cancel the match |
| POST | `/matches/:id/join` | Auth | Join with `{ team, position }` |
| DELETE | `/matches/:id/leave` | Auth | Leave the match |

### Admin
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/admin/blocks` | Admin | List upcoming blocked slots |
| POST | `/admin/blocks` | Admin | Block a slot |
| DELETE | `/admin/blocks/:id` | Admin | Unblock a slot |
| GET | `/admin/users?search=` | Admin | Search users |
| DELETE | `/admin/users/:id` | Admin | Remove a user |

### Utility
| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check, returns `{ "ok": true }` |

---

## Pages and Navigation

| Page | Route | Access |
|---|---|---|
| Login | `/login` | Public |
| Signup | `/signup` | Public |
| Home (all matches) | `/` | Student |
| New Booking | `/new-booking` | Student |
| Match Details | `/matches/:id` | Student |
| My Matches | `/my-matches` | Student |
| Profile | `/profile` | Student |
| Admin Panel | `/admin` | Admin |
| Not Found | `*` | Public |

**Navigation:** a bottom tab bar on mobile (Home, New, Matches, Profile) and a top navbar on tablet and desktop. The Admin link appears only for admins. Match Details opens when a match card is tapped.

---

## UI and Design System

**Theme:** light, clean, and football themed.

| Token | Value |
|---|---|
| Background | `slate-50` |
| Cards | white with a light slate border |
| Primary | green (`green-600`) |
| Team A | dark green |
| Team B | blue |
| Current user | yellow |
| Status colors | Open green, Full red, Completed blue, Cancelled gray |

**Fonts:** Bebas Neue for headings, Inter for body text.

**Responsiveness:** mobile-first with Tailwind breakpoints (`sm` 640px, `md` 768px, `lg` 1024px).
- The pitch is an SVG with a `viewBox`, vertical on phones and horizontal on larger screens.
- Slot and match grids go from 2 to 3 to 6 columns.
- Touch targets are at least 44px.

---

## Getting Started

### Prerequisites
- Node.js 20 or newer
- A MongoDB Atlas account (free tier) or a local MongoDB
- Git

### 1. Clone
```bash
git clone https://github.com/YOUR_USERNAME/nbc-futsal.git
cd nbc-futsal
```

### 2. Server
```bash
cd server
npm install
cp .env.example .env     # then fill in the values
npm run dev
```
The API runs on `http://localhost:5000`. Check `http://localhost:5000/api/health`.

### 3. Client
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
The app runs on `http://localhost:5173`.

### Scripts

| Location | Command | Purpose |
|---|---|---|
| server | `npm run dev` | Start with nodemon |
| server | `npm start` | Start for production |
| client | `npm run dev` | Start the Vite dev server |
| client | `npm run build` | Production build into `dist` |
| client | `npm run lint` | Run ESLint |

---

## Environment Variables

### server/.env
| Variable | Description |
|---|---|
| `PORT` | Server port (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `CLIENT_URL` | Allowed frontend origin, no trailing slash. Separate several with commas |

### client/.env
| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the API, for example `http://localhost:5000/api` |

---

## Creating the Admin Account

1. Sign up normally with the sports society president's details.
2. In MongoDB Atlas, open Browse Collections, then the `users` collection.
3. Change that user's `role` from `student` to `admin`.
4. Log out and back in. The Admin link now appears.

---

## Deployment

| Part | Service | Settings |
|---|---|---|
| Database | MongoDB Atlas (M0) | Network access `0.0.0.0/0`, a dedicated database user |
| Server | Render Web Service | Root `server`, build `npm install`, start `npm start`, health check `/api/health` |
| Client | Vercel | Root `client`, framework Vite, `VITE_API_URL` set to the Render API URL |

After deploying the client, set `CLIENT_URL` on Render to the Vercel URL. `client/vercel.json` rewrites all routes to `index.html` so deep links work on refresh.

> The Render free tier sleeps after about 15 minutes of inactivity, so the first request can take around 50 seconds.

---

## Security

- Passwords are hashed with bcrypt and never returned by the API.
- JWTs expire after 7 days. The client logs out automatically when a token is rejected.
- Role-based access control separates student and admin routes.
- `helmet` sets secure HTTP headers, and auth routes are rate limited.
- CORS only allows the configured client origin.
- Joining a position uses an atomic database update, so two students cannot take the same position.
- Secrets live in environment variables and are excluded from Git.

---

## Testing Checklist

- [ ] Signup, login, logout, and session persistence after refresh
- [ ] Post a match as a player and as a full team
- [ ] Posted slot becomes Booked and cannot be double booked
- [ ] Join a position, and the Full status updates at 12 main players
- [ ] Leave a match, and the position and status are restored
- [ ] Poster edits the note and cancels a match (slot freed)
- [ ] Home date filter and "Open matches only" work together
- [ ] Admin cancels a match, blocks and unblocks slots, removes a user
- [ ] Students cannot open the admin page or call admin APIs
- [ ] Layout works on phone, tablet, and desktop
- [ ] Deep links survive a browser refresh

---

## Known Limitations

- The JWT is stored in `localStorage`, which is simple but exposed to XSS. HTTP-only cookies would be safer.
- Players entered by a poster are not verified against registered accounts.
- No email or push notifications yet.
- The free hosting tier has cold starts.

---

## Future Scope

- Notifications when a match fills up or is cancelled
- Player attendance history and ratings
- Tournaments and leagues
- Other university facilities (padel, basketball, cricket nets)
- Payment support for paid turf slots

---

## Author

**Muhammad Zain Khan**
BS Computer Science, NUST Balochistan Campus (NBC)
Course: Web Engineering