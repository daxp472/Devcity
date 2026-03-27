const express = require('express');
const router = express.Router();
const cityController = require('../controllers/cityController');
const { protect } = require('../middleware/auth');

// Protected routes (require authentication)
router.post('/create', protect, cityController.createCity);
router.get('/my-city', protect, cityController.getUserCity);
router.put('/metrics', protect, cityController.updateCityMetrics);

// Public routes (no authentication required)
router.get('/world', cityController.getAllCities);
router.get('/leaderboard', cityController.getLeaderboard);
router.get('/stats', cityController.getCityStats);
router.get('/username/:username', cityController.getCityByUsername);
router.get('/explore', cityController.getExplorePage);
router.get('/skill/:skill', cityController.getDevelopersBySkill);

module.exports = router;
