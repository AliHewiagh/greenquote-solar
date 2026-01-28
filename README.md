# GreenQuote - Solar Financing Pre-Qualification

A full-stack application that allows authenticated users to request pre-qualification quotes for residential solar system financing.

## Tech Stack

### Backend

- **Framework**: NestJS (Node.js)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with Passport.js
- **Validation**: class-validator + class-transformer
- **Documentation**: Swagger/OpenAPI

### Frontend

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios

## Quick Start

### Option 1: Docker (Recommended - One Command)

```bash
# Clone the repository
git clone <repo-url>
cd "greenquote-cloover-challenge"

# Start everything with one command
docker-compose up --build
```

This automatically:

- Starts PostgreSQL database
- Runs database migrations
- Seeds admin user (admin@test.com / admin123)
- Starts the backend API on port 4000
- Starts the frontend on port 3000

**Access the app:**

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000/api
- API Docs (Swagger): http://localhost:4000/api/docs

To stop:

```bash
docker-compose down
```

### Option 2: Manual Setup (For Development)

#### Prerequisites

- Node.js 20+
- pnpm
- Docker (for PostgreSQL)

#### 1. Start Database

```bash
# Start PostgreSQL only
docker-compose -f docker-compose.dev.yml up -d
```

#### 2. Backend Setup

```bash
cd backend

# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env

# Run database migrations
pnpm prisma migrate dev

# Seed the database (creates admin user)
pnpm prisma db seed

# Start development server (with hot reload)
pnpm start:dev
```

Backend runs at `http://localhost:4000`

#### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env.local

# Start development server (with hot reload)
pnpm dev
```

Frontend runs at `http://localhost:3000`

## Test Accounts

| Role  | Email          | Password |
| ----- | -------------- | -------- |
| Admin | admin@test.com | admin123 |
| User  | (register new) | -        |

## Features

### User Features

- Register / Login with email & password
- Create solar financing quotes
- View quote results with 3 financing options (5/10/15 years)
- View quote history

### Admin Features

- View all quotes from all users
- Search/filter quotes by user name or email

## API Endpoints

### Authentication

| Method | Endpoint           | Description       | Auth |
| ------ | ------------------ | ----------------- | ---- |
| POST   | /api/auth/register | Register new user | No   |
| POST   | /api/auth/login    | Login user        | No   |
| GET    | /api/auth/profile  | Get current user  | Yes  |

### Quotes

| Method | Endpoint        | Description       | Auth |
| ------ | --------------- | ----------------- | ---- |
| POST   | /api/quotes     | Create new quote  | Yes  |
| GET    | /api/quotes     | Get user's quotes | Yes  |
| GET    | /api/quotes/:id | Get quote by ID   | Yes  |

### Admin (requires admin role)

| Method | Endpoint              | Description                  | Auth  |
| ------ | --------------------- | ---------------------------- | ----- |
| GET    | /api/admin/quotes     | Get all quotes               | Admin |
| GET    | /api/admin/quotes/:id | Get any quote with user info | Admin |

### Health

| Method | Endpoint    | Description  | Auth |
| ------ | ----------- | ------------ | ---- |
| GET    | /api/health | Health check | No   |

**Interactive API Docs**: http://localhost:4000/api/docs

## Pricing Model

| Component    | Formula                                 |
| ------------ | --------------------------------------- |
| System Price | `systemSizeKw × $1,200`                 |
| Principal    | `systemPrice - downPayment`             |
| Risk Band A  | consumption ≥ 400 kWh AND size ≤ 6 kW   |
| Risk Band B  | consumption ≥ 250 kWh                   |
| Risk Band C  | otherwise                               |
| APR          | A → 6.9%, B → 8.9%, C → 11.9%           |
| Terms        | 5, 10, 15 years (standard amortization) |

## Running Tests

```bash
# Backend tests (55 tests)
cd backend
pnpm test           # Run all tests
pnpm test:watch     # Watch mode
pnpm test:cov       # Coverage report
```

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── common/          # Decorators, guards, types
│   │   ├── database/        # Prisma service
│   │   └── modules/
│   │       ├── auth/        # JWT authentication
│   │       ├── health/      # Health check endpoint
│   │       ├── pricing/     # Pricing calculation logic
│   │       └── quotes/      # Quotes CRUD + admin
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   ├── migrations/      # DB migrations
│   │   └── seed.ts          # Seed data (admin user)
│   ├── Dockerfile
│   └── docker-entrypoint.sh # Auto-migration on startup
│
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js pages (App Router)
│   │   ├── components/      # UI & form components
│   │   ├── lib/             # API client, validations, utils
│   │   ├── providers/       # Auth context provider
│   │   └── types/           # TypeScript interfaces
│   └── Dockerfile
│
├── docker-compose.yml       # Full stack (DB + API + Web)
├── docker-compose.dev.yml   # Development (DB only)
└── README.md
```

## Architecture Decisions

### Why NestJS?

- Strong TypeScript support with decorators
- Built-in dependency injection for testability
- Modular architecture that scales
- First-class Swagger/OpenAPI integration

### Why Next.js with App Router?

- **Server Components**: Static pages render without client JS
- **Client Components**: Interactive forms with state
- **Middleware**: Route protection at edge
- Built-in optimizations

### Why Prisma?

- Type-safe database queries
- Auto-generated migrations
- Easy seeding for test data

### Component Types Used

| Type             | Use Case                | Example                |
| ---------------- | ----------------------- | ---------------------- |
| Server Component | Static content, layouts | Home page, page shells |
| Client Component | Forms, interactivity    | LoginForm, QuoteForm   |
| Protected Route  | Auth-required pages     | /quotes, /admin        |

## Trade-offs & Limitations

1. **JWT in localStorage**: Simpler implementation but vulnerable to XSS. Production should use httpOnly cookies.

2. **No refresh tokens**: Tokens expire after 7 days. Could add refresh token rotation.

3. **Basic error handling**: Could add global error boundary and toast notifications.

4. **No rate limiting**: Should add for production to prevent abuse.

## What I'd Add Next

1. **E2E Tests**: Playwright tests for critical flows
2. **Rate Limiting**: Protect API from abuse
3. **Refresh Tokens**: Better session management
4. **Database Indexes & Pagination**: Add indexes on frequently queried fields (userId, createdAt) and cursor-based pagination for better performance at scale
5. **CI/CD Pipeline**: GitHub Actions for automated deployment

## Deployment Recommendations

### GCP

- **Cloud Run**: Containerized, auto-scaling, pay-per-use
- **Cloud SQL**: Managed PostgreSQL
- **Cloud Build**: CI/CD pipeline

### CI/CD Pipeline

```yaml
# GitHub Actions would:
1. Run linting (ESLint)
2. Run unit tests (Jest)
3. Build Docker images
4. Push to Container Registry
5. Deploy to Cloud Run
```

## Environment Variables

### Backend (.env)

```env
DATABASE_URL=postgresql://user:pass@localhost:5432/greenquote
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
PORT=4000
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

## License

MIT
