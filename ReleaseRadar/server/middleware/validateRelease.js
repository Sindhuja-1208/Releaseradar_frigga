
const allowedFields = new Set([
  "title",
  "version",
  "description",
  "status",
  "releaseDate",
]);

const allowedStatuses = new Set(["planned", "in-progress", "released"]);

function validateRelease(request, _response, next, { partial = false } = {}) {
  const body = request.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return next(Object.assign(new Error("A JSON object is required"), { status: 400 }));
  }

  const fields = Object.keys(body);

  if (
    fields.length === 0 ||
    fields.some((field) => !allowedFields.has(field))
  ) {
    return next(
      Object.assign(new Error("Request contains missing or unsupported fields"), {
        status: 400,
      }),
    );
  }

  if (!partial && fields.length !== allowedFields.size) {
    return next(
      Object.assign(new Error("All release fields are required"), { status: 400 }),
    );
  }

  const { title, version, description, status, releaseDate } = body;

  if (
    (!partial || "title" in body) &&
    (typeof title !== "string" || title.trim().length < 3 || title.trim().length > 120)
  ) {
    return next(Object.assign(new Error("Title must be 3–120 characters"), { status: 400 }));
  }

  if (
    (!partial || "version" in body) &&
    (typeof version !== "string" || !version.trim() || version.trim().length > 30)
  ) {
    return next(Object.assign(new Error("A valid version is required"), { status: 400 }));
  }

  if (
    (!partial || "description" in body) &&
    (typeof description !== "string" || !description.trim() || description.trim().length > 2000)
  ) {
    return next(Object.assign(new Error("Description must be 1–2000 characters"), { status: 400 }));
  }

  if (
    (!partial || "status" in body) &&
    (typeof status !== "string" || !allowedStatuses.has(status))
  ) {
    return next(Object.assign(new Error("Invalid release status"), { status: 400 }));
  }

  if (
    (!partial || "releaseDate" in body) &&
    (typeof releaseDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}(T.*)?$/.test(releaseDate) ||
      Number.isNaN(Date.parse(releaseDate)))
  ) {
    return next(Object.assign(new Error("A valid release date is required"), { status: 400 }));
  }

  request.validatedRelease = Object.fromEntries(
    fields.map((field) => [
      field,
      field === "releaseDate"
        ? new Date(releaseDate)
        : typeof body[field] === "string"
          ? body[field].trim()
          : body[field],
    ]),
  );

  return next();
}

export function validateReleaseCreation(request, response, next) {
  return validateRelease(request, response, next);
}

export function validateReleaseUpdate(request, response, next) {
  return validateRelease(request, response, next, { partial: true });
}
