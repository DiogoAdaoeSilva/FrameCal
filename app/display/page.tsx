import { DisplayController } from "@/components/DisplayController";
import { mockEvents } from "@/lib/events";
import { getEventsCache } from "@/lib/events-cache";
import { getSettings } from "@/lib/settings-store";

export const dynamic = "force-dynamic";

export default async function DisplayPage() {
  const settings = await getSettings();
  const eventsCache = await getEventsCache();
  const hasConfiguredCalendar = settings.calendars.some((calendar) => calendar.url.trim());
  const events = eventsCache.events.length > 0 || hasConfiguredCalendar ? eventsCache.events : mockEvents;

  return <DisplayController initialEvents={events} initialSettings={settings} />;
}
