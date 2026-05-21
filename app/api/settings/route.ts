import { getSettings, saveSettings } from "@/lib/settings-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getSettings();

  return Response.json(settings);
}

export async function POST(request: Request) {
  const payload = await request.json();
  const settings = await saveSettings(payload);

  return Response.json(settings);
}
