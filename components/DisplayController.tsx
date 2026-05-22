"use client";

import { useEffect, useMemo, useState } from "react";
import { MonthCalendar } from "@/components/MonthCalendar";
import type { CalendarEvent } from "@/lib/events";
import type { DisplaySettings } from "@/lib/settings";

type DisplayControllerProps = {
  initialEvents: CalendarEvent[];
  initialSettings: DisplaySettings;
};

const settingsRefreshMs = 7000;
const eventsRefreshMs = 10000;
const msPerMinute = 60000;

export function DisplayController({ initialEvents, initialSettings }: DisplayControllerProps) {
  const [events, setEvents] = useState(initialEvents);
  const [settings, setSettings] = useState(initialSettings);
  const [now, setNow] = useState(() => new Date());
  const monthDate = useMemo(() => new Date(now.getFullYear(), now.getMonth(), 1), [now]);
  const visibleCalendarIds = useMemo(
    () => new Set(settings.calendars.filter((calendar) => calendar.visible).map((calendar) => calendar.id)),
    [settings.calendars]
  );
  const visibleEvents = useMemo(
    () => events.filter((event) => visibleCalendarIds.has(event.calendarId)),
    [events, visibleCalendarIds]
  );

  useEffect(() => {
    let timeout: number | undefined;

    function scheduleNextClockRefresh() {
      const msUntilNextMinute = msPerMinute - (Date.now() % msPerMinute);

      timeout = window.setTimeout(() => {
        setNow(new Date());
        scheduleNextClockRefresh();
      }, msUntilNextMinute + 50);
    }

    function refreshClock() {
      setNow(new Date());
    }

    refreshClock();
    scheduleNextClockRefresh();
    window.addEventListener("focus", refreshClock);
    window.addEventListener("pageshow", refreshClock);
    document.addEventListener("visibilitychange", refreshClock);

    return () => {
      if (timeout !== undefined) {
        window.clearTimeout(timeout);
      }

      window.removeEventListener("focus", refreshClock);
      window.removeEventListener("pageshow", refreshClock);
      document.removeEventListener("visibilitychange", refreshClock);
    };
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

  useEffect(() => {
    let isMounted = true;

    async function refreshEvents() {
      try {
        const response = await fetch("/api/events", { cache: "no-store" });

        if (!response.ok) {
          return;
        }

        const cache = (await response.json()) as { events?: CalendarEvent[] };

        if (isMounted) {
          setEvents(cache.events ?? []);
        }
      } catch {
        // Keep the last successful event cache on screen if the local API is temporarily unavailable.
      }
    }

    const interval = window.setInterval(refreshEvents, eventsRefreshMs);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, []);

  return <MonthCalendar events={visibleEvents} monthDate={monthDate} now={now} settings={settings} />;
}
