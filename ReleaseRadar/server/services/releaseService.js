
import mongoose from "mongoose";
import { Release } from "../models/Release.js";

function createHttpError(status, message) {
  return Object.assign(new Error(message), { status });
}

export function createReleaseService({ ReleaseModel = Release } = {}) {
  function validateId(id) {
    if (!mongoose.isValidObjectId(id)) {
      throw createHttpError(400, "Invalid release ID");
    }
  }

  return {
    async list({ status, search } = {}) {
      const filter = {};

      if (status) {
  const allowedStatuses = ["planned", "in-progress", "released"];

  if (!allowedStatuses.includes(status)) {
    throw createHttpError(400, "Invalid release status");
  }

  filter.status = status;
}

      if (search?.trim()) {
        const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.$or = [
          { title: { $regex: escaped, $options: "i" } },
          { version: { $regex: escaped, $options: "i" } },
        ];
      }

      return ReleaseModel.find(filter).sort({ releaseDate: -1 });
    },

    async getById(id) {
      validateId(id);

      const release = await ReleaseModel.findById(id);
      if (!release) {
        throw createHttpError(404, "Release not found");
      }

      return release;
    },

    async create(data, userId) {
      return ReleaseModel.create({
        ...data,
        createdBy: userId,
      });
    },

    async update(id, data) {
      validateId(id);

      const release = await ReleaseModel.findByIdAndUpdate(
        id,
        { $set: data },
        { new: true, runValidators: true },
      );

      if (!release) {
        throw createHttpError(404, "Release not found");
      }

      return release;
    },

    async remove(id) {
      validateId(id);

      const release = await ReleaseModel.findByIdAndDelete(id);
      if (!release) {
        throw createHttpError(404, "Release not found");
      }

      return release;
    },
  };
}
