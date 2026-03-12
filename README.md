<<<<<<< HEAD
# JoDrive - Driver Service Platform (Next.js + JavaScript)

A full-stack MVP for a driver service business with:
- Driver application onboarding (with file uploads + manual admin verification)
- Customer signup/login + service request flow
- Admin dashboard for reviewing drivers, customers, and requests
- Role-based auth and protected routes
- Google Sheets + Google Drive integration with mock local fallback
- Email notifications for application lifecycle

## Stack
- Frontend: Next.js App Router, React, JavaScript
- Styling: Tailwind CSS
- Validation: Zod + React Hook Form
- Auth: JWT session cookie (HTTP-only, SameSite=Lax)
- Storage abstraction:
  - Primary: Google Sheets + Google Drive APIs
  - Fallback: local JSON DB (`.data/mock-db.json`) + local file storage (`public/mock_uploads`)
- Email: Nodemailer (mock logging when SMTP is not configured)

## Core business rules implemented
- Drivers register with full application and required files.
- Driver types: `with_car` / `without_car`.
- Driver accounts are created with `pending` status.
- Drivers cannot access dashboard until approved by admin.
- Attempting login before approval returns: `Your account is pending verification.`
- Customers can sign up and use the platform immediately.
- Admin can approve/reject driver applications and trigger driver emails.

## Architecture
- `types/`: domain models and shared types
- `lib/services/data-store.js`: persistence abstraction (`DataStore` interface)
- `lib/services/google-sheets-store.js`: Google Sheets implementation
- `lib/services/mock-json-store.js`: local fallback implementation
- `lib/services/file-storage.js`: file storage abstraction
- `lib/services/google-drive-storage.js`: Google Drive implementation
- `lib/services/mock-file-storage.js`: local fallback upload implementation
- `lib/services/email-service.js`: email sending + templates
- `app/api/**`: REST endpoints
- `middleware.js`: role-based protected pages
- `components/**`: reusable UI components and forms

This abstraction allows replacing Google Sheets with PostgreSQL later by adding a new `DataStore` implementation.

## Folder structure

```txt
app/
  api/
    auth/
      register-driver/route.js
      register-customer/route.js
      login/route.js
      logout/route.js
    drivers/me/route.js
    customers/me/route.js
    admin/
      drivers/route.js
      drivers/[id]/route.js
      drivers/[id]/approve/route.js
      drivers/[id]/reject/route.js
      customers/route.js
      requests/route.js
    requests/route.js
  page.jsx
  login/page.jsx
  driver/
    signup/page.jsx
    pending/page.jsx
    dashboard/page.jsx
  customer/
    signup/page.jsx
    dashboard/page.jsx
    requests/page.jsx
    requests/new/page.jsx
  admin/
    login/page.jsx
    dashboard/page.jsx
    drivers/page.jsx
    drivers/[id]/page.jsx
    customers/page.jsx
    requests/page.jsx
components/
  app-shell.jsx
  status-badge.jsx
  dashboard-table.jsx
  upload-field.jsx
  forms/
    driver-signup-form.jsx
    customer-signup-form.jsx
    login-form.jsx
    request-form.jsx
  ui/
    button.jsx
    input.jsx
    textarea.jsx
lib/
  auth.js
  constants.js
  csv.js
  env.js
  i18n.js
  ids.js
  permissions.js
  rate-limit.js
  upload-validation.js
  utils.js
  validators.js
  services/
    bootstrap.js
    data-store.js
    google-auth.js
    google-drive-storage.js
    google-sheets-store.js
    mock-file-storage.js
    mock-json-store.js
    email-service.js
scripts/
  seed-admin.js
types/
  index.js
```

## Environment variables
Copy `.env.example` to `.env.local` and update values:

```bash
cp .env.example .env.local
```

Required minimum for local fallback:
- `JWT_SECRET`
- `ADMIN_SEED_EMAIL`
- `ADMIN_SEED_PASSWORD`

Enable Google integrations by setting:
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `GOOGLE_PRIVATE_KEY`
- `GOOGLE_SHEETS_ID`
- `GOOGLE_DRIVE_ROOT_FOLDER_ID`

Enable SMTP emails by setting:
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create env file:
   ```bash
   cp .env.example .env.local
   ```
3. (Optional) Seed admin manually:
   ```bash
   npm run seed:admin
   ```
4. Run dev server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000)

## Default admin (if unchanged)
- Email: `admin@jodrive.local`
- Password: `Admin123!`

## API endpoints
- `POST /api/auth/register-driver`
- `POST /api/auth/register-customer`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/drivers/me`
- `GET /api/customers/me`
- `GET /api/admin/drivers`
- `GET /api/admin/drivers/:id`
- `PATCH /api/admin/drivers/:id/approve`
- `PATCH /api/admin/drivers/:id/reject`
- `GET /api/admin/customers`
- `GET /api/admin/requests`
- `POST /api/requests`
- `GET /api/requests` (customer request history)

## Security notes
- Passwords hashed with `bcryptjs`.
- Input validation with Zod.
- Upload MIME type and max-size checks.
- Role-based protected pages with middleware.
- Role checks on API routes.
- In-memory rate limiting for auth and request submission endpoints.
- HTTP-only session cookie.
- Server-side sanitization of text fields.

## Google integration behavior
- If Google env variables are configured: uses Google Sheets/Drive.
- If missing: uses local fallback automatically.
- This makes local development possible with no external setup.

## Export/data handling
- Admin pages support filtering/search in UI.
- CSV export is available via:
  - `/api/admin/drivers?format=csv`
  - `/api/admin/customers?format=csv`
  - `/api/admin/requests?format=csv`

## Notes
- Payment receipts are stored in `payments` sheet/store.
- Driver status transitions trigger driver email notifications.
- New driver application triggers admin notification email.



=======
# jodrive
Uber clone
>>>>>>> d398a2ccca13db9305a8e02220ba8163dee03570
