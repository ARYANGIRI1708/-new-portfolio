# Aryan Giri — Full-Stack Developer Portfolio

Production-ready full-stack developer portfolio built with **React + Vite**, **Python FastAPI**, **Uvicorn**, **Supabase (PostgreSQL & Storage)**, **Resend**, **Docker**, and **Render** (single Web Service).

## Architecture

```text
├── frontend/
│   ├── public/profile.jpg          # Replaceable personal photograph
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/              # 14-module Admin Dashboard
│   │   │   ├── AdminPortal.jsx     # Protected /admin & /admin/login shell
│   │   │   ├── Hero.jsx            # Reference hero section
│   │   │   ├── HighlightCards.jsx  # 4 highlight cards row
│   │   │   ├── Icons.jsx
│   │   │   ├── LogoMark.jsx        # AG monogram SVG
│   │   │   ├── Navbar.jsx          # Sticky navbar + light/dark toggle
│   │   │   └── PortfolioSections.jsx # About, Education, Skills, Projects, Certifications, Contact, Footer
│   │   ├── data/portfolioData.js
│   │   ├── services/               # api.js, adminApi.js, adminAuth.js
│   │   └── styles/                 # tokens.css, global.css, navbar.css, hero.css, cards.css, sections.css, responsive.css, admin.css, adminDashboard.css, modals.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── app/
│   │   ├── routers/                # health, auth, portfolio, admin, contact, uploads
│   │   ├── services/               # email_service.py (Resend), storage_service.py (Supabase Storage)
│   │   ├── auth_store.py           # PBKDF2 hashing, SHA-256 session store, rate limiter
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── exceptions.py
│   │   ├── main.py
│   │   ├── schemas.py
│   │   ├── security.py
│   │   └── store.py
│   └── requirements.txt
├── supabase/migrations/
│   ├── 0001_initial_schema.sql
│   ├── 0002_phase3_complete_schema.sql
│   └── 0003_phase5_visibility.sql
├── Dockerfile                      # Multi-stage React + FastAPI container
├── .dockerignore
├── render.yaml                     # Render single Web Service blueprint
├── .env.example
└── README.md
```

## Design Tokens (`frontend/src/styles/tokens.css`)

| Token | Hex |
| --- | --- |
| Primary Navy | `#0B1F3A` |
| Deep Navy | `#071426` |
| Accent Blue | `#315B91` |
| Background | `#F5F7FA` |
| White | `#FFFFFF` |
| Primary Text | `#172B45` |
| Muted Text | `#718096` |

## Local Development

### 1. Environment Setup

```bash
cp .env.example .env
```

Fill in your Supabase, Resend, and admin secret keys (`ADMIN_API_KEY`, `ADMIN_SECRET_KEY`, `ADMIN_RECOVERY_KEY`) locally. Root `.env` is ignored by Git and never bundled into `frontend/dist`.

### 2. Backend (FastAPI + Uvicorn)

```bash
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\uvicorn app.main:app --reload --port 8000
```

Interactive OpenAPI docs: `http://127.0.0.1:8000/docs`

### 3. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Public portfolio: `http://localhost:5173`
Admin Console: `http://localhost:5173/admin/login`

## Supabase Setup

1. Run SQL migrations in order in your **Supabase SQL Editor**:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_phase3_complete_schema.sql`
   - `supabase/migrations/0003_phase5_visibility.sql` (optional visibility/publish columns)
2. Ensure Postgres grants are present for `service_role` (all 11 tables) and `anon`/`authenticated` (`SELECT` on the 9 public display tables).
3. Verify the `portfolio-media` storage bucket exists (public read, `service_role` write/delete, 10 MB limit, allowed MIME types: JPEG, PNG, WebP, PDF).

## Admin Setup & Recovery

1. Visit `/admin/login`.
2. On first run, the **Setup** tab opens automatically. Enter your username, `ADMIN_SECRET_KEY` (from `.env`), and a password (min 10 characters).
3. Once initialized, setup locks permanently (`409 Conflict`).
4. Sessions use an **HTTP-only cookie** (`portfolio_admin_session`, `SameSite=Lax`, `Secure` enabled automatically when `APP_ENV=production`) paired with double-submit **CSRF protection** (`X-CSRF-Token`).
5. Forgot your password? Use the **Recover** tab with `ADMIN_RECOVERY_KEY` (revokes all active sessions immediately).

## API Documentation

### Public Endpoints
| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service, DB, storage, Resend & admin auth status |
| `GET` | `/api/portfolio` | Complete aggregate portfolio payload |
| `GET` | `/api/profile`, `/api/hero`, `/api/about` | Singleton content sections |
| `GET` | `/api/education`, `/api/skills`, `/api/projects`, `/api/certifications`, `/api/social-links` | Ordered public lists |
| `GET` | `/api/site-settings` | Title, theme, footer & maintenance mode |
| `POST` | `/api/contact` | Validated save-first submission + Resend notification |

### Admin Auth Endpoints
| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/admin/auth/status` | Initialization & config flags (no secrets) |
| `POST` | `/api/admin/auth/setup` | One-time admin initialization |
| `POST` | `/api/admin/auth/login` | Cookie session login (rate-limited) |
| `GET` | `/api/admin/auth/session` | Validate active session cookie |
| `POST` | `/api/admin/auth/recover` | Password reset via `ADMIN_RECOVERY_KEY` |
| `POST` | `/api/admin/auth/logout` | CSRF-checked session revocation & cookie clear |

### Protected Admin Endpoints (Session + CSRF or `X-Admin-API-Key`)
| Method | Endpoint | Purpose |
| --- | --- | --- |
| `PUT` | `/api/admin/profile`, `/hero`, `/about`, `/site-settings` | Update singleton sections |
| `GET/PUT` | `/api/admin/notification-settings` | Read/update email notification settings |
| `POST/PUT/DELETE` | `/api/admin/education`, `/skills`, `/projects`, `/certifications`, `/social-links` | Full CRUD operations |
| `GET/PATCH/DELETE` | `/api/admin/messages` | View, mark read/unread, delete messages |
| `POST` | `/api/admin/notifications/test` | Send real test email via Resend |
| `POST/DELETE` | `/api/admin/uploads/{category}` | Validated uploads (`profiles`, `projects`, `certificates`, `resumes`) |

## Docker & Render Deployment

### Local Docker Build
```bash
docker build -t aryan-portfolio .
docker run -p 8000:8000 --env-file .env aryan-portfolio
```

### Deploy on Render (Single Web Service)
1. Push this repository to GitHub (confirm `.env` is NOT committed).
2. In Render, choose **New → Blueprint** (uses `render.yaml`) or **New → Web Service** with **Docker** runtime.
3. Set all secret environment variables (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_API_KEY`, `ADMIN_SECRET_KEY`, `ADMIN_RECOVERY_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_RECIPIENT_EMAIL`, `CORS_ORIGINS`) in the Render Dashboard.
4. Keep `APP_ENV=production` so `Secure` cookies are enforced over HTTPS.
5. Health check path: `/api/health`.
