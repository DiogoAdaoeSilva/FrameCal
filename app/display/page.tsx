import { DisplayController } from "@/components/DisplayController";
import { mockEvents } from "@/lib/events";
import { getSettings } from "@/lib/settings-store";

export const dynamic = "force-dynamic";

export default async function DisplayPage() {
  const settings = await getSettings();

  return <DisplayController events={mockEvents} initialSettings={settings} />;
}
