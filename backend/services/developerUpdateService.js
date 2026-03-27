const axios = require('axios');
const Developer = require('../models/Developer');
const GitHubService = require('./githubService');
const LeetCodeService = require('./leetcodeService');
const BuildingUpgradeService = require('./buildingUpgradeService');
const LocalAnalyticsService = require('./localAnalyticsService');

class DeveloperUpdateService {
  /**
   * Fetch and update all data for a developer based on their usernames
   * This is the main entry point - user provides only username, system fetches everything
   */
  static async fetchAndUpdateDeveloper(developerId, options = {}) {
    try {
      const developer = await Developer.findById(developerId);
      if (!developer) {
        throw new Error('Developer not found');
      }

      // Mark as analyzing
      developer.analysisStatus = 'analyzing';
      await developer.save();

      // Fetch data from each platform
      const results = {
        github: null,
        leetcode: null,
        errors: []
      };

      // GitHub - Required
      if (developer.github_username) {
        try {
          console.log(`📊 Fetching GitHub data for ${developer.github_username}`);
          const githubData = await GitHubService.getUserStats(developer.github_username);
          developer.metrics.github = {
            repos: githubData.repos || 0,
            followers: githubData.followers || 0,
            stars: githubData.stars || 0,
            forks: githubData.forks || 0,
            contributions: githubData.contributions || 0,
            commits: githubData.commits || 0,
            pull_requests: githubData.pull_requests || 0,
            languages: githubData.languages || 0,
            quality_score: githubData.quality_score || 0
          };
          developer.dataFetchStatus.github = {
            lastFetch: new Date(),
            success: true,
            lastError: null
          };
          developer.profile.profilePicture = githubData.avatar_url || developer.profile.profilePicture;
          results.github = githubData;
        } catch (error) {
          const errorMsg = `GitHub fetch failed: ${error.message}`;
          console.error(`❌ ${errorMsg}`);
          developer.dataFetchStatus.github = {
            lastFetch: new Date(),
            success: false,
            lastError: errorMsg
          };
          results.errors.push(errorMsg);
        }
      }

      // LeetCode - Required
      if (developer.leetcode_username) {
        try {
          console.log(`📊 Fetching LeetCode data for ${developer.leetcode_username}`);
          const lcData = await LeetCodeService.getUserStats(developer.leetcode_username);
          developer.metrics.leetcode = {
            solved: lcData.solved || 0,
            easySolved: lcData.easySolved || 0,
            mediumSolved: lcData.mediumSolved || 0,
            hardSolved: lcData.hardSolved || 0,
            ranking: lcData.ranking || 0,
            reputation: lcData.reputation || 0,
            acceptance_rate: lcData.acceptance_rate || 0
          };
          developer.dataFetchStatus.leetcode = {
            lastFetch: new Date(),
            success: true,
            lastError: null
          };
          results.leetcode = lcData;
        } catch (error) {
          const errorMsg = `LeetCode fetch failed: ${error.message}`;
          console.error(`❌ ${errorMsg}`);
          developer.dataFetchStatus.leetcode = {
            lastFetch: new Date(),
            success: false,
            lastError: errorMsg
          };
          results.errors.push(errorMsg);
        }
      }

      if (!developer.github_username && !developer.leetcode_username) {
        throw new Error('At least GitHub or LeetCode username is required');
      }

      // Calculate analytics
      console.log(`🔄 Analyzing metrics and calculating score...`);
      const analysis = await LocalAnalyticsService.analyzeAndScore(developer);

      // Update developer with new scores
      developer.devScore = analysis.devScore;
      developer.developer_level = analysis.developer_level;
      developer.quality_score = analysis.quality_score;
      developer.metrics = analysis.metrics;

      // Update buildings
      console.log(`🏗️  Updating building levels...`);
      const buildingUpdate = BuildingUpgradeService.calculateBuildingLevels(developer);
      developer.buildings = new Map(Object.entries(buildingUpdate.buildings));
      developer.cityLevel = buildingUpdate.cityLevel;
      developer.prosperity = buildingUpdate.prosperity;
      developer.population = buildingUpdate.population;
      developer.lastBuildingUpdate = new Date();

      // Record this update in history
      developer.updateHistory.push({
        timestamp: new Date(),
        type: 'data_fetch',
        details: {
          github: developer.github_username,
          leetcode: developer.leetcode_username,
          resultsReceived: Object.keys(results).filter(k => results[k] && k !== 'errors')
        },
        newValues: {
          devScore: developer.devScore,
          developer_level: developer.developer_level,
          cityLevel: developer.cityLevel
        }
      });

      // Limit history to last 100 updates
      if (developer.updateHistory.length > 100) {
        developer.updateHistory = developer.updateHistory.slice(-100);
      }

      developer.lastAnalysis = new Date();
      developer.analysisStatus = 'completed';
      await developer.save();

      console.log(`✅ Update complete for ${developer.github_username || developer.leetcode_username}`);

      return {
        success: true,
        developer: developer.toObject(),
        analysis,
        buildingUpdate,
        errors: results.errors
      };
    } catch (error) {
      console.error('❌ Update failed:', error.message);
      
      const developer = await Developer.findById(developerId);
      if (developer) {
        developer.analysisStatus = 'failed';
        developer.updateHistory.push({
          timestamp: new Date(),
          type: 'data_fetch',
          details: { error: error.message }
        });
        await developer.save();
      }

      throw error;
    }
  }

  /**
   * Update a specific building level
   * Called when user manually upgrades a building
   */
  static async upgradeBuilding(developerId, buildingKey, newLevel) {
    try {
      const developer = await Developer.findById(developerId);
      if (!developer) {
        throw new Error('Developer not found');
      }

      if (!developer.buildings.has(buildingKey)) {
        throw new Error(`Building ${buildingKey} not found`);
      }

      const oldBuilding = developer.buildings.get(buildingKey);
      const oldLevel = oldBuilding.level;

      // Update building level
      oldBuilding.level = Math.max(0, Math.min(newLevel, 5)); // Max 5 levels
      developer.buildings.set(buildingKey, oldBuilding);

      // Recalculate city level and prosperity
      const buildingUpdate = BuildingUpgradeService.calculateBuildingLevels(developer);
      developer.cityLevel = buildingUpdate.cityLevel;
      developer.prosperity = buildingUpdate.prosperity;
      developer.population = buildingUpdate.population;
      developer.lastBuildingUpdate = new Date();

      // Record this change
      developer.updateHistory.push({
        timestamp: new Date(),
        type: 'building_upgrade',
        details: {
          building: buildingKey,
          oldLevel,
          newLevel: oldBuilding.level
        },
        oldValues: { level: oldLevel },
        newValues: { level: oldBuilding.level, prosperity: developer.prosperity }
      });

      await developer.save();

      return {
        success: true,
        building: {
          key: buildingKey,
          ...oldBuilding.toObject?.() || oldBuilding
        },
        cityLevel: developer.cityLevel,
        prosperity: developer.prosperity
      };
    } catch (error) {
      console.error('Building upgrade failed:', error.message);
      throw error;
    }
  }

  /**
   * Get update history for a developer
   */
  static async getUpdateHistory(developerId, limit = 20) {
    try {
      const developer = await Developer.findById(developerId);
      if (!developer) {
        throw new Error('Developer not found');
      }

      return developer.updateHistory.slice(-limit);
    } catch (error) {
      console.error('Failed to fetch history:', error.message);
      throw error;
    }
  }

  /**
   * Check if developer data is fresh (updated within last X hours)
   */
  static isDataFresh(developer, hoursThreshold = 24) {
    if (!developer.lastAnalysis) return false;
    const hoursDiff = (Date.now() - developer.lastAnalysis.getTime()) / (1000 * 60 * 60);
    return hoursDiff < hoursThreshold;
  }

  /**
   * Get developer profile with all stats ready for frontend
   */
  static async getCompleteProfile(developerId) {
    try {
      const developer = await Developer.findById(developerId)
        .select('-github_token')
        .lean();

      if (!developer) {
        throw new Error('Developer not found');
      }

      // Convert buildings Map to object if needed
      const buildings = developer.buildings instanceof Map 
        ? Object.fromEntries(developer.buildings)
        : developer.buildings;

      return {
        ...developer,
        buildings,
        dataFresh: this.isDataFresh(developer),
        lastUpdate: developer.lastAnalysis
      };
    } catch (error) {
      console.error('Failed to get profile:', error.message);
      throw error;
    }
  }
}

module.exports = DeveloperUpdateService;
