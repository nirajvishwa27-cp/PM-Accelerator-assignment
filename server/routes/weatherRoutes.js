const express = require('express');
const router = express.Router();
const {
  getCurrent,
  getCurrentByCoords,
  getForecast,
  getExtras,
} = require('../controllers/weatherController');

router.get('/current', (req, res, next) => {
  if (req.query.lat && req.query.lon) return getCurrentByCoords(req, res, next);
  return getCurrent(req, res, next);
});


router.get('/forecast', getForecast);

router.get('/extras', getExtras);

module.exports = router;
