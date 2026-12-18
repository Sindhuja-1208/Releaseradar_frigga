export function authenticate(authService) {
  return async (request, _response, next) => {
    const authorization = request.get("authorization") ?? "";
    const match = /^Bearer ([^\s]+)$/i.exec(authorization);
    if (!match) {
      return next(Object.assign(new Error("Authentication required"), { status: 401 }));
    }

    try {
      request.user = await authService.authenticate(match[1]);
      return next();
    } catch (error) {
      return next(error);
    }
  };
}
