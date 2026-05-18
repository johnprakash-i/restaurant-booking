# Restaurant Reservation and Review Platform

Production-oriented full-stack platform built with:

- Frontend: React + TypeScript (Vite), TailwindCSS, React Router, Zustand, React Query
- Backend: Node.js + Express + TypeScript, MongoDB (Mongoose), JWT auth, Stripe
- Architecture: MVC + feature modules for scalable growth

## Monorepo Structure

```text
/server
  /src
    /config
    /controllers
    /middlewares
    /models
    /modules
      /auth
      /restaurants
      /reservations
      /reviews
      /recommendations
      /payments
      /admin
    /routes
    /services
    /types
    /utils
    app.ts
    server.ts

/client
  /src
    /app
    /components
    /features
      /auth
      /restaurants
      /reservations
      /reviews
      /admin
    /hooks
    /layouts
    /pages
    /routes
    /services
    /store
    /types
    /utils
```

## Features Implemented

- JWT auth with access token + refresh token
- Role-based access control: `user`, `owner`, `admin`
- Restaurant creation/update with cuisine, menu, location (GeoJSON), opening hours, features
- Search and filters: cuisine, city, price range, rating, geo distance
- Reservation engine with availability checks and anti-duplicate slot booking per user
- Review system with owner/admin reply and aggregate rating recalculation
- Recommendation service (personalized + popular restaurants)
- Stripe checkout session for reservation fee payments + webhook updates
- Admin panel APIs for users, restaurants, reviews, and dashboard metrics
- Premium responsive UI with lazy loaded routes, skeleton loaders, and optimistic booking flow

## Backend Setup (`/server`)

### 1) Install dependencies

```bash
cd server
npm install
```

### 2) Create environment file

```bash
cp .env.example .env
```

Update values:

- `MONGODB_URI`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `CLIENT_URL`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`

### 3) Run backend

```bash
npm run dev
```

API runs on `http://localhost:5000` by default.

## Frontend Setup (`/client`)

### 1) Install dependencies

```bash
cd client
npm install
```

### 2) Create environment file

```bash
cp .env.example .env
```

### 3) Run frontend

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Stripe Webhook (Local)

Use Stripe CLI and forward webhook events:

```bash
stripe listen --forward-to localhost:5000/api/payments/webhook
```

Copy the generated webhook secret into `server/.env` as `STRIPE_WEBHOOK_SECRET`.

## Key API Routes

- Auth
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `POST /api/auth/refresh`
  - `POST /api/auth/logout`
- Restaurants
  - `GET /api/restaurants`
  - `GET /api/restaurants/:id`
  - `GET /api/restaurants/:id/availability`
  - `POST /api/restaurants` (owner/admin)
- Reservations
  - `GET /api/reservations`
  - `POST /api/reservations`
  - `PATCH /api/reservations/:id`
  - `DELETE /api/reservations/:id`
- Reviews
  - `GET /api/reviews/restaurant/:restaurantId`
  - `POST /api/reviews`
  - `PATCH /api/reviews/:id`
  - `DELETE /api/reviews/:id`
  - `POST /api/reviews/:id/reply` (owner/admin)
- Recommendations
  - `GET /api/recommendations`
- Payments
  - `POST /api/payments/checkout`
  - `POST /api/payments/webhook`
- Admin
  - `GET /api/admin/dashboard`
  - `GET /api/admin/users`
  - `GET /api/admin/restaurants`
  - `GET /api/admin/reviews`

## Performance & Scalability Notes

- Indexed MongoDB queries (`2dsphere`, filter, and booking-related indexes)
- React Query caching and route-level lazy loading
- Zustand for minimal global state footprint
- Layered backend services and middleware for easy growth
- Pagination implemented across listing endpoints

## Production Readiness Checklist

- Add request rate limiting and WAF rules
- Add structured logger transport (e.g. Winston + ELK)
- Add Redis cache/session invalidation layer
- Add test suite (unit/integration/e2e)
- Add file upload service integration (S3/Cloudinary) for review and restaurant images
- Add CI/CD pipeline and containerization

