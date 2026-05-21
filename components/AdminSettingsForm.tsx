"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { CalendarSource, DisplaySettings } from "@/lib/settings";

type SaveState = "idle" | "saving" | "saved" | "error";

type AdminSettingsFormProps = {
  initialSettings: DisplaySettings;
};

export function AdminSettingsForm({ initialSettings }: AdminSettingsFormProps) {
  const [settings, setSettings] = useState(initialSettings);
  const [saveState, setSaveState] = useState<SaveState>("idle");

  const visibleCalendarCount = useMemo(
    () => settings.calendars.filter((calendar) => calendar.visible).length,
    [settings.calendars]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveState("saving");

    try {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(settings)
      });

      if (!response.ok) {
        throw new Error("Settings save failed");
      }

      setSettings(await response.json());
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }

  function updateCalendar(id: string, changes: Partial<CalendarSource>) {
    setSettings((currentSettings) => ({
      ...currentSettings,
      calendars: currentSettings.calendars.map((calendar) =>
        calendar.id === id ? { ...calendar, ...changes } : calendar
      )
    }));
    setSaveState("idle");
  }

  function addCalendar() {
    const id = `calendar-${Date.now()}`;

    setSettings((currentSettings) => ({
      ...currentSettings,
      calendars: [
        ...currentSettings.calendars,
        {
          id,
          name: "New calendar",
          type: "ical",
          url: "",
          visible: true
        }
      ]
    }));
    setSaveState("idle");
  }

  function removeCalendar(id: string) {
    setSettings((currentSettings) => ({
      ...currentSettings,
      calendars: currentSettings.calendars.filter((calendar) => calendar.id !== id)
    }));
    setSaveState("idle");
  }

  return (
    <form onSubmit={handleSubmit} className="admin-shell">
      <header className="admin-header">
        <div>
          <p className="admin-kicker">Samsung Frame Calendar</p>
          <h1>Settings</h1>
        </div>
        <a href="/display" className="admin-secondary-action">
          Display
        </a>
      </header>

      <main className="admin-main">
        <section className="admin-section">
          <div>
            <h2>Display</h2>
            <p>Controls how the wall calendar renders on the TV.</p>
          </div>

          <div className="admin-field-grid">
            <label className="admin-field">
              <span>Theme</span>
              <select
                value={settings.theme}
                onChange={(event) => {
                  setSettings({ ...settings, theme: event.target.value as DisplaySettings["theme"] });
                  setSaveState("idle");
                }}
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>

            <label className="admin-field">
              <span>Language</span>
              <select
                value={settings.locale}
                onChange={(event) => {
                  setSettings({ ...settings, locale: event.target.value as DisplaySettings["locale"] });
                  setSaveState("idle");
                }}
              >
                <option value="en">English</option>
                <option value="it">Italiano</option>
                <option value="pt">Português</option>
              </select>
            </label>

            <label className="admin-field">
              <span>Calendar view</span>
              <select value={settings.calendarView} disabled>
                <option value="month">Month</option>
              </select>
            </label>
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>Calendars</h2>
              <p>{visibleCalendarCount} visible sources. iCal URLs are stored only in the local settings file.</p>
            </div>
            <button type="button" className="admin-secondary-action" onClick={addCalendar}>
              Add calendar
            </button>
          </div>

          <div className="admin-calendar-list">
            {settings.calendars.map((calendar) => (
              <div key={calendar.id} className="admin-calendar-row">
                <label className="admin-checkbox">
                  <input
                    type="checkbox"
                    checked={calendar.visible}
                    onChange={(event) => updateCalendar(calendar.id, { visible: event.target.checked })}
                  />
                  <span>Visible</span>
                </label>

                <label className="admin-field">
                  <span>Name</span>
                  <input
                    value={calendar.name}
                    onChange={(event) => updateCalendar(calendar.id, { name: event.target.value })}
                  />
                </label>

                <label className="admin-field admin-url-field">
                  <span>iCal URL</span>
                  <input
                    type="url"
                    value={calendar.url}
                    placeholder="https://..."
                    onChange={(event) => updateCalendar(calendar.id, { url: event.target.value })}
                  />
                </label>

                <button type="button" className="admin-remove-action" onClick={() => removeCalendar(calendar.id)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="admin-footer">
        <span aria-live="polite">
          {saveState === "saved" ? "Saved" : null}
          {saveState === "error" ? "Could not save settings" : null}
        </span>
        <button type="submit" className="admin-primary-action" disabled={saveState === "saving"}>
          {saveState === "saving" ? "Saving..." : "Save settings"}
        </button>
      </footer>
    </form>
  );
}
