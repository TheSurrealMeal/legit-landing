# Legit landing page

Static site + one Netlify function that writes email signups to EmailOctopus.

## Structure
- `index.html`: landing page. Every install button links to the Chrome Web Store with a `utm_medium` naming its spot. On phones the buttons point to the email form instead.
- `confirmed.html`: where people land after confirming their email. Install button and first steps.
- `privacy.html`: privacy policy, served at `/privacy`. The text is copied from `web/privacy.html` in `legit-ai-detector`; change it there first, then here. The "On this website" section is the exception: it covers this site only and lives only here.
- `favicon.svg`, `og.png`: tab icon and link preview image.
- `chrome-web-store-badge.png`: Google's official badge (large, bordered). Resize only; do not alter it.
- `netlify/functions/waitlist.mjs`: creates a PENDING contact, tag `waitlist` (posts from `/api/waitlist`).

## Visit stats
- Umami (cloud.umami.is), no cookies. The website ID sits in the script tag in the head of each page.
- It counts page views, install clicks by button ("Install click: hero" and so on) and "Email link requested".
- The privacy page promises "No cookies". Keep it that way, or change that page first.

## Required environment variable (set in Netlify)
- `EMAILOCTOPUS_API_KEY`: the EmailOctopus API key

Without that variable set, the email form returns a 500.
