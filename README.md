# Snritya Dance School

## Run locally

Requires Node.js 22.9 or newer.

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and fill in the Resend settings.
3. Start the site with `npm start` and open `http://localhost:3000`.

In PowerShell, copy the example with `Copy-Item .env.example .env`.

Create a Resend API key and set `RESEND_API_KEY` to the secret key. `onboarding@resend.dev` is configured as a test sender; Resend restricts test delivery to a verified recipient on your Resend account. For production, set `RESEND_FROM_EMAIL` to an address on your own verified domain. Booking notifications go to `simranthkur29@gmail.com` by default; change `BOOKING_TO_EMAIL` to use another inbox. Never put the API key in browser code or commit `.env`.

For deployment, set these values in the host's secret environment-variable settings, set `SITE_ORIGIN` to the exact HTTPS site origin, and bind the server to the host-provided interface with `HOST=0.0.0.0`.

The booking endpoint checks the request origin, validates fields and allowed dance styles, limits requests, rejects honeypot submissions, caps request size, escapes email content, and keeps the Resend key on the server. The sender domain and API key are required before messages can be delivered.

## Photo credit

The Bhangra performance image is by Hardial Aujla via [Pexels](https://www.pexels.com/photo/joyful-bhangra-dancer-at-outdoor-festival-37259424/) and is used under the [Pexels license](https://www.pexels.com/license/).