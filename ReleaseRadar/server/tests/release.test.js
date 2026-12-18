
import assert from "node:assert/strict";
import test from "node:test";
import request from "supertest";
import { createApp } from "../app.js";
import { createAuthService } from "../services/authService.js";

function createReleaseContext() {
  const users = new Map();
  let nextUserId = 1;
  let nextReleaseId = 1;
  const releases = [];

  const UserModel = {
    async create(values) {
      const user = {
        ...values,
        _id: String(nextUserId++),
        get id() {
          return this._id;
        },
        role: values.role ?? "member",
      };
      users.set(user.email, user);
      return user;
    },
    findOne({ email }) {
      return {
        select: async () => users.get(email) ?? null,
      };
    },
    async findById(id) {
      return [...users.values()].find((user) => user._id === id) ?? null;
    },
  };

  const authService = createAuthService({
    UserModel,
    secret: "test-secret-with-at-least-thirty-two-characters",
  });

  const releaseService = {
    async list({ status, search } = {}) {
        const allowedStatuses = ["planned", "in-progress", "released"];

  if (status && !allowedStatuses.includes(status)) {
    throw Object.assign(new Error("Invalid release status"), { status: 400 });
  }
      return releases.filter((release) => {
        const matchesStatus = !status || release.status === status;
        const matchesSearch =
          !search ||
          release.title.toLowerCase().includes(search.toLowerCase()) ||
          release.version.toLowerCase().includes(search.toLowerCase());
        return matchesStatus && matchesSearch;
      });
    },

    async getById(id) {
      const release = releases.find((item) => item.id === id);
      if (!release) {
        throw Object.assign(new Error("Release not found"), { status: 404 });
      }
      return release;
    },

    async create(data, userId) {
      const release = {
        ...data,
        id: String(nextReleaseId++),
        createdBy: userId,
      };
      releases.push(release);
      return release;
    },

    async update(id, data) {
      const release = releases.find((item) => item.id === id);
      if (!release) {
        throw Object.assign(new Error("Release not found"), { status: 404 });
      }
      Object.assign(release, data);
      return release;
    },

    async remove(id) {
      const index = releases.findIndex((item) => item.id === id);
      if (index === -1) {
        throw Object.assign(new Error("Release not found"), { status: 404 });
      }
      return releases.splice(index, 1)[0];
    },
  };

  return {
    app: createApp({ authService, releaseService }),
    users,
    releases,
  };
}

const memberCredentials = {
  email: "member@example.com",
  password: "correct-horse-battery",
};

const adminCredentials = {
  email: "admin@example.com",
  password: "admin-test-password",
};

const releaseData = {
  title: "First Release",
  version: "1.0.0",
  description: "Initial application release",
  status: "planned",
  releaseDate: "2027-01-15",
};

test("members can view releases but cannot manage them", async () => {
  const { app } = createReleaseContext();

  await request(app).post("/api/auth/register").send(memberCredentials);
  const login = await request(app).post("/api/auth/login").send(memberCredentials);
  const headers = { Authorization: `Bearer ${login.body.token}` };

  const list = await request(app).get("/api/releases").set(headers);
  const create = await request(app)
    .post("/api/releases")
    .set(headers)
    .send(releaseData);

  assert.equal(list.status, 200);
  assert.deepEqual(list.body.releases, []);
  assert.equal(create.status, 403);
});

test("admins can create, view, update and delete releases", async () => {
  const { app, users } = createReleaseContext();

  await request(app).post("/api/auth/register").send(adminCredentials);
  users.get(adminCredentials.email).role = "admin";

  const login = await request(app).post("/api/auth/login").send(adminCredentials);
  const headers = { Authorization: `Bearer ${login.body.token}` };

  const created = await request(app)
    .post("/api/releases")
    .set(headers)
    .send(releaseData);

  assert.equal(created.status, 201);
  assert.equal(created.body.release.title, releaseData.title);
  assert.equal(created.body.release.createdBy, "1");

  const id = created.body.release.id;

  const fetched = await request(app).get(`/api/releases/${id}`).set(headers);
  assert.equal(fetched.status, 200);

  const updated = await request(app)
    .put(`/api/releases/${id}`)
    .set(headers)
    .send({ status: "released" });

  assert.equal(updated.status, 200);
  assert.equal(updated.body.release.status, "released");

  const deleted = await request(app).delete(`/api/releases/${id}`).set(headers);
  assert.equal(deleted.status, 200);

  const missing = await request(app).get(`/api/releases/${id}`).set(headers);
  assert.equal(missing.status, 404);
});

test("release creation rejects invalid and unsupported fields", async () => {
  const { app, users } = createReleaseContext();

  await request(app).post("/api/auth/register").send(adminCredentials);
  users.get(adminCredentials.email).role = "admin";

  const login = await request(app).post("/api/auth/login").send(adminCredentials);
  const headers = { Authorization: `Bearer ${login.body.token}` };

  const invalid = await request(app)
    .post("/api/releases")
    .set(headers)
    .send({ ...releaseData, status: "unknown" });

  const unsupported = await request(app)
    .post("/api/releases")
    .set(headers)
    .send({ ...releaseData, createdBy: "someone-else" });

  assert.equal(invalid.status, 400);
  assert.equal(unsupported.status, 400);
});

test("release listing rejects invalid status filters", async () => {
  const { app } = createReleaseContext();

  await request(app).post("/api/auth/register").send(memberCredentials);
  const login = await request(app).post("/api/auth/login").send(memberCredentials);

  const response = await request(app)
    .get("/api/releases?status=invalid")
    .set("Authorization", `Bearer ${login.body.token}`);

  assert.equal(response.status, 400);
  assert.equal(response.body.error, "Invalid release status");
});
