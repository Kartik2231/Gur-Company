# MongoDB-only API

The website's active Node.js API uses MongoDB Atlas as its only database. Vercel deploys it alongside the Vite site; PHP and MySQL are not used to serve the website. MongoDB stores accounts, sessions, orders, products, visibility settings, and uploaded images.

## Configure MongoDB

1. Create a MongoDB Atlas database and a database user with read/write access to that database.
2. Copy `.env.example` to `.env.local` for local development and set `MONGODB_URI`, `MONGODB_DATABASE`, and `DEMO_UPI_ID`. Never commit `.env.local` or paste database credentials into source code.
3. Use the Production values in Vercel as the source of truth: set the same `MONGODB_URI` and `MONGODB_DATABASE` in `.env.local`, then configure those variables in the Vercel project's **Settings → Environment Variables** for Production and Preview. The URI must point to the same Atlas cluster, and the database name must match exactly, including capitalization. If `MONGODB_DATABASE` is unset, the API defaults to `gur-company`.
4. Restart the local Vite server after changing `.env.local`, and redeploy after changing Vercel environment variables. Local changes will then affect the live database too, so treat local testing as production data.
5. Deploy the project root. Vercel uses `vercel.json` to build `dist` and route the Node API. The project requires Node 22.

Admin login passwords are stored as hashes in MongoDB. Change them in the dashboard; never put admin email/password values in `.env.local`, `.env.example`, or source code.

Vercel serverless functions do not have persistent local storage, so uploaded images are stored in MongoDB rather than on the function filesystem. Product and cancellation evidence uploads accept JPEG, PNG, and WebP images up to 3 MB to stay within Vercel's request-size limit.

## Run locally

After setting `.env.local`, run:

```powershell
npm install
npm run dev
```

Vite's local middleware sends `/api/*` requests to the same MongoDB-backed handler used by Vercel.

## Existing data

The app now starts with MongoDB data only. Existing accounts, orders, and admin-added products left in a legacy MySQL database are not imported and will not appear in Atlas. No MySQL connection or migration command is part of this project workflow. Existing built-in catalog products continue to come from the app's source files.

## Behavior

- Sign-in uses an HTTP-only, same-site cookie backed by expiring MongoDB sessions.
- Admin routes check the user's `role` on the server. New registrations are customers.
- Orders keep their item and price snapshots.
- Order creation requires a structured delivery address for a supported country and rechecks its postal code, selected location, city, and region against a country-specific postal directory. Only the country and postal code are sent to the lookup provider; the street/building number is not independently verified.
- Admins can cancel confirmed orders; successful demo UPI orders are marked for a pending demo refund.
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
- `POST /api/address/validate-postal-code` (authenticated; checks the postal code against the selected country and returns matching locations)
- `POST /api/orders`
- `GET /api/orders/{orderId}`
- `POST /api/orders/{orderId}/cancellation`
- `GET /api/admin/orders` (admin only)
- `POST /api/admin/orders/{orderId}/cancel` (admin only; confirmed orders only)

Checkout postal lookups use India Post for India and Zippopotam.us for the other listed countries. The country selector is limited to countries supported by that lookup data; a matching postal location does not confirm Gur Company shipping serviceability.
- `POST /api/admin/orders/{orderId}/delivery` (admin only)
- `POST /api/admin/password` (admin only)
- `GET /api/admin/products` (admin only)
- `POST /api/admin/products` (admin only)
- `POST /api/admin/products/{productId}/availability` (admin only)
- `GET /api/products`
- `GET /api/products/images/{imageFilename}`

Legacy PHP/MySQL files may remain in this folder, but the Vite and Vercel website do not invoke them.
