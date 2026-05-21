import { AdminSettingsForm } from "@/components/AdminSettingsForm";
import { getSettings } from "@/lib/settings-store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const settings = await getSettings();

  return <AdminSettingsForm initialSettings={settings} />;
}
