
export function createReleaseController(releaseService) {
  return {
    list: async (request, response) => {
      const releases = await releaseService.list({
        status: request.query.status,
        search: request.query.search,
      });

      response.status(200).json({ releases });
    },

    getById: async (request, response) => {
      const release = await releaseService.getById(request.params.id);
      response.status(200).json({ release });
    },

    create: async (request, response) => {
      const release = await releaseService.create(
        request.validatedRelease,
        request.user.id,
      );

      response.status(201).json({ release });
    },

    update: async (request, response) => {
      const release = await releaseService.update(
        request.params.id,
        request.validatedRelease,
      );

      response.status(200).json({ release });
    },

    remove: async (request, response) => {
      await releaseService.remove(request.params.id);
      response.status(200).json({ message: "Release deleted successfully" });
    },
  };
}
