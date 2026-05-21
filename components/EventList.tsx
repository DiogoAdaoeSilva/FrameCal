import { getEventTimeLabel } from "@/lib/calendar";
import type { CalendarEvent } from "@/lib/events";
import type { DisplaySettings } from "@/lib/settings";

type EventListProps = {
  events: CalendarEvent[];
  maxEvents: number;
  locale: DisplaySettings["locale"];
};

export function EventList({ events, maxEvents, locale }: EventListProps) {
  const visibleEvents = events.slice(0, maxEvents);
  const hiddenCount = Math.max(events.length - visibleEvents.length, 0);

  return (
    <div className="mt-3 flex min-h-0 flex-1 flex-col gap-1 overflow-hidden 2xl:gap-1.5">
      {visibleEvents.map((event) => {
        const time = getEventTimeLabel(event, locale);

        return (
          <div key={event.id} className="flex min-w-0 items-baseline gap-2 text-[15px] leading-[1.18] text-ink 2xl:text-[17px]">
            {time ? <span className="shrink-0 font-medium tabular-nums text-ink-muted">{time}</span> : null}
            <span className="truncate">{event.title}</span>
          </div>
        );
      })}

      {hiddenCount > 0 ? (
        <div className="text-[14px] leading-none text-ink-faint 2xl:text-[15px]">+{hiddenCount} more</div>
      ) : null}
    </div>
  );
}
