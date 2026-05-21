"use client";

import { useMemo, useState, type FormEvent } from "react";
import { getCopy } from "@/lib/i18n";
import type { CalendarSource, DisplaySettings } from "@/lib/settings";

type SaveState = "idle" | "saving" | "saved" | "error";

type AdminSettingsFormProps = {
  initialSettings: DisplaySettings;
};

export function AdminSettingsForm({ initialSettings }: AdminSettingsFormProps) {
  const [settings, setSettings] = useState(initialSettings);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const text = getCopy(settings.locale);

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
          <h1>{text.settings}</h1>
        </div>
        <a href="/display" className="admin-secondary-action">
          {text.display}
        </a>
      </header>

      <main className="admin-main">
        <section className="admin-section">
          <div>
            <h2>Display</h2>
            <p>{text.displayDescription}</p>
          </div>

          <div className="admin-field-grid">
            <label className="admin-field">
              <span>{text.theme}</span>
              <select
                value={settings.theme}
                onChange={(event) => {
                  setSettings({ ...settings, theme: event.target.value as DisplaySettings["theme"] });
                  setSaveState("idle");
                }}
              >
                <option value="light">{text.light}</option>
                <option value="dark">{text.dark}</option>
              </select>
            </label>

            <label className="admin-field">
              <span>{text.language}</span>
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
              <span>{text.calendarView}</span>
              <select value={settings.calendarView} disabled>
                <option value="month">{text.month}</option>
              </select>
            </label>
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>{text.calendars}</h2>
              <p>{text.calendarSummary(visibleCalendarCount)}</p>
            </div>
            <button type="button" className="admin-secondary-action" onClick={addCalendar}>
              {text.addCalendar}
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
                  <span>{text.visible}</span>
                </label>

                <label className="admin-field">
                  <span>{text.name}</span>
                  <input
                    value={calendar.name}
                    onChange={(event) => updateCalendar(calendar.id, { name: event.target.value })}
                  />
                </label>

                <label className="admin-field admin-url-field">
                  <span>{text.icalUrl}</span>
                  <input
                    type="url"
                    value={calendar.url}
                    placeholder="https://..."
                    onChange={(event) => updateCalendar(calendar.id, { url: event.target.value })}
                  />
                </label>

                <button type="button" className="admin-remove-action" onClick={() => removeCalendar(calendar.id)}>
                  {text.remove}
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="admin-footer">
        <span aria-live="polite">
          {saveState === "saved" ? text.saved : null}
          {saveState === "error" ? text.saveError : null}
        </span>
        <button type="submit" className="admin-primary-action" disabled={saveState === "saving"}>
          {saveState === "saving" ? text.saving : text.saveSettings}
        </button>
      </footer>
    </form>
  );
}
