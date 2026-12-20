const express = require('express');
const router = express.Router();
const weatherController = require('../controllers/weatherController');

router.get('/search', weatherController.searchCities);
router.get('/coords', weatherController.getWeatherByCoords);
router.get('/:city', weatherController.getWeather);

module.exports = router;
