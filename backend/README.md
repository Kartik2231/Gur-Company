# Vercel API with MongoDB

The React app now uses the Node.js serverless API in `api/[...path].js`. Vercel deploys it alongside the Vite site; PHP is no longer needed to serve the website. MongoDB stores accounts, sessions, orders, products, visibility settings, and uploaded images.

## Configure MongoDB

1. Create a MongoDB Atlas database and a database user with read/write access to that database.
2. Copy `.env.example` to `.env.local` for local development and set `MONGODB_URI`, `MONGODB_DATABASE`, and `DEMO_UPI_ID`. Never commit `.env.local` or paste database credentials into source code.
3. Add the same variables in the Vercel project's **Settings → Environment Variables** for Production and Preview.
4. Deploy the project root. Vercel uses `vercel.json` to build `dist` and route the Node API. The project requires Node 22.

Vercel serverless functions do not have persistent local storage, so uploaded images are stored in MongoDB rather than on the function filesystem. Product and cancellation evidence uploads accept JPEG, PNG, and WebP images up to 3 MB to stay within Vercel's request-size limit.

## Run locally

After setting `.env.local`, run:

```powershell
npm install
npm run dev
```

Vite's local middleware sends `/api/*` requests to the same MongoDB-backed handler used by Vercel.

## Move existing MySQL data

The PHP/MySQL data is not automatically copied by deployment. Run this one-time migration from the project root before switching the site to MongoDB. It copies users (including password hashes and roles), orders and item snapshots, cancellation/refund/delivery status, dashboard products and visibility settings. Product and evidence files are copied from the existing `backend\storage` folders when present. Existing MongoDB records are not overwritten.

Set these variables in the terminal running the migration:

```powershell
$env:MONGODB_URI = 'your-mongodb-connection-string'
$env:MONGODB_DATABASE = 'gur-company'
$env:MYSQL_HOST = '127.0.0.1'
$env:MYSQL_PORT = '3306'
$env:MYSQL_DATABASE = 'gur-company'
$env:MYSQL_USER = 'your-mysql-user'
$env:MYSQL_PASSWORD = 'your-mysql-password'
npm run migrate:mysql
```

The migration uses `mysql2/promise`. It first tests MySQL and MongoDB connections before creating indexes or copying data. It does not print passwords or record contents.

### Secure MySQL authentication

Prefer TLS with your MySQL server's trusted CA certificate:

```powershell
$env:MYSQL_SSL_CA = 'C:\path\to\trusted-mysql-ca.pem'
```

`MYSQL_SSL_CA` enables certificate verification; do not use a self-signed certificate unless you have verified and trust that certificate. Alternatively, pin the MySQL server's trusted RSA public-key PEM file:

```powershell
$env:MYSQL_SERVER_PUBLIC_KEY = 'C:\path\to\trusted-mysql-server-public-key.pem'
```

For a local development MySQL server that listens only on `127.0.0.1` and has no TLS configured, you may explicitly enable RSA key retrieval for that loopback connection:

```powershell
$env:MYSQL_HOST = '127.0.0.1'
$env:MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL = 'true'
```

This option is rejected for non-loopback hosts and must not be used for a remote database. It trusts the key returned by the local server, so keep MySQL bound to loopback and use TLS or a pinned key for any network connection. Do not set this option together with `MYSQL_SSL_CA` or `MYSQL_SERVER_PUBLIC_KEY`. The flag is off by default.

## Behavior

- Sign-in uses an HTTP-only, same-site cookie backed by expiring MongoDB sessions.
- Admin routes check the user's `role` on the server. Existing admin roles are preserved by the migration; new registrations are customers.
- Orders keep their item and price snapshots.
- Product visibility hides and restores products without deleting their data.
- UPI, payment, and refund completion are demo flows. No real payment is collected or refunded. A refund is marked complete on the first order API read after its 24-hour due time.
- Uploaded cancellation evidence is stored with the order and is marked pending review. The site does not automatically verify the contents of the image.

## API endpoints

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET /api/orders`
- `POST /api/orders`
- `GET /api/orders/{orderId}`
- `POST /api/orders/{orderId}/cancellation`
- `GET /api/admin/orders` (admin only)
- `POST /api/admin/orders/{orderId}/delivery` (admin only)
- `POST /api/admin/password` (admin only)
- `GET /api/admin/products` (admin only)
- `POST /api/admin/products` (admin only)
- `POST /api/admin/products/{productId}/availability` (admin only)
- `GET /api/products`
- `GET /api/products/images/{imageFilename}`

The PHP files in this folder are legacy local-MySQL setup and migration utilities; they are not used by the Vercel API.
