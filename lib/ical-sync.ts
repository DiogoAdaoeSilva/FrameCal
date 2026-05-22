import ICAL from "ical.js";
import { rrulestr } from "rrule";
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
const autoSyncIntervalMs = 5 * 60 * 1000;

let currentAutoSync: Promise<EventsCache> | null = null;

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

export async function getAutoSyncedEventsCache(cache: EventsCache, referenceDate = new Date()): Promise<EventsCache> {
  if (!(await shouldAutoSync(cache, referenceDate))) {
    return cache;
  }

  if (!currentAutoSync) {
    currentAutoSync = syncIcalCalendars(referenceDate).finally(() => {
      currentAutoSync = null;
    });
  }

  try {
    return await currentAutoSync;
  } catch {
    return cache;
  }
}

async function shouldAutoSync(cache: EventsCache, referenceDate: Date) {
  const settings = await getSettings();
  const hasConfiguredCalendar = settings.calendars.some((calendar) => calendar.url.trim());

  if (!hasConfiguredCalendar) {
    return false;
  }

  if (!cache.syncedAt) {
    return true;
  }

  const syncedAt = new Date(cache.syncedAt).getTime();

  return !Number.isFinite(syncedAt) || referenceDate.getTime() - syncedAt >= autoSyncIntervalMs;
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

  return expandRecurringEvent(event, calendar, rangeStart, rangeEnd);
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
    return icalDateToIsoDate(time);
  }

  return time.toJSDate().toISOString();
}

function expandRecurringEvent(
  event: IcalEvent,
  calendar: CalendarSource,
  rangeStart: IcalTime,
  rangeEnd: IcalTime
): CalendarEvent[] {
  const ruleText = getRecurringRuleText(event);

  if (!ruleText) {
    return [];
  }

  const durationMs = Math.max(event.endDate.toJSDate().getTime() - event.startDate.toJSDate().getTime(), 0);
  const searchStart = new Date(rangeStart.toJSDate().getTime() - durationMs);
  const searchEnd = rangeEnd.toJSDate();
  const occurrences = rrulestr(ruleText)
    .between(searchStart, searchEnd, false)
    .slice(0, maxOccurrencesPerCalendar);

  return occurrences
    .map((occurrenceStart) => normalizeRecurringEvent(event, occurrenceStart, durationMs, calendar))
    .filter((occurrence) => dateStringsOverlapRange(occurrence.start, occurrence.end, rangeStart, rangeEnd));
}

function getRecurringRuleText(event: IcalEvent) {
  const rrule = event.component.getFirstPropertyValue("rrule");

  if (!rrule) {
    return null;
  }

  const lines = [`DTSTART:${timeToRRuleDate(event.startDate)}`, `RRULE:${rrule.toString()}`];

  event.component.getAllProperties("rdate").forEach((property) => {
    property.getValues().forEach((value) => {
      if (isIcalTime(value)) {
        lines.push(`RDATE:${timeToRRuleDate(value)}`);
      }
    });
  });

  event.component.getAllProperties("exdate").forEach((property) => {
    property.getValues().forEach((value) => {
      if (isIcalTime(value)) {
        lines.push(`EXDATE:${timeToRRuleDate(value)}`);
      }
    });
  });

  return lines.join("\n");
}

function normalizeRecurringEvent(
  event: IcalEvent,
  occurrenceStart: Date,
  durationMs: number,
  calendar: CalendarSource
): CalendarEvent {
  const occurrenceEnd = new Date(occurrenceStart.getTime() + durationMs);
  const allDay = event.startDate.isDate;
  const uid = event.uid || `${calendar.id}-${dateToRRuleDate(occurrenceStart, allDay)}`;
  const title = event.summary || "Untitled event";

  return {
    id: `${calendar.id}:${uid}:${dateToRRuleDate(occurrenceStart, allDay)}`,
    calendarId: calendar.id,
    calendarName: calendar.name,
    title,
    start: allDay ? toUtcIsoDate(occurrenceStart) : occurrenceStart.toISOString(),
    end: allDay ? toUtcIsoDate(occurrenceEnd) : occurrenceEnd.toISOString(),
    allDay,
    location: event.location || undefined,
    description: event.description || undefined,
    color: event.color || undefined
  };
}

function dateStringsOverlapRange(start: string, end: string, rangeStart: IcalTime, rangeEnd: IcalTime) {
  const startDate = ICAL.Time.fromJSDate(new Date(start.includes("T") ? start : `${start}T00:00:00`), !start.includes("T"));
  const endDate = ICAL.Time.fromJSDate(new Date(end.includes("T") ? end : `${end}T00:00:00`), !end.includes("T"));

  return eventOverlapsRange(startDate, endDate, rangeStart, rangeEnd);
}

function timeToRRuleDate(time: IcalTime) {
  if (time.isDate) {
    return `${String(time.year).padStart(4, "0")}${String(time.month).padStart(2, "0")}${String(time.day).padStart(2, "0")}`;
  }

  return dateToRRuleDate(time.toJSDate(), false);
}

function dateToRRuleDate(date: Date, isDate: boolean) {
  if (isDate) {
    return `${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, "0")}${String(date.getUTCDate()).padStart(2, "0")}`;
  }

  return `${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, "0")}${String(date.getUTCDate()).padStart(
    2,
    "0"
  )}T${String(date.getUTCHours()).padStart(2, "0")}${String(date.getUTCMinutes()).padStart(2, "0")}${String(
    date.getUTCSeconds()
  ).padStart(2, "0")}Z`;
}

function icalDateToIsoDate(time: IcalTime) {
  return `${String(time.year).padStart(4, "0")}-${String(time.month).padStart(2, "0")}-${String(time.day).padStart(2, "0")}`;
}

function toUtcIsoDate(date: Date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(
    2,
    "0"
  )}`;
}

function isIcalTime(value: unknown): value is IcalTime {
  return typeof value === "object" && value !== null && "icalclass" in value && value.icalclass === "icaltime";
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
