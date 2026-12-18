export function createAuthController(authService) {
  return {
    register: async (request, response) => {
      const result = await authService.register(request.validatedCredentials);
      response.status(201).json(result);
    },

    login: async (request, response) => {
      const result = await authService.login(request.validatedCredentials);
      response.status(200).json(result);
    },

    currentUser: (request, response) => {
      response.status(200).json({ user: request.user });
    },
  };
}
