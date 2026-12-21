import { defineConfig, devices } from "@playwright/test";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const realSupabaseE2E = process.env.NUTRITRACK_E2E_REAL === "1";
const baseURL =
  process.env.PLAYWRIGHT_BASE_URL ??
  (realSupabaseE2E ? "http://localhost:3000" : "http://localhost:3101");

if (realSupabaseE2E) {
  if (process.env.NUTRITRACK_E2E_ALLOW_PRODUCTION !== "1") {
    throw new Error(
      "E2E real bloqueado: confirmá el uso del proyecto remoto con NUTRITRACK_E2E_ALLOW_PRODUCTION=1.",
    );
  }
  if (!process.env.E2E_SUPABASE_EMAIL || !process.env.E2E_SUPABASE_PASSWORD) {
    throw new Error(
      "E2E real requiere E2E_SUPABASE_EMAIL y E2E_SUPABASE_PASSWORD en el entorno local.",
    );
  }
}

const webServerCommand = realSupabaseE2E
  ? "node_modules/next/dist/bin/next dev --hostname localhost --port 3000"
  : "node tests/e2e/mock-supabase-server.mjs";

export default defineConfig({
  testDir: "./tests/e2e",
  testIgnore: realSupabaseE2E
    ? ["tests/e2e/plan-crud.spec.ts"]
    : ["tests/e2e/plan-crud-real.spec.ts"],
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL,
    trace: realSupabaseE2E ? "off" : "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], browserName: "chromium" },
    },
  ],
  webServer: {
    command: webServerCommand,
    env: realSupabaseE2E ? { NEXT_PUBLIC_SITE_URL: baseURL } : {},
    url: baseURL,
    reuseExistingServer: realSupabaseE2E,
    timeout: 120_000,
  },
});
