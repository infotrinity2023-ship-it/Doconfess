export type CloudflareAi = {
  run: (model: string, input: unknown) => Promise<unknown>;
};

export type CloudflareBindings = {
  DB?: D1Database;
  AI?: CloudflareAi;
  ADMIN_PASSWORD?: string;
  OPENAI_API_KEY?: string;
  GEMINI_API_KEY?: string;
};

const globalBindings = globalThis as unknown as { __doconfessBindings?: CloudflareBindings };

export function bindCloudflareEnv(env: CloudflareBindings): void {
  globalBindings.__doconfessBindings = env;
}

export function cloudflareBindings(): CloudflareBindings | null {
  if (globalBindings.__doconfessBindings) return globalBindings.__doconfessBindings;
  return null;
}

export function readSecret(name: "ADMIN_PASSWORD" | "OPENAI_API_KEY" | "GEMINI_API_KEY"): string {
  const fromProcess = process.env[name]?.trim() ?? "";
  if (fromProcess) return fromProcess;
  const fromBinding = cloudflareBindings()?.[name];
  return typeof fromBinding === "string" ? fromBinding.trim() : "";
}

export function onCloudflareWorkers(): boolean {
  return typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
}
