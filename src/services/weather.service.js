import { HttpError } from '../middleware/http-error.js';

const cacheDurationMs = 5 * 60 * 1000;
const cacheLimit = 100;
const weatherCache = new Map();
const inFlightRequests = new Map();

function makeCacheKey(latitude, longitude) {
  return `${latitude.toFixed(3)},${longitude.toFixed(3)}`;
}

function normalizeWeather(payload) {
  const current = payload?.current;
  const daily = payload?.daily;
  const forecastArrays = [
    daily?.time,
    daily?.weather_code,
    daily?.temperature_2m_max,
    daily?.temperature_2m_min,
  ];

  if (
    typeof payload?.timezone !== 'string'
    || !Number.isFinite(current?.temperature_2m)
    || !Number.isInteger(current?.weather_code)
    || forecastArrays.some(
      (values) => !Array.isArray(values) || values.length !== 7,
    )
  ) {
    throw new HttpError(
      502,
      'Weather provider returned invalid data.',
      'WEATHER_PROVIDER_INVALID_RESPONSE',
    );
  }

  const forecast = daily.time.map((date, index) => {
    const temperatureMaxC = daily.temperature_2m_max[index];
    const temperatureMinC = daily.temperature_2m_min[index];
    const weatherCode = daily.weather_code[index];

    if (
      typeof date !== 'string'
      || !/^\d{4}-\d{2}-\d{2}$/.test(date)
      || !Number.isFinite(temperatureMaxC)
      || !Number.isFinite(temperatureMinC)
      || !Number.isInteger(weatherCode)
      || temperatureMinC > temperatureMaxC
    ) {
      throw new HttpError(
        502,
        'Weather provider returned invalid data.',
        'WEATHER_PROVIDER_INVALID_RESPONSE',
      );
    }

    return {
      date,
      weatherCode,
      temperatureMaxC,
      temperatureMinC,
    };
  });

  return {
    timezone: payload.timezone,
    current: {
      time: current.time,
      temperatureC: current.temperature_2m,
      weatherCode: current.weather_code,
    },
    daily: forecast,
  };
}

async function fetchWeather(latitude, longitude) {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set('current', 'temperature_2m,weather_code');
  url.searchParams.set(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min',
  );
  url.searchParams.set('forecast_days', '7');
  url.searchParams.set('temperature_unit', 'celsius');
  url.searchParams.set('timezone', 'auto');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    let response;
    try {
      response = await fetch(url, { signal: controller.signal });
    } catch (error) {
      throw new HttpError(
        502,
        'Weather provider is temporarily unavailable.',
        'WEATHER_PROVIDER_UNAVAILABLE',
        undefined,
        error,
      );
    }

    if (!response.ok) {
      throw new HttpError(
        502,
        'Weather provider is temporarily unavailable.',
        'WEATHER_PROVIDER_UNAVAILABLE',
      );
    }

    let payload;
    try {
      payload = await response.json();
    } catch (error) {
      throw new HttpError(
        502,
        'Weather provider returned invalid data.',
        'WEATHER_PROVIDER_INVALID_RESPONSE',
        undefined,
        error,
      );
    }

    return normalizeWeather(payload);
  } finally {
    clearTimeout(timeout);
  }
}

function cacheWeather(key, data) {
  if (!weatherCache.has(key) && weatherCache.size >= cacheLimit) {
    weatherCache.delete(weatherCache.keys().next().value);
  }

  weatherCache.set(key, {
    data,
    expiresAt: Date.now() + cacheDurationMs,
  });
}

export function getWeatherForCoordinates(latitude, longitude) {
  const key = makeCacheKey(latitude, longitude);
  const cached = weatherCache.get(key);

  if (cached && cached.expiresAt > Date.now()) {
    return Promise.resolve(cached.data);
  }
  if (cached) {
    weatherCache.delete(key);
  }
  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }

  const request = fetchWeather(latitude, longitude)
    .then((data) => {
      cacheWeather(key, data);
      return data;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });
  inFlightRequests.set(key, request);

  return request;
}
