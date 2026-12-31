import { gameStats, recordGamePlay } from "@/lib/kalesh";
import { isGameId } from "@/lib/games";
import { assertSameOriginWrite, errorResponse, json, requireDeviceId } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const gameId = new URL(request.url).searchParams.get("game") ?? "";
    if (!isGameId(gameId)) return json({ error: "Unknown case file" }, 400);
    return json(await gameStats(gameId));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOriginWrite(request);
    const deviceId = requireDeviceId(request);
    const body = (await request.json()) as {
      gameId?: string;
      seconds?: number;
      mistakes?: number;
      hints?: number;
      grid?: string;
    };
    return json(
      await recordGamePlay({
        deviceId,
        gameId: body.gameId ?? "",
        seconds: Number(body.seconds ?? 0),
        mistakes: Number(body.mistakes ?? 0),
        hints: Number(body.hints ?? 0),
        grid: body.grid ?? "",
      }),
    );
  } catch (error) {
    return errorResponse(error);
  }
}
