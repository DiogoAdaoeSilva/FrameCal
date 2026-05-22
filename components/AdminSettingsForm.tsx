"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { getCopy } from "@/lib/i18n";
import type { CalendarSource, DisplaySettings } from "@/lib/settings";

type SaveState = "idle" | "saving" | "saved" | "error";
type SyncState = "idle" | "syncing" | "synced" | "error";

type AdminSettingsFormProps = {
  initialSettings: DisplaySettings;
};

export function AdminSettingsForm({ initialSettings }: AdminSettingsFormProps) {
  const [settings, setSettings] = useState(initialSettings);
  const [lastSavedSettings, setLastSavedSettings] = useState(initialSettings);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [syncState, setSyncState] = useState<SyncState>("idle");
  const [syncedEventCount, setSyncedEventCount] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const text = getCopy(settings.locale);
  const statusMessage = getStatusMessage(saveState, syncState, syncedEventCount, text);
  const hasUnsavedChanges =
    settings.theme !== lastSavedSettings.theme ||
    settings.locale !== lastSavedSettings.locale ||
    settings.calendars !== lastSavedSettings.calendars;

  const visibleCalendarCount = useMemo(
    () => settings.calendars.filter((calendar) => calendar.visible).length,
    [settings.calendars]
  );

  async function saveCurrentSettings(nextSettings: DisplaySettings) {
    setSaveState("saving");
    setSettings(nextSettings);

    const response = await fetch("/api/settings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(nextSettings)
    });

    if (!response.ok) {
      throw new Error("Settings save failed");
    }

    const serverSettings = (await response.json()) as DisplaySettings;
    const savedSettings = {
      ...serverSettings,
      theme: nextSettings.theme,
      locale: nextSettings.locale
    };

    setSettings(savedSettings);
    setLastSavedSettings(savedSettings);
    setSaveState("saved");

    return savedSettings;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await saveCurrentSettings(settings);
    } catch {
      setSaveState("error");
    }
  }

  async function handleSync() {
    if (!formRef.current) {
      return;
    }

    setSyncState("syncing");
    const nextSettings = readSettingsFromForm(formRef.current, settings);

    try {
      await saveCurrentSettings(nextSettings);

      const response = await fetch("/api/sync", {
        method: "POST"
      });

      if (!response.ok) {
        throw new Error("Calendar sync failed");
      }

      const cache = (await response.json()) as { events: unknown[] };

      setSyncedEventCount(cache.events.length);
      setSyncState("synced");
    } catch {
      setSyncState("error");
    }
  }

  function updateSettings(changes: Partial<DisplaySettings>) {
    setSettings((currentSettings) => ({
      ...currentSettings,
      ...changes
    }));
    setSaveState("idle");
    setSyncState("idle");
  }

  function updateTheme(theme: DisplaySettings["theme"]) {
    updateSettings({ theme });
  }

  function updateLocale(locale: DisplaySettings["locale"]) {
    updateSettings({ locale });
  }

  function updateCalendar(id: string, changes: Partial<CalendarSource>) {
    setSettings((currentSettings) => ({
      ...currentSettings,
      calendars: currentSettings.calendars.map((calendar) =>
        calendar.id === id ? { ...calendar, ...changes } : calendar
      )
    }));
    setSaveState("idle");
    setSyncState("idle");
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
    setSyncState("idle");
  }

  function removeCalendar(id: string) {
    setSettings((currentSettings) => ({
      ...currentSettings,
      calendars: currentSettings.calendars.filter((calendar) => calendar.id !== id)
    }));
    setSaveState("idle");
    setSyncState("idle");
  }

  return (
    <form ref={formRef} action="/api/settings" method="post" onSubmit={handleSubmit} className="admin-shell">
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
                name="theme"
                value={settings.theme}
                onChange={(event) => {
                  updateTheme(event.target.value as DisplaySettings["theme"]);
                }}
                onInput={(event) => {
                  updateTheme(event.currentTarget.value as DisplaySettings["theme"]);
                }}
              >
                <option value="light">{text.light}</option>
                <option value="dark">{text.dark}</option>
              </select>
            </label>

            <label className="admin-field">
              <span>{text.language}</span>
              <select
                name="locale"
                value={settings.locale}
                onChange={(event) => {
                  updateLocale(event.target.value as DisplaySettings["locale"]);
                }}
                onInput={(event) => {
                  updateLocale(event.currentTarget.value as DisplaySettings["locale"]);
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
                    name={`calendar-visible-${calendar.id}`}
                    checked={calendar.visible}
                    onChange={(event) => updateCalendar(calendar.id, { visible: event.target.checked })}
                  />
                  <span>{text.visible}</span>
                </label>

                <label className="admin-field">
                  <span>{text.name}</span>
                  <input
                    name={`calendar-name-${calendar.id}`}
                    value={calendar.name}
                    onChange={(event) => updateCalendar(calendar.id, { name: event.target.value })}
                  />
                </label>

                <label className="admin-field admin-url-field">
                  <span>{text.icalUrl}</span>
                  <input
                    type="url"
                    name={`calendar-url-${calendar.id}`}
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
        <span aria-live="polite">{statusMessage || (hasUnsavedChanges ? text.unsaved : "")}</span>
        {hasUnsavedChanges ? (
          <span className="admin-unsaved-pill">{text.unsaved}</span>
        ) : null}
        <button
          type="button"
          className="admin-secondary-action"
          disabled={syncState === "syncing" || saveState === "saving"}
          onClick={handleSync}
        >
          {syncState === "syncing" ? text.syncing : text.syncCalendars}
        </button>
        <button type="submit" className="admin-primary-action" disabled={saveState === "saving"}>
          {saveState === "saving" ? text.saving : hasUnsavedChanges ? text.saveChanges : text.saveSettings}
        </button>
      </footer>
    </form>
  );
}

function readSettingsFromForm(form: HTMLFormElement, currentSettings: DisplaySettings): DisplaySettings {
  const formData = new FormData(form);
  const theme = formData.get("theme");
  const locale = formData.get("locale");

  return {
    ...currentSettings,
    theme: theme === "light" || theme === "dark" ? theme : currentSettings.theme,
    locale: locale === "en" || locale === "it" || locale === "pt" ? locale : currentSettings.locale,
    calendars: currentSettings.calendars.map((calendar) => {
      const name = formData.get(`calendar-name-${calendar.id}`);
      const url = formData.get(`calendar-url-${calendar.id}`);

      return {
        ...calendar,
        name: typeof name === "string" ? name : calendar.name,
        url: typeof url === "string" ? url : calendar.url,
        visible: formData.has(`calendar-visible-${calendar.id}`)
      };
    })
  };
}

function getStatusMessage(
  saveState: SaveState,
  syncState: SyncState,
  syncedEventCount: number,
  text: ReturnType<typeof getCopy>
) {
  if (syncState === "synced") {
    return text.synced(syncedEventCount);
  }

  if (syncState === "error") {
    return text.syncError;
  }

  if (saveState === "saved") {
    return text.saved;
  }

  if (saveState === "error") {
    return text.saveError;
  }

  return "";
}
