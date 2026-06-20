const axios = require('axios');

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

class WeatherApiError extends Error {
  constructor(message, status = 502, details = null) {
    super(message);
    this.name = 'WeatherApiError';
    this.status = status;
    this.details = details;
  }
}

const COORD_RE = /^\s*(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;

const WEATHER_CODES = {
  0: ['Clear', 'clear sky'],
  1: ['Clear', 'mainly clear'],
  2: ['Clouds', 'partly cloudy'],
  3: ['Clouds', 'overcast'],
  45: ['Fog', 'fog'],
  48: ['Fog', 'depositing rime fog'],
  51: ['Drizzle', 'light drizzle'],
  53: ['Drizzle', 'moderate drizzle'],
  55: ['Drizzle', 'dense drizzle'],
  56: ['Drizzle', 'light freezing drizzle'],
  57: ['Drizzle', 'dense freezing drizzle'],
  61: ['Rain', 'slight rain'],
  63: ['Rain', 'moderate rain'],
  65: ['Rain', 'heavy rain'],
  66: ['Rain', 'light freezing rain'],
  67: ['Rain', 'heavy freezing rain'],
  71: ['Snow', 'slight snow'],
  73: ['Snow', 'moderate snow'],
  75: ['Snow', 'heavy snow'],
  77: ['Snow', 'snow grains'],
  80: ['Rain', 'slight rain showers'],
  81: ['Rain', 'moderate rain showers'],
  82: ['Rain', 'violent rain showers'],
  85: ['Snow', 'slight snow showers'],
  86: ['Snow', 'heavy snow showers'],
  95: ['Thunderstorm', 'thunderstorm'],
  96: ['Thunderstorm', 'thunderstorm with slight hail'],
  99: ['Thunderstorm', 'thunderstorm with heavy hail'],
};

function round(value, places = 1) {
  if (value == null || Number.isNaN(value)) return null;
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

function weatherInfo(code) {
  const [condition, description] = WEATHER_CODES[code] || ['Unknown', 'weather data unavailable'];
  return { condition, description };
}

function parseIsoToUnix(value) {
  if (!value) return null;
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? null : Math.round(timestamp / 1000);
}

function timezoneOffsetSeconds(timezone) {
  try {
    const now = new Date();
    const utc = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
    const local = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
    return Math.round((local - utc) / 1000);
  } catch {
    return 0;
  }
}

function validateCoords(lat, lon) {
  if (Number.isNaN(lat) || Number.isNaN(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    throw new WeatherApiError(
      'Coordinates out of range: latitude must be -90..90 and longitude -180..180',
      400
    );
  }
}

function locationFromCoords(lat, lon) {
  validateCoords(lat, lon);
  return {
    name: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
    country: undefined,
    state: undefined,
    lat,
    lon,
  };
}


async function resolveLocation(rawInput) {
  const input = rawInput.trim();

  const coordMatch = input.match(COORD_RE);
  if (coordMatch) {
    return locationFromCoords(parseFloat(coordMatch[1]), parseFloat(coordMatch[2]));
  }

  const { data } = await axios.get(GEOCODING_URL, {
    params: { name: input, count: 5, language: 'en', format: 'json' },
    timeout: 10000,
  });

  if (!Array.isArray(data.results) || data.results.length === 0) {
    throw new WeatherApiError(
      `We couldn't find a location matching "${rawInput}". Try a city name, "City, Country", or coordinates like "40.7,-74.0".`,
      404
    );
  }

  const best = data.results[0];
  return {
    name: best.name,
    country: best.country_code,
    state: best.admin1,
    lat: best.latitude,
    lon: best.longitude,
  };
}

async function fetchForecast(lat, lon) {
  validateCoords(lat, lon);
  const { data } = await axios.get(FORECAST_URL, {
    params: {
      latitude: lat,
      longitude: lon,
      current: [
        'temperature_2m',
        'relative_humidity_2m',
        'apparent_temperature',
        'is_day',
        'weather_code',
        'pressure_msl',
        'wind_speed_10m',
        'wind_direction_10m',
      ].join(','),
      daily: [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'sunrise',
        'sunset',
      ].join(','),
      hourly: [
        'temperature_2m',
        'relative_humidity_2m',
        'wind_speed_10m',
        'weather_code',
      ].join(','),
      forecast_days: 5,
      timezone: 'auto',
    },
    timeout: 10000,
  });
  return data;
}

/** Current conditions for a resolved location. */
async function getCurrentWeather(lat, lon) {
  const data = await fetchForecast(lat, lon);
  const current = data.current || {};
  const daily = data.daily || {};
  const info = weatherInfo(current.weather_code);

  return {
    tempC: round(current.temperature_2m),
    feelsLikeC: round(current.apparent_temperature),
    tempMinC: round(daily.temperature_2m_min?.[0]),
    tempMaxC: round(daily.temperature_2m_max?.[0]),
    humidity: current.relative_humidity_2m,
    pressure: round(current.pressure_msl),
    windSpeed: round(current.wind_speed_10m / 3.6, 1),
    windDeg: current.wind_direction_10m,
    condition: info.condition,
    description: info.description,
    icon: String(current.weather_code ?? ''),
    sunrise: parseIsoToUnix(daily.sunrise?.[0]),
    sunset: parseIsoToUnix(daily.sunset?.[0]),
    timezone: timezoneOffsetSeconds(data.timezone),
    observedAt: parseIsoToUnix(current.time),
  };
}


async function getFiveDayForecast(lat, lon) {
  const data = await fetchForecast(lat, lon);
  const daily = data.daily || {};
  const hourly = data.hourly || {};

  return (daily.time || []).slice(0, 5).map((date, index) => {
    const info = weatherInfo(daily.weather_code?.[index]);
    const hourlyIndexes = (hourly.time || [])
      .map((time, hourlyIndex) => (time.startsWith(date) ? hourlyIndex : -1))
      .filter((hourlyIndex) => hourlyIndex >= 0);

    const humidities = hourlyIndexes
      .map((hourlyIndex) => hourly.relative_humidity_2m?.[hourlyIndex])
      .filter((value) => value != null);
    const winds = hourlyIndexes
      .map((hourlyIndex) => hourly.wind_speed_10m?.[hourlyIndex])
      .filter((value) => value != null);
    const tempMin = daily.temperature_2m_min?.[index];
    const tempMax = daily.temperature_2m_max?.[index];

    return {
      date,
      tempMin: round(tempMin),
      tempMax: round(tempMax),
      tempAvg: round((tempMin + tempMax) / 2),
      condition: info.condition,
      description: info.description,
      icon: String(daily.weather_code?.[index] ?? ''),
      humidity: humidities.length
        ? Math.round(humidities.reduce((sum, value) => sum + value, 0) / humidities.length)
        : null,
      windSpeed: winds.length
        ? round(winds.reduce((sum, value) => sum + value, 0) / winds.length / 3.6, 1)
        : null,
    };
  });
}

async function buildDailyDataForRange(lat, lon, startDate, endDate) {
  const forecastDays = await getFiveDayForecast(lat, lon);
  const forecastByDate = new Map(forecastDays.map((d) => [d.date, d]));

  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  const results = [];

  const fallback =
    forecastDays[0] || {
      tempMin: null,
      tempMax: null,
      tempAvg: null,
      condition: 'Unavailable',
      icon: null,
      humidity: null,
      windSpeed: null,
    };

  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0];
    const real = forecastByDate.get(dateStr);
    if (real) {
      results.push({ ...real, estimated: false });
    } else {
      results.push({
        date: dateStr,
        tempMin: fallback.tempMin,
        tempMax: fallback.tempMax,
        tempAvg: fallback.tempAvg,
        condition: fallback.condition,
        icon: fallback.icon,
        humidity: fallback.humidity,
        windSpeed: fallback.windSpeed,
        estimated: true,
      });
    }
  }

  return results;
}

module.exports = {
  WeatherApiError,
  resolveLocation,
  locationFromCoords,
  getCurrentWeather,
  getFiveDayForecast,
  buildDailyDataForRange,
};
