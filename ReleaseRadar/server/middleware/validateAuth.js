const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const allowedFields = new Set(["email", "password"]);

function validateCredentials(request, _response, next, { registration }) {
  const body = request.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return next(Object.assign(new Error("A JSON object is required"), { status: 400 }));
  }

  if (Object.keys(body).some((field) => !allowedFields.has(field))) {
    return next(Object.assign(new Error("Request contains unsupported fields"), { status: 400 }));
  }

  const email = body.email;
  const password = body.password;
  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !emailPattern.test(email.trim())
  ) {
    return next(Object.assign(new Error("A valid email is required"), { status: 400 }));
  }
  if (
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 72 ||
    (registration && password.trim().length === 0)
  ) {
    return next(
      Object.assign(new Error("Password must be between 8 and 72 characters"), { status: 400 }),
    );
  }

  request.validatedCredentials = {
    email: email.trim().toLowerCase(),
    password,
  };
  return next();
}

export function validateRegistration(request, response, next) {
  return validateCredentials(request, response, next, { registration: true });
}

export function validateLogin(request, response, next) {
  return validateCredentials(request, response, next, { registration: false });
}
