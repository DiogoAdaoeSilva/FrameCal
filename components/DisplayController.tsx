"use client";

import { useEffect, useMemo, useState } from "react";
import { MonthCalendar } from "@/components/MonthCalendar";
import type { CalendarEvent } from "@/lib/events";
import type { DisplaySettings } from "@/lib/settings";

type DisplayControllerProps = {
  events: CalendarEvent[];
  initialSettings: DisplaySettings;
};

const settingsRefreshMs = 7000;
const clockRefreshMs = 60000;

export function DisplayController({ events, initialSettings }: DisplayControllerProps) {
  const [settings, setSettings] = useState(initialSettings);
  const [now, setNow] = useState(() => new Date());
  const monthDate = useMemo(() => new Date(2026, 4, 1), []);
  const visibleCalendarIds = useMemo(
    () => new Set(settings.calendars.filter((calendar) => calendar.visible).map((calendar) => calendar.id)),
    [settings.calendars]
  );
  const visibleEvents = useMemo(
    () => events.filter((event) => visibleCalendarIds.has(event.calendarId)),
    [events, visibleCalendarIds]
  );

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), clockRefreshMs);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function refreshSettings() {
      try {
        const response = await fetch("/api/settings", { cache: "no-store" });

        if (!response.ok) {
          return;
        }

        const nextSettings = (await response.json()) as DisplaySettings;

        if (isMounted) {
          setSettings(nextSettings);
        }
      } catch {
        // Keep the last successful settings on screen if the local API is temporarily unavailable.
      }
    }

    const interval = window.setInterval(refreshSettings, settingsRefreshMs);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, []);

  return <MonthCalendar events={visibleEvents} monthDate={monthDate} now={now} settings={settings} />;
}
