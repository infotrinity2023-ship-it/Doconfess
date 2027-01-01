// @ts-ignore `.open-next/worker.js` is generated at build time
import { default as handler } from "./.open-next/worker.js";
import { bindCloudflareEnv, type CloudflareBindings } from "./src/lib/cloudflare-env";
import { applyHostHeaders, canonicalRedirect } from "./src/lib/edge-host";
import { releaseHeldModerationErrors, sweepExistingContent } from "./src/lib/moderation-sweep";
import { recordDailyVerdict } from "./src/lib/verdict-cron";
import { sql } from "./src/lib/db";

let releaseStarted = false;

export default {
  async fetch(request: Request, env: CloudflareBindings, ctx: ExecutionContext) {
    const redirect = canonicalRedirect(request);
    if (redirect) return redirect;
    bindCloudflareEnv(env);
    if (!releaseStarted) {
      releaseStarted = true;
      ctx.waitUntil(
        releaseHeldModerationErrors().catch((error) => {
          releaseStarted = false;
          console.error("moderation release failed", error);
        }),
      );
    }
    const response = await handler.fetch(request, env, ctx);
    return applyHostHeaders(request, response);
  },

  async scheduled(controller: ScheduledController, env: CloudflareBindings, ctx: ExecutionContext) {
    bindCloudflareEnv(env);
    ctx.waitUntil(
      (async () => {
        if (controller.cron === "30 15 * * *") {
          await recordDailyVerdict();
          return;
        }
        await sweepExistingContent();
        await sql(
          `insert into moderation_log (id, target_type, target_id, action, reason, detail)
           values ($1, $2, $3, $4, $5, $6)`,
          [crypto.randomUUID(), "board", "sweep", "sweep_done", "sweep", "Scheduled re-check finished"],
        );
      })(),
    );
  },
};
