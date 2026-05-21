import { syncIcalCalendars } from "@/lib/ical-sync";

export const dynamic = "force-dynamic";

export async function POST() {
  const cache = await syncIcalCalendars();

  return Response.json(cache);
}
