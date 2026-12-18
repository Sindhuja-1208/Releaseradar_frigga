import assert from "node:assert/strict";
import test from "node:test";
import request from "supertest";
import { createApp } from "../app.js";
import { createAuthService } from "../services/authService.js";

function createAuthContext() {
  const users = new Map();
  let nextId = 1;
  const UserModel = {
    async create(values) {
      if (users.has(values.email)) {
        throw Object.assign(new Error("duplicate"), { code: 11000 });
      }
      const user = {
        ...values,
        _id: String(nextId++),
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

  return { app: createApp({ authService }), users, UserModel };
}

const credentials = {
  email: "reader@example.com",
  password: "correct-horse-battery",
};

test("registration hashes the password and returns only safe user fields", async () => {
  const { app, users } = createAuthContext();
  const response = await request(app).post("/api/auth/register").send(credentials);

  assert.equal(response.status, 201);
  assert.equal(typeof response.body.token, "string");
  assert.deepEqual(response.body.user, {
    id: "1",
    email: credentials.email,
    role: "member",
  });
  assert.notEqual(users.get(credentials.email).passwordHash, credentials.password);
  assert.equal("passwordHash" in response.body.user, false);
});

test("registration rejects attempts to set a role and invalid request data", async () => {
  const { app } = createAuthContext();
  const elevated = await request(app)
    .post("/api/auth/register")
    .send({ ...credentials, role: "admin" });
  const invalid = await request(app)
    .post("/api/auth/register")
    .send({ email: "not-an-email", password: "short" });

  assert.equal(elevated.status, 400);
  assert.equal(invalid.status, 400);
});

test("login returns a token for valid credentials", async () => {
  const { app } = createAuthContext();
  await request(app).post("/api/auth/register").send(credentials);
  const response = await request(app).post("/api/auth/login").send(credentials);

  assert.equal(response.status, 200);
  assert.equal(typeof response.body.token, "string");
  assert.deepEqual(response.body.user, {
    id: "1",
    email: credentials.email,
    role: "member",
  });
});

test("login rejects invalid credentials with a generic response", async () => {
  const { app } = createAuthContext();
  await request(app).post("/api/auth/register").send(credentials);
  const wrongPassword = await request(app)
    .post("/api/auth/login")
    .send({ ...credentials, password: "incorrect-password" });
  const unknownEmail = await request(app)
    .post("/api/auth/login")
    .send({ ...credentials, email: "missing@example.com" });

  assert.equal(wrongPassword.status, 401);
  assert.equal(unknownEmail.status, 401);
  assert.deepEqual(wrongPassword.body, unknownEmail.body);
});

test("protected current-user route requires a valid token", async () => {
  const { app } = createAuthContext();
  const anonymous = await request(app).get("/api/auth/me");
  await request(app).post("/api/auth/register").send(credentials);
  const login = await request(app).post("/api/auth/login").send(credentials);
  const authenticated = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${login.body.token}`);
  const invalid = await request(app)
    .get("/api/auth/me")
    .set("Authorization", "Bearer invalid-token");

  assert.equal(anonymous.status, 401);
  assert.equal(authenticated.status, 200);
  assert.deepEqual(authenticated.body.user, {
    id: "1",
    email: credentials.email,
    role: "member",
  });
  assert.equal(invalid.status, 401);
});

test("admin route authorizes only persisted admin roles", async () => {
  const { app, users } = createAuthContext();
  await request(app).post("/api/auth/register").send(credentials);
  const memberLogin = await request(app).post("/api/auth/login").send(credentials);
  const adminCredentials = {
    email: "admin@example.com",
    password: "admin-test-password",
  };
  await request(app).post("/api/auth/register").send(adminCredentials);
  users.get(adminCredentials.email).role = "admin";
  const adminLogin = await request(app)
    .post("/api/auth/login")
    .send(adminCredentials);
  const memberResponse = await request(app)
    .get("/api/auth/admin")
    .set("Authorization", `Bearer ${memberLogin.body.token}`);
  const adminResponse = await request(app)
    .get("/api/auth/admin")
    .set("Authorization", `Bearer ${adminLogin.body.token}`);

  assert.equal(memberResponse.status, 403);
  assert.equal(adminResponse.status, 200);
});
