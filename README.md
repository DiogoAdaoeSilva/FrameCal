# Samsung Frame Calendar

A local-first ambient calendar display for a Samsung Frame TV driven by a Raspberry Pi and Chromium kiosk mode. The app renders a quiet fullscreen monthly calendar at `/display`, with a companion admin/PWA page at `/admin` for theme, language, calendar visibility, and iCal source settings.

## Features

- Fullscreen monthly calendar optimized for a 16:9 TV display
- Light and dark display themes
- Localized UI copy for English, Italian, and Portuguese
- Admin settings page with PWA metadata and install prompt
- Multiple iCal calendar sources with per-calendar visibility
- Manual sync endpoint plus display-side polling for fresh settings and events
- Local JSON storage for settings and synced event cache
- Mock events fallback when no calendar source is configured

## Tech Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- `ical.js` and `rrule` for iCal parsing and recurring events

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the app:

- Display view: `http://localhost:3000/display`
- Admin view: `http://localhost:3000/admin`

The root route redirects to `/display`.

## Scripts

```bash
npm run dev        # Start the Next.js development server
npm run build      # Build the production app
npm run start      # Start the production server
npm run lint       # Run TypeScript checks
npm run typecheck  # Run TypeScript checks
```

## Calendar Setup

1. Open `/admin`.
2. Add or edit calendar sources.
3. Paste each calendar's iCal URL.
4. Toggle which calendars should be visible on the display.
5. Save settings.
6. Use "Sync calendars" to fetch events immediately.

Settings are stored in `data/settings.json`. Synced events are stored in `data/events.json`. Both files are intentionally ignored by git because they can contain private calendar URLs and personal event data.

The display polls:

- `/api/settings` every 7 seconds
- `/api/events` every 10 seconds

The events API also performs an automatic iCal sync when configured calendars exist and the cache is older than the app's sync interval.

## Routes

- `/display` - fullscreen TV calendar display
- `/admin` - local admin/settings page
- `/api/settings` - read or update display settings
- `/api/events` - read cached events, with automatic sync when needed
- `/api/sync` - manually sync configured iCal calendars

## Project Structure

```text
app/                 Next.js routes, API handlers, manifest, and layout
components/          Calendar display, day cells, event list, admin form, PWA installer
lib/                 Calendar helpers, settings store, iCal sync, cache handling, i18n
public/              PWA icons and service worker
data/                Local runtime settings and events cache, ignored by git
project-brief.md     Original product and architecture brief
milestones.md        Build milestone notes
```

## Raspberry Pi Kiosk Target

The intended deployment target is a Raspberry Pi connected to a Samsung Frame TV over HDMI, running Chromium in kiosk mode against `/display`.

The project does not yet include the Pi systemd unit or kiosk launch script. A typical production setup should:

- Run the Next.js app on boot
- Launch Chromium fullscreen to `/display`
- Hide the cursor
- Prevent screen blanking
- Restart services after reboot or failure

## Notes

- iCal URLs using `webcal://` are normalized to `https://` before fetching.
- Calendar sync currently fetches events for the current month plus one month before and after.
- If no iCal source is configured, the display uses bundled mock events so the UI remains populated during development.
