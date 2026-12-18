export function authorizeRole(...allowedRoles) {
  return (request, _response, next) => {
    if (!request.user) {
      return next(Object.assign(new Error("Authentication required"), { status: 401 }));
    }
    if (!allowedRoles.includes(request.user.role)) {
      return next(Object.assign(new Error("Forbidden"), { status: 403 }));
    }
    return next();
  };
}
