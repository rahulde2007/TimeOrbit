export function getServerTime(request, response) {
  const now = new Date();

  response.json({
    iso: now.toISOString(),
    utcTimestamp: now.getTime(),
  });
}
