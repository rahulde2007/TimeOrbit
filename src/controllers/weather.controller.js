import { HttpError } from '../middleware/http-error.js';
import { getWeatherForCoordinates } from '../services/weather.service.js';

function parseCoordinate(value, name, minimum, maximum) {
  if (
    typeof value !== 'string'
    || !/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim())
  ) {
    throw new HttpError(
      400,
      `${name} must be a number in range ${minimum} to ${maximum}.`,
      'INVALID_COORDINATES',
    );
  }

  const coordinate = Number(value);
  if (
    !Number.isFinite(coordinate)
    || coordinate < minimum
    || coordinate > maximum
  ) {
    throw new HttpError(
      400,
      `${name} must be a number in range ${minimum} to ${maximum}.`,
      'INVALID_COORDINATES',
    );
  }

  return coordinate;
}

export async function getWeather(request, response) {
  const latitude = parseCoordinate(request.query.latitude, 'latitude', -90, 90);
  const longitude = parseCoordinate(
    request.query.longitude,
    'longitude',
    -180,
    180,
  );
  const weather = await getWeatherForCoordinates(latitude, longitude);

  response.json(weather);
}
