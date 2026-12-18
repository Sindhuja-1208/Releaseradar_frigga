import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

function createHttpError(status, message) {
  return Object.assign(new Error(message), { status });
}

function publicUser(user) {
  return {
    id: user.id ?? user._id.toString(),
    email: user.email,
    role: user.role,
  };
}

export function createAuthService({
  UserModel = User,
  secret = () => process.env.JWT_SECRET,
  expiresIn = () => process.env.JWT_EXPIRES_IN ?? "1h",
} = {}) {
  function getSecret() {
    const value = typeof secret === "function" ? secret() : secret;
    if (typeof value !== "string" || value.length < 32) {
      throw createHttpError(500, "Authentication is not configured");
    }
    return value;
  }

  function createToken(user) {
    return jwt.sign({ sub: user.id ?? user._id.toString() }, getSecret(), {
      algorithm: "HS256",
      expiresIn: typeof expiresIn === "function" ? expiresIn() : expiresIn,
    });
  }

  return {
    async register({ email, password }) {
      const passwordHash = await bcrypt.hash(password, 12);
      let user;

      try {
        user = await UserModel.create({ email, passwordHash });
      } catch (error) {
        if (error.code === 11000) {
          throw createHttpError(409, "An account with this email already exists");
        }
        throw error;
      }

      return { token: createToken(user), user: publicUser(user) };
    },

    async login({ email, password }) {
      const user = await UserModel.findOne({ email }).select("+passwordHash");
      if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        throw createHttpError(401, "Invalid email or password");
      }

      return { token: createToken(user), user: publicUser(user) };
    },

    async authenticate(token) {
      const key = getSecret();
      let payload;
      try {
        payload = jwt.verify(token, key, { algorithms: ["HS256"] });
      } catch {
        throw createHttpError(401, "Invalid or expired authentication token");
      }
      if (typeof payload !== "object" || typeof payload.sub !== "string") {
        throw createHttpError(401, "Invalid or expired authentication token");
      }

      const user = await UserModel.findById(payload.sub);
      if (!user) {
        throw createHttpError(401, "Invalid or expired authentication token");
      }
      return publicUser(user);
    },
  };
}
