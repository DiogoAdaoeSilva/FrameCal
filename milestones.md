# Build Milestone 1 of a Samsung Frame ambient calendar application.

Tech stack:
- Next.js
- TypeScript
- Tailwind
- App Router

Goal:
Create a fullscreen monthly calendar display optimized for a Samsung Frame TV connected to a Raspberry Pi 3 in Chromium kiosk mode.

Requirements:
- 1920x1080 optimized
- calm ambient design
- monochrome aesthetic
- lots of whitespace
- no animations
- dark/light theme toggle from hardcoded settings
- static mock events only initially
- no backend yet
- no CalDAV yet

Routes:
- /display

Components:
- MonthCalendar
- DayCell
- EventList

Design inspiration:
- Apple Calendar monthly view
- Muji / editorial layouts
- ambient household display
- not productivity-dashboard aesthetic

Important:
- optimize readability from several meters away
- avoid dense layouts
- use large typography
- subtle today highlight
- events should not look like colorful pills

Stretch goal:
- auto-refresh every minute
- current time indicator


# Milestone 2 — Local settings
Add /admin.
Acceptance criteria:
changing theme in /admin updates stored settings
/display reads settings
display refreshes automatically every 5–10 seconds
no WebSockets yet; polling is fine
Milestone 3 — iCal / CalDAV sync
Add server-side calendar sync.
Start with one calendar source.
Acceptance criteria:
credentials stored in .env.local
sync fetches events for current month ± 1 month
events are normalized into local cache
/display renders real events
Use tsdav or similar server-side CalDAV client. Google and Apple-style calendar access can be handled through CalDAV/iCalendar-style protocols; Google documents CalDAV as a standard WebDAV extension for calendar access.
Milestone 4 — Raspberry Pi kiosk
Deploy app to Raspberry Pi 3.
Acceptance criteria:
app starts on boot
Chromium opens /display fullscreen
cursor hidden
screen does not blank
Pi reconnects after reboot
Use systemd for reliability. Recent Raspberry Pi kiosk setups commonly use a systemd service plus a launch script for Chromium kiosk mode.