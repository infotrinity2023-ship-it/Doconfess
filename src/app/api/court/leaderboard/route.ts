import { jurorProfile, leaderboard } from "@/lib/kalesh";
import { errorResponse, json, readDeviceId } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    return json({ items: await leaderboard(), me: await jurorProfile(readDeviceId(request)) });
  } catch (error) {
    return errorResponse(error);
  }
}
