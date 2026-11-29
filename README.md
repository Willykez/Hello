# BusBooking Frontend Demo


A frontend-only bus booking experience intended to be fully usable before backend development begins.

## Run locally

```bash
npm install
npm start
```

## Demo mode

- All requests are routed through `services/api.js` into `services/mockApi.js`. No backend URL, database, API key, or environment file is required.
- Search, schedules, seats, passenger forms, simulated payment, ticket confirmation, booking management, profile, reviews, and account flows use local mock data.
- User accounts, bookings, reviews, and recent schedule searches are stored in browser localStorage. Password reset tokens are demo-only and exist in memory during the reset flow.
- Payment is simulated. No payment method is transmitted and no real payment is taken.
- The demo account is `john@example.com`; any password is accepted until a password is set through the local reset/change-password flow.
- New accounts have to use the password they registered with.

## Test

```bash
npm test
```

The mock API integration tests cover account/password flows, schedule cache reloads, booking creation and cancellation, and booking-list filters.


## Backend later

Page components continue to call the local axios-like API adapter. Once the backend is ready, the adapter can be replaced with a real client without reintroducing backend dependency into the UI development phase.

## GitHub Actions

Two workflows are included in `.github/workflows/`:

- `ci.yml` runs on pushes and pull requests to `main`/`master`, installs dependencies, runs the mock API tests, and checks the production build.
- `pages.yml` runs the tests, builds the site for the repository's GitHub Pages subpath, adds a `404.html` fallback for client-side routes, and deploys to GitHub Pages after pushes to `main`/`master` (or manually).

### Enable GitHub Pages once

1. Push this project to a GitHub repository on the `main` or `master` branch.
2. Open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Push to the default branch or manually run **Deploy Booking Demo to GitHub Pages** from the Actions tab.
5. Once the workflow completes, use the Pages deployment URL shown in the workflow summary.

The Pages workflow builds with the repository-name base path and sets React Router's basename to match. The `404.html` fallback supports refreshing client-side routes. No backend or secrets are required.
