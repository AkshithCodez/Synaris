import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3240";
const command = "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p ";
const closed = {
  SUPABASE_URL: "",
  SUPABASE_PUBLISHABLE_KEY: "",
  ALLOW_SIGNUP: "false",
};
export default defineConfig({
  testDir: "tests/browser",
  workers: 1,
  use: { baseURL, channel: process.env.PLAYWRIGHT_CHANNEL || undefined },
  webServer: [
    { command: "node tests/auth-fixture.mjs", port: 3241 },
    {
      command: command + 3240,
      url: baseURL + "/login",
      env: {
        ...closed,
        SUPABASE_URL: "http://127.0.0.1:3241",
        SUPABASE_PUBLISHABLE_KEY: "sb_publishable_fixture",
      },
    },
    {
      command: command + 3242,
      url: "http://127.0.0.1:3242/login",
      env: closed,
    },
  ],
});
