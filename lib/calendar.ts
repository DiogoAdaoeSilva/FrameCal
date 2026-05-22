import type { CalendarEvent } from "./events";
import type { DisplaySettings } from "./settings";

export type CalendarDay = {
  date: Date;
  isoDate: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  events: CalendarEvent[];
};

const dayMs = 24 * 60 * 60 * 1000;

export function buildMonthDays(
  monthDate: Date,
  events: CalendarEvent[],
  settings: DisplaySettings,
  currentDate = new Date()
): CalendarDay[] {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const monthStart = new Date(year, month, 1);
  const monthStartDay = monthStart.getDay();
  const leadingDays = (monthStartDay - settings.weekStartsOn + 7) % 7;
  const gridStart = addDays(monthStart, -leadingDays);
  const todayIso = toIsoDate(currentDate);

  return Array.from({ length: 42 }, (_, index) => {
    const date = addDays(gridStart, index);
    const isoDate = toIsoDate(date);

    return {
      date,
      isoDate,
      dayNumber: date.getDate(),
      isCurrentMonth: date.getMonth() === month,
      isToday: isoDate === todayIso,
      events: eventsForDay(isoDate, events)
    };
  });
}

export function getWeekdayLabels(locale: DisplaySettings["locale"], weekStartsOn: DisplaySettings["weekStartsOn"]) {
  const base = new Date(2026, 4, 17);
  const labels = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(base, index + weekStartsOn);
    return new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date).toUpperCase();
  });

  return labels;
}

export function getMonthLabel(date: Date, locale: DisplaySettings["locale"]) {
  return new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric"
  }).format(date);
}

export function getDisplayDateLabel(date: Date, locale: DisplaySettings["locale"]) {
  return new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short"
  }).format(date);
}

export function getDisplayTimeLabel(date: Date, locale: DisplaySettings["locale"]) {
  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(date);
}

export function getEventTimeLabel(event: CalendarEvent, locale: DisplaySettings["locale"]) {
  if (event.allDay) {
    return null;
  }

  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(new Date(event.start));
}

export function isMultiDayEvent(event: CalendarEvent) {
  if (event.allDay) {
    return getEventStartIso(event) < getEventEndExclusiveIso(event);
  }

  return toIsoDate(new Date(event.start)) !== toIsoDate(new Date(event.end));
}

export function getEventStartIso(event: CalendarEvent) {
  return event.start.slice(0, 10);
}

export function getEventEndExclusiveIso(event: CalendarEvent) {
  return eventEndDate(event);
}

function eventsForDay(isoDate: string, events: CalendarEvent[]) {
  return events
    .filter((event) => isoDate >= getEventStartIso(event) && isoDate < eventEndDate(event))
    .sort((a, b) => {
      if (a.allDay !== b.allDay) {
        return a.allDay ? -1 : 1;
      }

      return new Date(a.start).getTime() - new Date(b.start).getTime();
    });
}

function eventEndDate(event: CalendarEvent) {
  if (event.allDay) {
    return event.end.slice(0, 10);
  }

  const end = new Date(event.end);
  const start = new Date(event.start);

  if (toIsoDate(end) === toIsoDate(start)) {
    return toIsoDate(addDays(start, 1));
  }

  return toIsoDate(addDays(end, 1));
}

function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * dayMs);
}

function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
