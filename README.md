# Ema-John Shopping App Server

Express and MongoDB Atlas REST API powering product pagination, search, category filtering, and cart product hydration for the Ema-John storefront.

## API Endpoints
- `GET /` — Service greeting
- `GET /health` — Server health check
- `GET /products?page=0&size=10&category=...&search=...&sort=asc|desc` — Paginated product list
- `GET /products/:id` — Single product lookup
- `GET /productsCount` — Total product count for pagination
- `POST /productsById` — Fetch products matching an array of IDs

## Validation & Safety
- Bounds `page >= 0` and `1 <= size <= 100` with safe defaults (`page=0`, `size=10`)
- Validates `ObjectId.isValid` before MongoDB queries
- Escapes search regex patterns in `buildProductQuery`

## Environment Variables
Copy `.env.example` to `.env` and set:
- `DB_USER` — MongoDB Atlas username
- `DB_PASS` — MongoDB Atlas password
- `PORT` — Optional port (defaults to `5000`)

## Deployment
Configured for Vercel Node.js deployment via `vercel.json`.

## Run Locally
```bash
npm install
npm start
```
