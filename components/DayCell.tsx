import type { CalendarDay } from "@/lib/calendar";
import type { DisplaySettings } from "@/lib/settings";
import { EventList } from "./EventList";

type DayCellProps = {
  day: CalendarDay;
  settings: DisplaySettings;
};

export function DayCell({ day, settings }: DayCellProps) {
  return (
    <section
      className={[
        "day-cell flex flex-col border-t border-rule px-4 py-3 2xl:px-5 2xl:py-4",
        day.isCurrentMonth ? "text-ink" : "text-ink-faint",
        day.isToday ? "bg-ink/[0.035]" : ""
      ].join(" ")}
      aria-label={day.isoDate}
    >
      <div className="flex items-center justify-between">
        <div
          className={[
            "grid h-9 w-9 place-items-center rounded-full text-[27px] font-medium leading-none tabular-nums 2xl:h-10 2xl:w-10 2xl:text-[30px]",
            day.isToday ? "border border-ink text-ink" : ""
          ].join(" ")}
        >
          {day.dayNumber}
        </div>
      </div>

      {day.events.length > 0 ? (
        <EventList events={day.events} maxEvents={settings.maxEventsPerDay} locale={settings.locale} />
      ) : (
        <div className="mt-3 min-h-0 flex-1" />
      )}
    </section>
  );
}
