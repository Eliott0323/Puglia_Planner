# Puglia Itinerary Planner

Static web app for planning a Puglia trip with daily itinerary notes and an embedded Google Maps view.

## Publish

This app can be hosted on any static web host because it only needs these files:

- `index.html`
- `styles.css`
- `app.js`
- `manifest.webmanifest`
- `sw.js`

Good options:

- Netlify: drag this folder into a new Netlify site.
- Vercel: import the folder as a static project.
- GitHub Pages: push these files to a repository and enable Pages for the branch.

After publishing, open the hosted URL on your phone or iPad. Use `Share trip link` to send your current itinerary to your travel partner.

## Updating GitHub Pages

If the hosted page keeps showing an older version after you upload new files, upload the latest `sw.js` too, then refresh the page twice. The service worker is configured to fetch fresh same-site files first and only use the cache when the network is unavailable.

If the hosted page is loading old trip data saved in that browser, add `?reset=1` to the end of the GitHub Pages URL once.

## Sharing model

The share button creates a link containing the current itinerary snapshot. Anyone opening that link gets the same trip loaded into their browser.

Edits are saved locally on each device. Live collaborative editing requires a backend such as Firebase, Supabase, or a small custom API.
