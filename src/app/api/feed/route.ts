import { startModerationSweep } from "@/lib/moderation-sweep";
import { listFeed } from "@/lib/queries";
import { errorResponse, json, readDeviceId } from "@/lib/http";
import type { FeedTab, TopRange } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    startModerationSweep();
    const url = new URL(request.url);
    const tab = (url.searchParams.get("tab") ?? "trending") as FeedTab;
    const range = (url.searchParams.get("range") ?? "all") as TopRange;
    const items = await listFeed({
      tab: tab === "latest" || tab === "top" ? tab : "trending",
      range: range === "today" || range === "week" ? range : "all",
      category: url.searchParams.get("category"),
      country: url.searchParams.get("country"),
      intent: url.searchParams.get("intent"),
      type: url.searchParams.get("type"),
      topic: url.searchParams.get("topic"),
      cursor: url.searchParams.get("cursor"),
      deviceId: readDeviceId(request),
    });
    return json(items);
  } catch (error) {
    return errorResponse(error);
  }
}
