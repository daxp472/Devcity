const express = require('express');
const router = express.Router();
const leaderboardController = require('../controllers/leaderboardController');

/**
 * LEADERBOARD ROUTES - Global pages for exploring developers
 */

// Get top developers leaderboard
router.get('/', (req, res) => leaderboardController.getLeaderboard(req, res));

// Get leaderboard by category (devscore, quality, city_level, contributors, active)
router.get('/category/:category', (req, res) => leaderboardController.getLeaderboardByCategory(req, res));

// Get trending developers
router.get('/trending', (req, res) => leaderboardController.getTrendingDevelopers(req, res));

// Search leaderboard
router.get('/search', (req, res) => leaderboardController.searchLeaderboard(req, res));

module.exports = router;
