import type { CalendarDay } from "@/lib/calendar";
import type { CalendarEvent } from "@/lib/events";
import type { DisplaySettings } from "@/lib/settings";
import { EventList } from "./EventList";

type DayCellProps = {
  day: CalendarDay;
  events?: CalendarEvent[];
  reserveSpanningLanes?: number;
  settings: DisplaySettings;
};

export function DayCell({ day, events = day.events, reserveSpanningLanes = 0, settings }: DayCellProps) {
  const spanningSpacerHeight = reserveSpanningLanes > 0 ? `${reserveSpanningLanes * 20}px` : undefined;

  return (
    <section
      className={[
        "day-cell flex flex-col border-t border-rule px-4 py-2 2xl:px-5 2xl:py-4",
        day.isCurrentMonth ? "text-ink" : "text-ink-faint",
        day.isToday ? "bg-ink/[0.035]" : ""
      ].join(" ")}
      aria-label={day.isoDate}
    >
      <div className="flex items-center justify-between">
        <div
          className={[
            "grid h-8 w-8 place-items-center rounded-full text-[24px] font-medium leading-none tabular-nums 2xl:h-10 2xl:w-10 2xl:text-[30px]",
            day.isToday ? "border border-ink text-ink" : ""
          ].join(" ")}
        >
          {day.dayNumber}
        </div>
      </div>

      {reserveSpanningLanes > 0 ? <div style={{ height: spanningSpacerHeight }} /> : null}

      {events.length > 0 ? (
        <EventList events={events} maxEvents={settings.maxEventsPerDay} locale={settings.locale} />
      ) : (
        <div className="mt-1.5 min-h-0 flex-1 2xl:mt-3" />
      )}
    </section>
  );
}
