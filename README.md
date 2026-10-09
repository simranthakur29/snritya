# Snritya Dance School

## Run locally

Requires Node.js 22.9 or newer.

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and fill in the Resend settings.
3. Start the site with `npm start` and open `http://localhost:3000`.

In PowerShell, copy the example with `Copy-Item .env.example .env`.

Create a Resend API key and set `RESEND_API_KEY` to the secret key. `onboarding@resend.dev` is configured as a test sender; Resend restricts test delivery to a verified recipient on your Resend account. For production, set `RESEND_FROM_EMAIL` to an address on your own verified domain. Booking notifications go to `simranthkur29@gmail.com` by default; change `BOOKING_TO_EMAIL` to use another inbox. Never put the API key in browser code or commit `.env`.

For Netlify, the project includes a serverless booking function and a `/api/bookings` rewrite. Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `BOOKING_TO_EMAIL` in **Site configuration → Environment variables**, then redeploy so Netlify builds the function. Set `SITE_ORIGIN` to `https://snritya.netlify.app` (or your exact production domain). Do not set `HOST` or `PORT` on Netlify. For local Node deployment, keep using `npm start` and set `HOST=0.0.0.0` only when the hosting platform requires it.

The booking endpoint checks the request origin, validates fields and allowed dance styles, limits requests, rejects honeypot submissions, caps request size, escapes email content, and keeps the Resend key on the server. The sender address and API key are required before messages can be delivered. Netlify environment-variable changes take effect after a new deploy.

## Photo credit

The Bhangra performance image is by Hardial Aujla via [Pexels](https://www.pexels.com/photo/joyful-bhangra-dancer-at-outdoor-festival-37259424/) and is used under the [Pexels license](https://www.pexels.com/license/).