export function createHealthController(readDatabaseStatus) {
  return (_request, response) => {
    const database = readDatabaseStatus();
    const isHealthy = database === "connected";

    response.status(isHealthy ? 200 : 503).json({
      status: isHealthy ? "ok" : "degraded",
      api: "ok",
      database,
    });
  };
}
