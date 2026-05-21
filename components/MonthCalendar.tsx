import {
  buildMonthDays,
  getDisplayDateLabel,
  getDisplayTimeLabel,
  getMonthLabel,
  getWeekdayLabels
} from "@/lib/calendar";
import type { CalendarEvent } from "@/lib/events";
import type { DisplaySettings } from "@/lib/settings";
import { DayCell } from "./DayCell";

type MonthCalendarProps = {
  events: CalendarEvent[];
  monthDate: Date;
  now: Date;
  settings: DisplaySettings;
};

export function MonthCalendar({ events, monthDate, now, settings }: MonthCalendarProps) {
  const days = buildMonthDays(monthDate, events, settings);
  const weekdays = getWeekdayLabels(settings.locale, settings.weekStartsOn);

  return (
    <main className="eink-surface min-h-screen overflow-hidden bg-paper text-ink" data-theme={settings.theme}>
      <div className="mx-auto flex h-screen max-h-[1080px] w-screen max-w-[1920px] flex-col px-[5vw] py-[5vh]">
        <header className="flex shrink-0 items-start justify-between border-b border-rule pb-7">
          <div>
            <p className="mb-3 text-[15px] font-medium uppercase leading-none text-ink-muted">Family calendar</p>
            <h1 className="text-[76px] font-medium leading-none tracking-normal 2xl:text-[92px]">
              {getMonthLabel(monthDate, settings.locale)}
            </h1>
          </div>

          <div className="pt-3 text-right">
            <div className="text-[38px] font-medium leading-none tabular-nums 2xl:text-[46px]">
              {getDisplayTimeLabel(now, settings.locale)}
            </div>
            <div className="mt-3 text-[20px] leading-none text-ink-muted 2xl:text-[24px]">
              {getDisplayDateLabel(now, settings.locale)}
            </div>
          </div>
        </header>

        <div className="calendar-grid min-h-0 flex-1 pt-5">
          {weekdays.map((weekday) => (
            <div
              key={weekday}
              className="flex items-center border-b border-rule px-4 text-[15px] font-semibold leading-none text-ink-muted 2xl:px-5 2xl:text-[17px]"
            >
              {weekday}
            </div>
          ))}

          {days.map((day) => (
            <DayCell key={day.isoDate} day={day} settings={settings} />
          ))}
        </div>
      </div>
    </main>
  );
}
