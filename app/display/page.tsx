import { MonthCalendar } from "@/components/MonthCalendar";
import { mockEvents } from "@/lib/events";
import { displaySettings } from "@/lib/settings";

export default function DisplayPage() {
  const now = new Date();
  const monthDate = new Date(2026, 4, 1);

  return <MonthCalendar events={mockEvents} monthDate={monthDate} now={now} settings={displaySettings} />;
}
