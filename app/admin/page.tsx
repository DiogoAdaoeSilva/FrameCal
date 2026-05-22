import { AdminSettingsForm } from "@/components/AdminSettingsForm";
import { PwaInstaller } from "@/components/PwaInstaller";
import { getSettings } from "@/lib/settings-store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const settings = await getSettings();

  return (
    <>
      <PwaInstaller />
      <AdminSettingsForm initialSettings={settings} />
    </>
  );
}
