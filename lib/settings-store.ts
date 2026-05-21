import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { defaultSettings, type CalendarSource, type DisplaySettings } from "./settings";

const settingsPath = join(process.cwd(), "data", "settings.json");

export async function getSettings(): Promise<DisplaySettings> {
  try {
    const rawSettings = await readFile(settingsPath, "utf8");
    return normalizeSettings(JSON.parse(rawSettings));
  } catch (error) {
    if (isMissingFileError(error)) {
      return defaultSettings;
    }

    throw error;
  }
}

export async function saveSettings(settings: DisplaySettings): Promise<DisplaySettings> {
  const normalizedSettings = normalizeSettings(settings);

  await mkdir(dirname(settingsPath), { recursive: true });
  await writeFile(settingsPath, `${JSON.stringify(normalizedSettings, null, 2)}\n`, "utf8");

  return normalizedSettings;
}

export function normalizeSettings(input: unknown): DisplaySettings {
  const value = isRecord(input) ? input : {};
  const defaultCalendarMap = new Map(defaultSettings.calendars.map((calendar) => [calendar.id, calendar]));
  const inputCalendars = Array.isArray(value.calendars) ? value.calendars : defaultSettings.calendars;
  const calendars = inputCalendars.map((calendar, index) => normalizeCalendar(calendar, index, defaultCalendarMap));

  return {
    theme: value.theme === "light" || value.theme === "dark" ? value.theme : defaultSettings.theme,
    calendarView: "month",
    locale: value.locale === "en" || value.locale === "it" || value.locale === "pt" ? value.locale : defaultSettings.locale,
    weekStartsOn: value.weekStartsOn === 0 || value.weekStartsOn === 1 ? value.weekStartsOn : defaultSettings.weekStartsOn,
    maxEventsPerDay:
      typeof value.maxEventsPerDay === "number" && Number.isInteger(value.maxEventsPerDay)
        ? clamp(value.maxEventsPerDay, 1, 4)
        : defaultSettings.maxEventsPerDay,
    multiDayEventStyle:
      value.multiDayEventStyle === "inline" || value.multiDayEventStyle === "spanning"
        ? value.multiDayEventStyle
        : defaultSettings.multiDayEventStyle,
    calendars: calendars.length > 0 ? calendars : defaultSettings.calendars
  };
}

function normalizeCalendar(input: unknown, index: number, defaultCalendarMap: Map<string, CalendarSource>): CalendarSource {
  const value = isRecord(input) ? input : {};
  const rawId = typeof value.id === "string" ? value.id : "";
  const id = rawId.trim() || createCalendarId(typeof value.name === "string" ? value.name : "", index);
  const defaultCalendar = defaultCalendarMap.get(id);
  const fallbackName = defaultCalendar?.name ?? `Calendar ${index + 1}`;
  const name = typeof value.name === "string" && value.name.trim() ? value.name.trim() : fallbackName;
  const url = typeof value.url === "string" ? value.url.trim() : "";

  return {
    id,
    name,
    type: "ical",
    url,
    visible: typeof value.visible === "boolean" ? value.visible : (defaultCalendar?.visible ?? true)
  };
}

function createCalendarId(name: string, index: number) {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return slug || `calendar-${index + 1}`;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isMissingFileError(error: unknown) {
  return isRecord(error) && error.code === "ENOENT";
}
