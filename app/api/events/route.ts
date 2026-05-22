import { getEventsCache } from "@/lib/events-cache";
import { getAutoSyncedEventsCache } from "@/lib/ical-sync";

export const dynamic = "force-dynamic";

export async function GET() {
  const cache = await getEventsCache();

  return Response.json(await getAutoSyncedEventsCache(cache));
}
