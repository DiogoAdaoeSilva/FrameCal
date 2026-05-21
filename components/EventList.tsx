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
  const shouldRoll = events.length > maxEvents;
  const rollDuration = `${Math.max(events.length * 9, 28)}s`;

  if (shouldRoll) {
    return (
      <div className="event-roll-window mt-1.5 h-[38px] min-h-0 overflow-hidden 2xl:mt-3 2xl:h-[54px]">
        <div className="event-roll-track flex flex-col gap-0.5 2xl:gap-1.5" style={{ animationDuration: rollDuration }}>
          <EventStack events={events} locale={locale} />
          <EventStack events={events} locale={locale} isDuplicate />
        </div>
      </div>
    );
  }

  return (
    <div className="mt-1.5 flex min-h-0 flex-1 flex-col gap-0.5 overflow-hidden 2xl:mt-3 2xl:gap-1.5">
      <EventStack events={visibleEvents} locale={locale} />
    </div>
  );
}

function EventStack({
  events,
  locale,
  isDuplicate = false
}: {
  events: CalendarEvent[];
  locale: DisplaySettings["locale"];
  isDuplicate?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5 2xl:gap-1.5" aria-hidden={isDuplicate || undefined}>
      {events.map((event) => {
        const time = getEventTimeLabel(event, locale);

        return (
          <div
            key={`${event.id}-${isDuplicate ? "loop" : "base"}`}
            className="flex min-w-0 items-baseline gap-2 text-[13px] leading-[1.15] text-ink 2xl:text-[17px]"
          >
            {time ? <span className="shrink-0 font-medium tabular-nums text-ink-muted">{time}</span> : null}
            <span className="truncate">{event.title}</span>
          </div>
        );
      })}
    </div>
  );
}
