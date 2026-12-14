import assert from "node:assert/strict";
import test from "node:test";
import { canUseLocalFixtureUser, readFederatedClient } from "./config.server.ts";

test("federation is disabled without a complete explicit deployment credential pair", () => {
  for (const env of [{}, { GROK_AUTH_CLIENT_ID: "mock-id" }, { GROK_AUTH_CLIENT_SECRET: "mock-value" },
    { GROK_AUTH_CLIENT_ID: "mock-id", GROK_AUTH_CLIENT_SECRET: " " }]) assert.equal(readFederatedClient(env), null);
});
test("an explicit production pair works and the opt-out wins", () => {
  const env = { NODE_ENV: "production", GROK_AUTH_CLIENT_ID: " mock-id ", GROK_AUTH_CLIENT_SECRET: " mock-value " };
  assert.deepEqual(readFederatedClient(env), { clientId: "mock-id", clientSecret: "mock-value" });
  assert.equal(readFederatedClient({ ...env, VITE_AUTH_ENABLED: "false" }), null);
});
test("no implicit fixture identity on hosted or unconfigured requests", () => {
  const local = new Request("http://localhost:8080/");
  const remote = new Request("https://preview.example.test/");
  const optedIn = { NODE_ENV: "development", EMBERLINE_LOCAL_FIXTURE_USER: "true" };
  assert.equal(canUseLocalFixtureUser({}, local), false);
  assert.equal(canUseLocalFixtureUser(optedIn, undefined), false);
  assert.equal(canUseLocalFixtureUser(optedIn, remote), false);
  assert.equal(canUseLocalFixtureUser({ ...optedIn, NODE_ENV: "production" }, local), false);
  assert.equal(canUseLocalFixtureUser({ ...optedIn, DATABASE_URL: "mock-db" }, local), false);
  assert.equal(canUseLocalFixtureUser(optedIn, local), true);
});
