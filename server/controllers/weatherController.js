const {
  WeatherApiError,
  resolveLocation,
  locationFromCoords,
  getCurrentWeather,
  getFiveDayForecast,
} = require('../utils/weatherService');
const { getYouTubeVideos, getGoogleMapsData } = require('../utils/bonusIntegrations');
const { validateLocationInput } = require('../utils/validators');


async function getCurrent(req, res, next) {
  try {
    const { location } = req.query;
    const { valid, errors } = validateLocationInput(location);
    if (!valid) {
      return res.status(400).json({ success: false, errors });
    }

    const resolved = await resolveLocation(location);
    const current = await getCurrentWeather(resolved.lat, resolved.lon);

    res.json({ success: true, data: { location: resolved, current } });
  } catch (err) {
    next(err);
  }
}


async function getCurrentByCoords(req, res, next) {
  try {
    const lat = parseFloat(req.query.lat);
    const lon = parseFloat(req.query.lon);
    if (Number.isNaN(lat) || Number.isNaN(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
      return res.status(400).json({
        success: false,
        errors: ['lat and lon query params are required and must be valid coordinates'],
      });
    }

    const current = await getCurrentWeather(lat, lon);
    const location = locationFromCoords(lat, lon);

    res.json({
      success: true,
      data: { location, current },
    });
  } catch (err) {
    next(err);
  }
}


async function getForecast(req, res, next) {
  try {
    const { location, lat: latQ, lon: lonQ } = req.query;

    let resolved;
    if (latQ && lonQ) {
      const lat = parseFloat(latQ);
      const lon = parseFloat(lonQ);
      resolved = locationFromCoords(lat, lon);
    } else {
      const { valid, errors } = validateLocationInput(location);
      if (!valid) return res.status(400).json({ success: false, errors });
      resolved = await resolveLocation(location);
    }

    const forecast = await getFiveDayForecast(resolved.lat, resolved.lon);
    res.json({ success: true, data: { location: resolved, forecast } });
  } catch (err) {
    next(err);
  }
}


async function getExtras(req, res, next) {
  try {
    const { location } = req.query;
    const { valid, errors } = validateLocationInput(location);
    if (!valid) return res.status(400).json({ success: false, errors });

    const resolved = await resolveLocation(location);
    const [youtube, maps] = await Promise.all([
      getYouTubeVideos(resolved.name),
      getGoogleMapsData(resolved.lat, resolved.lon, resolved.name),
    ]);

    res.json({ success: true, data: { location: resolved, youtube, maps } });
  } catch (err) {
    next(err);
  }
}

module.exports = { getCurrent, getCurrentByCoords, getForecast, getExtras };
