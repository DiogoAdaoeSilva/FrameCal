import { getEventsCache } from "@/lib/events-cache";

export const dynamic = "force-dynamic";

export async function GET() {
  const cache = await getEventsCache();

  return Response.json(cache);
}
