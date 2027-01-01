interface D1Database {
  prepare(query: string): {
    bind(...values: unknown[]): {
      all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
      run(): Promise<unknown>;
    };
    all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
    run(): Promise<unknown>;
  };
}

interface CloudflareEnv {
  DB: D1Database;
  AI?: {
    run(model: string, input: unknown): Promise<unknown>;
  };
  ASSETS: { fetch: typeof fetch };
  ADMIN_PASSWORD?: string;
  OPENAI_API_KEY?: string;
  GEMINI_API_KEY?: string;
}

interface ScheduledController {
  cron: string;
  scheduledTime: number;
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}
