# Project: Samsung Frame Ambient Calendar

## Goal
Build a local web app that displays a calm, fullscreen family calendar on a Samsung Frame TV via Raspberry Pi 3 HDMI.

The app should:
- show a beautiful monthly calendar UI
- source data from iCal / CalDAV
- run fullscreen in Chromium kiosk mode on Raspberry Pi
- allow settings changes later through an admin page/PWA
- support dark/light mode
- be simple, local-first, and reliable

## Target architecture

iCal / CalDAV
→ Node/Next.js backend
→ local event cache
→ display page `/display`
→ Raspberry Pi Chromium kiosk
→ Samsung Frame HDMI

Later:
phone/Mac
→ `/admin`
→ update settings
→ display refreshes automatically

## Recommended stack

- Next.js
- TypeScript
- SQLite or JSON file for local cache/settings
- CSS modules or Tailwind
- CalDAV client: `tsdav`
- Date handling: `date-fns`
- Runtime: Node.js on Raspberry Pi
- Display: Chromium kiosk mode

CalDAV should run server-side because browser CalDAV calls are often blocked by CORS; `tsdav` explicitly recommends using it from a backend/server environment. :contentReference[oaicite:0]{index=0}

## Main routes

### `/display`
Fullscreen TV calendar view.

Requirements:
- no visible browser UI
- no controls
- optimized for 16:9 TV
- large typography
- month grid
- today highlighted
- event summaries inside each day
- dark/light theme from settings

### `/admin`
Simple settings page, not PWA initially.

Settings:
- theme: `light | dark`
- calendar view: initially only `month`
- refresh interval
- visible calendars
- language: `en | it | pt`

### `/api/events`
Returns normalized calendar events.

### `/api/settings`
GET/POST app settings.

### `/api/sync`
Manual calendar sync trigger.

## Data model

### Event

```ts
type CalendarEvent = {
  id: string;
  calendarId: string;
  calendarName: string;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  location?: string;
  description?: string;
  color?: string;
};