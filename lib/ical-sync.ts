import ICAL from "ical.js";
import { saveEventsCache, type CalendarSyncStatus, type EventsCache } from "./events-cache";
import type { CalendarEvent } from "./events";
import { getSettings } from "./settings-store";
import type { CalendarSource } from "./settings";

type IcalEvent = InstanceType<typeof ICAL.Event>;
type IcalTime = InstanceType<typeof ICAL.Time>;

type SyncRange = {
  start: Date;
  end: Date;
};

const maxOccurrencesPerCalendar = 2000;

export async function syncIcalCalendars(referenceDate = new Date()): Promise<EventsCache> {
  const settings = await getSettings();
  const range = getCurrentMonthWindow(referenceDate);
  const calendarSources = settings.calendars.filter((calendar) => calendar.url.trim());
  const syncResults = await Promise.all(calendarSources.map((calendar) => syncCalendar(calendar, range)));
  const syncedAt = new Date().toISOString();

  const cache = await saveEventsCache({
    syncedAt,
    rangeStart: range.start.toISOString(),
    rangeEnd: range.end.toISOString(),
    calendars: syncResults.map((result) => result.status),
    events: syncResults
      .flatMap((result) => result.events)
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
  });

  return cache;
}

export function normalizeIcalUrl(url: string) {
  const trimmedUrl = url.trim();

  if (trimmedUrl.toLowerCase().startsWith("webcal://")) {
    return `https://${trimmedUrl.slice("webcal://".length)}`;
  }

  return trimmedUrl;
}

async function syncCalendar(calendar: CalendarSource, range: SyncRange) {
  try {
    const icsText = await fetchCalendar(calendar);
    const events = parseCalendarEvents(icsText, calendar, range);
    const syncedAt = new Date().toISOString();

    return {
      status: {
        calendarId: calendar.id,
        calendarName: calendar.name,
        syncedAt,
        eventCount: events.length
      } satisfies CalendarSyncStatus,
      events
    };
  } catch (error) {
    return {
      status: {
        calendarId: calendar.id,
        calendarName: calendar.name,
        eventCount: 0,
        error: error instanceof Error ? error.message : "Calendar sync failed"
      } satisfies CalendarSyncStatus,
      events: []
    };
  }
}

async function fetchCalendar(calendar: CalendarSource) {
  const url = normalizeIcalUrl(calendar.url);
  const response = await fetch(url, {
    headers: {
      accept: "text/calendar, text/plain;q=0.9, */*;q=0.8",
      "user-agent": "Samsung Frame Calendar/0.1"
    },
    signal: AbortSignal.timeout(15000)
  });

  if (!response.ok) {
    throw new Error(`Fetch failed with ${response.status}`);
  }

  return response.text();
}

function parseCalendarEvents(icsText: string, calendar: CalendarSource, range: SyncRange): CalendarEvent[] {
  const component = new ICAL.Component(ICAL.parse(icsText));
  const rangeStart = ICAL.Time.fromJSDate(range.start, true);
  const rangeEnd = ICAL.Time.fromJSDate(range.end, true);

  return component
    .getAllSubcomponents("vevent")
    .map((eventComponent) => new ICAL.Event(eventComponent))
    .filter((event) => !event.isRecurrenceException())
    .flatMap((event) => expandEvent(event, calendar, rangeStart, rangeEnd))
    .slice(0, maxOccurrencesPerCalendar);
}

function expandEvent(event: IcalEvent, calendar: CalendarSource, rangeStart: IcalTime, rangeEnd: IcalTime): CalendarEvent[] {
  if (!event.isRecurring()) {
    return eventOverlapsRange(event.startDate, event.endDate, rangeStart, rangeEnd)
      ? [normalizeEvent(event, event.startDate, event.endDate, calendar)]
      : [];
  }

  const occurrences: CalendarEvent[] = [];
  const iterator = event.iterator(rangeStart);
  let occurrence = iterator.next();

  while (occurrence && occurrence.compare(rangeEnd) < 0 && occurrences.length < maxOccurrencesPerCalendar) {
    const details = event.getOccurrenceDetails(occurrence);

    if (eventOverlapsRange(details.startDate, details.endDate, rangeStart, rangeEnd)) {
      occurrences.push(normalizeEvent(details.item, details.startDate, details.endDate, calendar, occurrence));
    }

    occurrence = iterator.next();
  }

  return occurrences;
}

function normalizeEvent(
  event: IcalEvent,
  startDate: IcalTime,
  endDate: IcalTime,
  calendar: CalendarSource,
  recurrenceDate = startDate
): CalendarEvent {
  const uid = event.uid || `${calendar.id}-${startDate.toICALString()}`;
  const title = event.summary || "Untitled event";

  return {
    id: `${calendar.id}:${uid}:${recurrenceDate.toICALString()}`,
    calendarId: calendar.id,
    calendarName: calendar.name,
    title,
    start: timeToEventDate(startDate),
    end: timeToEventDate(endDate),
    allDay: startDate.isDate,
    location: event.location || undefined,
    description: event.description || undefined,
    color: event.color || undefined
  };
}

function eventOverlapsRange(startDate: IcalTime, endDate: IcalTime, rangeStart: IcalTime, rangeEnd: IcalTime) {
  return startDate.compare(rangeEnd) < 0 && endDate.compare(rangeStart) > 0;
}

function timeToEventDate(time: IcalTime) {
  if (time.isDate) {
    return toIsoDate(time.toJSDate());
  }

  return time.toJSDate().toISOString();
}

function getCurrentMonthWindow(referenceDate: Date): SyncRange {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();

  return {
    start: new Date(year, month - 1, 1),
    end: new Date(year, month + 2, 1)
  };
}

function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
