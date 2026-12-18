import assert from "node:assert/strict";
import test from "node:test";
import request from "supertest";
import { createApp } from "../app.js";

test("health reports the API and connected database", async () => {
  const app = createApp({ readDatabaseStatus: () => "connected" });
  const response = await request(app).get("/api/health");

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, {
    status: "ok",
    api: "ok",
    database: "connected",
  });
});

test("health reports database unavailability without exposing internal details", async () => {
  const app = createApp({ readDatabaseStatus: () => "disconnected" });
  const response = await request(app).get("/api/health");

  assert.equal(response.status, 503);
  assert.deepEqual(response.body, {
    status: "degraded",
    api: "ok",
    database: "disconnected",
  });
  assert.equal(JSON.stringify(response.body).includes("mongodb://"), false);
});
