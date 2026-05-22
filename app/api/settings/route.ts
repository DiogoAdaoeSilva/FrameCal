import { getSettings, saveSettings } from "@/lib/settings-store";
import type { DisplaySettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getSettings();

  return Response.json(settings);
}

export async function POST(request: Request) {
  if (isFormPost(request)) {
    const currentSettings = await getSettings();
    const payload = readSettingsFromFormData(await request.formData(), currentSettings);

    await saveSettings(payload);

    return new Response(null, {
      status: 303,
      headers: {
        Location: "/admin"
      }
    });
  }

  const payload = await request.json();
  const settings = await saveSettings(payload);

  return Response.json(settings);
}

function isFormPost(request: Request) {
  return request.headers.get("content-type")?.includes("application/x-www-form-urlencoded") ?? false;
}

function readSettingsFromFormData(formData: FormData, currentSettings: DisplaySettings): DisplaySettings {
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
