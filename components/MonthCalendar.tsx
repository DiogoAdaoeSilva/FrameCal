import {
  buildMonthDays,
  getEventEndExclusiveIso,
  getEventStartIso,
  getDisplayDateLabel,
  getDisplayTimeLabel,
  getMonthLabel,
  getWeekdayLabels,
  isMultiDayEvent
} from "@/lib/calendar";
import type { CalendarEvent } from "@/lib/events";
import { getCopy } from "@/lib/i18n";
import type { DisplaySettings } from "@/lib/settings";
import { DayCell } from "./DayCell";

type MonthCalendarProps = {
  events: CalendarEvent[];
  monthDate: Date;
  now: Date;
  settings: DisplaySettings;
};

export function MonthCalendar({ events, monthDate, now, settings }: MonthCalendarProps) {
  const days = buildMonthDays(monthDate, events, settings, now);
  const weeks = Array.from({ length: 6 }, (_, index) => days.slice(index * 7, index * 7 + 7));
  const weekdays = getWeekdayLabels(settings.locale, settings.weekStartsOn);
  const showSpanningMultiDayEvents = settings.multiDayEventStyle === "spanning";
  const text = getCopy(settings.locale);

  return (
    <main className="eink-surface min-h-screen overflow-hidden bg-paper text-ink" data-theme={settings.theme}>
      <div className="mx-auto flex h-screen max-h-[1080px] w-screen max-w-[1920px] flex-col px-[5vw] py-[4vh]">
        <header className="flex shrink-0 items-start justify-between border-b border-rule pb-5 2xl:pb-7">
          <div>
            <p className="mb-2 text-[14px] font-medium uppercase leading-none text-ink-muted 2xl:mb-3 2xl:text-[15px]">
              {text.displayTitle}
            </p>
            <h1 className="text-[68px] font-medium leading-none tracking-normal 2xl:text-[92px]">
              {getMonthLabel(monthDate, settings.locale)}
            </h1>
          </div>

          <div className="pt-3 text-right">
            <div className="text-[34px] font-medium leading-none tabular-nums 2xl:text-[46px]">
              {getDisplayTimeLabel(now, settings.locale)}
            </div>
            <div className="mt-2 text-[18px] leading-none text-ink-muted 2xl:mt-3 2xl:text-[24px]">
              {getDisplayDateLabel(now, settings.locale)}
            </div>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col pt-4 2xl:pt-5">
          <div className="grid h-[38px] shrink-0 grid-cols-7">
          {weekdays.map((weekday) => (
            <div
              key={weekday}
              className="flex items-center border-b border-rule px-4 text-[15px] font-semibold leading-none text-ink-muted 2xl:px-5 2xl:text-[17px]"
            >
              {weekday}
            </div>
          ))}
          </div>

          <div className="grid min-h-0 flex-1 grid-rows-6">
            {weeks.map((week) => {
              const spans = showSpanningMultiDayEvents ? getWeekMultiDaySpans(week, events) : [];
              const reserveSpanningLanes = spans.length > 0 ? Math.max(...spans.map((span) => span.lane + 1)) : 0;

              return (
                <div key={week[0].isoDate} className="relative grid min-h-0 grid-cols-7">
                  {week.map((day) => {
                    const dayEvents = showSpanningMultiDayEvents
                      ? day.events.filter((event) => !isMultiDayEvent(event))
                      : day.events;

                    return (
                      <DayCell
                        key={day.isoDate}
                        day={day}
                        events={dayEvents}
                        reserveSpanningLanes={reserveSpanningLanes}
                        settings={settings}
                      />
                    );
                  })}

                  {spans.map((span) => (
                    <div
                      key={`${span.event.id}-${span.weekStart}`}
                      className={[
                        "multi-day-band",
                        span.continuesBefore ? "multi-day-band-before" : "",
                        span.continuesAfter ? "multi-day-band-after" : ""
                      ].join(" ")}
                      style={{
                        left: `${(span.startColumn / 7) * 100}%`,
                        top: `${38 + span.lane * 20}px`,
                        width: `calc(${(span.columnSpan / 7) * 100}% - 8px)`
                      }}
                    >
                      <span className="truncate">{span.event.title}</span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}

type WeekMultiDaySpan = {
  event: CalendarEvent;
  weekStart: string;
  startColumn: number;
  columnSpan: number;
  lane: number;
  continuesBefore: boolean;
  continuesAfter: boolean;
};

function getWeekMultiDaySpans(week: ReturnType<typeof buildMonthDays>, events: CalendarEvent[]): WeekMultiDaySpan[] {
  const weekStart = week[0].isoDate;
  const weekEndExclusive = addDaysIso(week[6].isoDate, 1);
  const occupiedUntilByLane: string[] = [];

  return events
    .filter(isMultiDayEvent)
    .map((event) => {
      const eventStart = getEventStartIso(event);
      const eventEndExclusive = getEventEndExclusiveIso(event);

      if (eventStart >= weekEndExclusive || eventEndExclusive <= weekStart) {
        return null;
      }

      const segmentStart = eventStart > weekStart ? eventStart : weekStart;
      const segmentEnd = eventEndExclusive < weekEndExclusive ? eventEndExclusive : weekEndExclusive;
      const startColumn = daysBetweenIso(weekStart, segmentStart);
      const columnSpan = daysBetweenIso(segmentStart, segmentEnd);
      const lane = findOpenLane(occupiedUntilByLane, segmentStart);

      occupiedUntilByLane[lane] = segmentEnd;

      return {
        event,
        weekStart,
        startColumn,
        columnSpan,
        lane,
        continuesBefore: eventStart < weekStart,
        continuesAfter: eventEndExclusive > weekEndExclusive
      };
    })
    .filter((span): span is WeekMultiDaySpan => span !== null)
    .sort((a, b) => a.startColumn - b.startColumn || b.columnSpan - a.columnSpan);
}

function findOpenLane(occupiedUntilByLane: string[], segmentStart: string) {
  const openLane = occupiedUntilByLane.findIndex((occupiedUntil) => occupiedUntil <= segmentStart);
  return openLane === -1 ? occupiedUntilByLane.length : openLane;
}

function addDaysIso(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T00:00:00`);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

function daysBetweenIso(startIso: string, endIso: string) {
  const start = new Date(`${startIso}T00:00:00`).getTime();
  const end = new Date(`${endIso}T00:00:00`).getTime();
  return Math.round((end - start) / (24 * 60 * 60 * 1000));
}

function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
