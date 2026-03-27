const express = require('express');
const router = express.Router();
const DeveloperController = require('../controllers/developerController');
const { protect } = require('../middleware/auth');

/**
 * DEVELOPER MANAGEMENT ROUTES
 * Core functionality: Register, fetch data, manage profiles
 */

// PUBLIC ROUTES - No authentication required
router.get('/world/all', DeveloperController.getAllDevelopersForWorld); // Get all developers for world view
router.get('/world/map', DeveloperController.getWorldMapData); // Get world map visualization data
router.get('/stats/global', DeveloperController.getGlobalStats); // Get global statistics

// REGISTRATION & PUBLIC DATA
router.post('/register', (req, res) => DeveloperController.register(req, res));
router.get('/:developerId/public', (req, res) => DeveloperController.getPublicProfile(req, res));
router.post('/:developerId/fetch-data', (req, res) => DeveloperController.fetchData(req, res));
router.post('/:developerId/analyze', (req, res) => DeveloperController.analyze(req, res));

// PROTECTED ROUTES - Requires authentication
router.post('/link', protect, (req, res) => DeveloperController.linkDeveloperProfile(req, res));
router.get('/', protect, (req, res) => DeveloperController.getDevelopersList(req, res));

// Developer Operations (ID-based routes - should come AFTER non-parameterized routes)
router.get('/:developerId', (req, res) => DeveloperController.getProfile(req, res));
router.get('/:developerId/stats', (req, res) => DeveloperController.getStats(req, res));
router.get('/:developerId/buildings', (req, res) => DeveloperController.getBuildings(req, res));
router.get('/:developerId/history', (req, res) => DeveloperController.getHistory(req, res));
router.get('/:developerId/data-status', (req, res) => DeveloperController.checkDataStatus(req, res));

// Profile Updates & Settings
router.put('/:developerId/profile', (req, res) => DeveloperController.updateProfile(req, res));
router.put('/:developerId/city-name', (req, res) => DeveloperController.setCityName(req, res));
router.post('/:developerId/api-keys', (req, res) => DeveloperController.updateApiKey(req, res));
router.put('/:developerId/update-platform', protect, (req, res) => DeveloperController.updatePlatformUsername(req, res));
router.delete('/:developerId', protect, (req, res) => DeveloperController.deleteDeveloper(req, res));
router.post('/:developerId/buildings/:buildingKey/upgrade', (req, res) => DeveloperController.upgradeBuilding(req, res));

module.exports = router;


