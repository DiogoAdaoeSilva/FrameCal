import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { CalendarEvent } from "./events";

export type CalendarSyncStatus = {
  calendarId: string;
  calendarName: string;
  syncedAt?: string;
  eventCount: number;
  error?: string;
};

export type EventsCache = {
  syncedAt?: string;
  rangeStart?: string;
  rangeEnd?: string;
  calendars: CalendarSyncStatus[];
  events: CalendarEvent[];
};

const emptyCache: EventsCache = {
  calendars: [],
  events: []
};

const eventsPath = join(process.cwd(), "data", "events.json");

export async function getEventsCache(): Promise<EventsCache> {
  try {
    const rawCache = await readFile(eventsPath, "utf8");
    return normalizeEventsCache(JSON.parse(rawCache));
  } catch (error) {
    if (isMissingFileError(error)) {
      return emptyCache;
    }

    throw error;
  }
}

export async function saveEventsCache(cache: EventsCache): Promise<EventsCache> {
  const normalizedCache = normalizeEventsCache(cache);

  await mkdir(dirname(eventsPath), { recursive: true });
  await writeFile(eventsPath, `${JSON.stringify(normalizedCache, null, 2)}\n`, "utf8");

  return normalizedCache;
}

function normalizeEventsCache(input: unknown): EventsCache {
  if (!isRecord(input)) {
    return emptyCache;
  }

  return {
    syncedAt: typeof input.syncedAt === "string" ? input.syncedAt : undefined,
    rangeStart: typeof input.rangeStart === "string" ? input.rangeStart : undefined,
    rangeEnd: typeof input.rangeEnd === "string" ? input.rangeEnd : undefined,
    calendars: Array.isArray(input.calendars) ? input.calendars.map(normalizeCalendarStatus) : [],
    events: Array.isArray(input.events) ? input.events.map(normalizeEvent).filter((event) => event !== null) : []
  };
}

function normalizeCalendarStatus(input: unknown): CalendarSyncStatus {
  const value = isRecord(input) ? input : {};

  return {
    calendarId: typeof value.calendarId === "string" ? value.calendarId : "unknown",
    calendarName: typeof value.calendarName === "string" ? value.calendarName : "Unknown calendar",
    syncedAt: typeof value.syncedAt === "string" ? value.syncedAt : undefined,
    eventCount: typeof value.eventCount === "number" ? value.eventCount : 0,
    error: typeof value.error === "string" ? value.error : undefined
  };
}

function normalizeEvent(input: unknown): CalendarEvent | null {
  if (!isRecord(input)) {
    return null;
  }

  if (
    typeof input.id !== "string" ||
    typeof input.calendarId !== "string" ||
    typeof input.calendarName !== "string" ||
    typeof input.title !== "string" ||
    typeof input.start !== "string" ||
    typeof input.end !== "string" ||
    typeof input.allDay !== "boolean"
  ) {
    return null;
  }

  return {
    id: input.id,
    calendarId: input.calendarId,
    calendarName: input.calendarName,
    title: input.title,
    start: input.start,
    end: input.end,
    allDay: input.allDay,
    location: typeof input.location === "string" ? input.location : undefined,
    description: typeof input.description === "string" ? input.description : undefined,
    color: typeof input.color === "string" ? input.color : undefined
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isMissingFileError(error: unknown) {
  return isRecord(error) && error.code === "ENOENT";
}
