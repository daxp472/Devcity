/**
 * Building Upgrade Service
 * Automatically upgrades 3D buildings based on developer metrics
 * Syncs with City3DViewer for real-time visualization
 */

const Developer = require('../models/Developer');

class BuildingUpgradeService {
  /**
   * Define building upgrade thresholds
   * Each building has specific metric requirements
   */
  static BUILDING_THRESHOLDS = {
    code_factory: {
      name: 'Code Factory',
      icon: '🏭',
      emoji: '🏭',
      metric: 'github.repos',
      thresholds: [
        { level: 1, required: 1, description: 'First Repository' },
        { level: 2, required: 5, description: '5 Repositories' },
        { level: 3, required: 10, description: '10 Repositories' },
        { level: 4, required: 25, description: '25 Repositories' },
        { level: 5, required: 50, description: '50 Repositories' },
        { level: 6, required: 100, description: '100 Repositories' }
      ]
    },
    algorithm_arena: {
      name: 'Algorithm Arena',
      icon: '⚡',
      emoji: '⚡',
      metric: 'leetcode.solved',
      thresholds: [
        { level: 1, required: 10, description: '10 Problems Solved' },
        { level: 2, required: 50, description: '50 Problems Solved' },
        { level: 3, required: 100, description: '100 Problems Solved' },
        { level: 4, required: 250, description: '250 Problems Solved' },
        { level: 5, required: 500, description: '500 Problems Solved' }
      ]
    },
    open_source_lab: {
      name: 'Open Source Lab',
      icon: '🔬',
      emoji: '🔬',
      metric: 'github.forks',
      thresholds: [
        { level: 1, required: 5, description: '5 Forks' },
        { level: 2, required: 20, description: '20 Forks' },
        { level: 3, required: 50, description: '50 Forks' },
        { level: 4, required: 100, description: '100 Forks' }
      ]
    },
    media_tower: {
      name: 'Media Tower',
      icon: '📢',
      emoji: '📢',
      metric: 'social.x_followers',
      thresholds: [
        { level: 1, required: 100, description: '100 Followers' },
        { level: 2, required: 500, description: '500 Followers' },
        { level: 3, required: 1000, description: '1K Followers' },
        { level: 4, required: 5000, description: '5K Followers' },
        { level: 5, required: 10000, description: '10K Followers' }
      ]
    },
    cloud_architect: {
      name: 'Cloud Architect',
      icon: '☁️',
      emoji: '☁️',
      metric: 'github.contributors',
      thresholds: [
        { level: 1, required: 5, description: '5 Collaborators' },
        { level: 2, required: 20, description: '20 Collaborators' },
        { level: 3, required: 50, description: '50 Collaborators' }
      ]
    },
    ai_pioneer: {
      name: 'AI Pioneer',
      icon: '🤖',
      emoji: '🤖',
      metric: 'leetcode.hardSolved',
      thresholds: [
        { level: 1, required: 10, description: '10 Hard Problems' },
        { level: 2, required: 25, description: '25 Hard Problems' },
        { level: 3, required: 50, description: '50 Hard Problems' },
        { level: 4, required: 100, description: '100 Hard Problems' }
      ]
    },
    data_scientist: {
      name: 'Data Scientist',
      icon: '📊',
      emoji: '📊',
      metric: 'github.stars',
      thresholds: [
        { level: 1, required: 10, description: '10 Stars' },
        { level: 2, required: 50, description: '50 Stars' },
        { level: 3, required: 100, description: '100 Stars' },
        { level: 4, required: 500, description: '500 Stars' },
        { level: 5, required: 1000, description: '1K Stars' }
      ]
    },
    devops_master: {
      name: 'DevOps Master',
      icon: '⚙️',
      emoji: '⚙️',
      metric: 'github.contributions',
      thresholds: [
        { level: 1, required: 100, description: '100 Contributions' },
        { level: 2, required: 500, description: '500 Contributions' },
        { level: 3, required: 1000, description: '1K Contributions' },
        { level: 4, required: 2000, description: '2K Contributions' },
        { level: 5, required: 5000, description: '5K Contributions' }
      ]
    },
    problem_solver: {
      name: 'Problem Solver',
      icon: '🏆',
      emoji: '🏆',
      metric: 'hackerrank.solved',
      thresholds: [
        { level: 1, required: 5, description: '5 HackerRank Problems' },
        { level: 2, required: 20, description: '20 Problems' },
        { level: 3, required: 50, description: '50 Problems' },
        { level: 4, required: 100, description: '100 Problems' },
        { level: 5, required: 200, description: '200 Problems Mastery' }
      ]
    },
    knowledge_hub: {
      name: 'Knowledge Hub',
      icon: '📚',
      emoji: '📚',
      metric: 'stackoverflow.reputation',
      thresholds: [
        { level: 1, required: 100, description: '100 Rep' },
        { level: 2, required: 500, description: '500 Rep' },
        { level: 3, required: 2000, description: '2K Rep' },
        { level: 4, required: 5000, description: '5K Rep' },
        { level: 5, required: 10000, description: '10K Rep Master' }
      ]
    },
    community_contributor: {
      name: 'Community Contributor',
      icon: '👥',
      emoji: '👥',
      metric: 'stackoverflow.answer_count',
      thresholds: [
        { level: 1, required: 5, description: '5 Answers' },
        { level: 2, required: 20, description: '20 Answers' },
        { level: 3, required: 50, description: '50 Answers' },
        { level: 4, required: 100, description: '100 Answers' },
        { level: 5, required: 200, description: '200+ Answers Community Hero' }
      ]
    },
    linkedin_fortress: {
      name: 'LinkedIn Fortress',
      icon: '🔗',
      emoji: '🔗',
      metric: 'social.linkedin_connections',
      thresholds: [
        { level: 1, required: 50, description: '50 Connections' },
        { level: 2, required: 200, description: '200 Connections' },
        { level: 3, required: 500, description: '500 Connections' },
        { level: 4, required: 1000, description: '1K Connections' },
        { level: 5, required: 2000, description: '2K+ Network Master' }
      ]
    }
  };

  /**
   * Calculate building levels based on developer metrics
   */
  static calculateBuildingLevels(developer) {
    try {
      const buildings = {};

      // Make sure developer and metrics exist
      if (!developer || !developer.metrics) {
        console.warn('⚠️ Developer or metrics missing, returning default buildings');
        return {
          buildings: {},
          cityLevel: 'Village',
          prosperity: 0,
          population: 0
        };
      }

      Object.entries(this.BUILDING_THRESHOLDS).forEach(([key, building]) => {
        try {
          // Get metric value from developer
          const metricParts = building.metric.split('.');
          let metricValue = developer.metrics;
          
          for (const part of metricParts) {
            metricValue = metricValue[part] || 0;
          }

          // Find current level
          let currentLevel = 0;
          let nextLevel = null;
          let progressToNext = 0;

          for (const threshold of building.thresholds) {
            if (metricValue >= threshold.required) {
              currentLevel = threshold.level;
            } else if (nextLevel === null) {
              nextLevel = threshold;
              const prevRequired = building.thresholds[threshold.level - 2]?.required || 0;
              const progressRange = threshold.required - prevRequired;
              const currentProgress = metricValue - prevRequired;
              progressToNext = Math.round((currentProgress / progressRange) * 100);
            }
          }

          buildings[key] = {
            name: building.name,
            icon: building.emoji,
            level: currentLevel,
            metric: metricValue,
            nextLevel: nextLevel ? nextLevel.level : currentLevel,
            nextRequired: nextLevel?.required || null,
            nextDescription: nextLevel?.description || 'Max Level',
            progressToNext: Math.min(progressToNext, 100),
            unlocked: currentLevel > 0
          };
        } catch (error) {
          console.warn(`⚠️ Error processing building ${key}:`, error.message);
          buildings[key] = {
            name: building.name,
            icon: building.emoji,
            level: 0,
            metric: 0,
            nextLevel: 1,
            nextRequired: building.thresholds[0]?.required || 0,
            nextDescription: building.thresholds[0]?.description || 'Locked',
            progressToNext: 0,
            unlocked: false
          };
        }
      });

      // Calculate city metrics
      const cityLevel = this.calculateCityLevel(buildings);
      const prosperity = this.calculateProsperity(developer, buildings);
      const population = this.calculatePopulation(developer, buildings);

      return {
        buildings,
        cityLevel,
        prosperity,
        population
      };
    } catch (error) {
      console.error('❌ Error in calculateBuildingLevels:', error);
      return {
        buildings: {},
        cityLevel: 'Village',
        prosperity: 0,
        population: 0
      };
    }
  }

  /**
   * Get city level based on all building levels
   */
  static calculateCityLevel(buildings) {
    const totalLevels = Object.values(buildings).reduce((sum, b) => sum + b.level, 0);
    
    if (totalLevels >= 30) return 'Tech Metropolis';
    if (totalLevels >= 20) return 'City';
    if (totalLevels >= 10) return 'Town';
    return 'Village';
  }

  /**
   * Calculate prosperity score (0-100)
   */
  static calculateProsperity(developer, buildings) {
    try {
      const devScore = developer.devScore || 0;
      const baseScore = Math.min(devScore / 100, 100);
      const buildingBonus = (Object.values(buildings).reduce((sum, b) => sum + b.level, 0) / 30) * 30;
      const qualityScore = developer.quality_score || 0;
      const metricBonus = Math.min((qualityScore / 100) * 30, 30);
      
      return Math.round(baseScore + buildingBonus + metricBonus);
    } catch (error) {
      console.warn('⚠️ Error calculating prosperity:', error.message);
      return 50; // Default middle value
    }
  }

  /**
   * Calculate population based on metrics
   */
  static calculatePopulation(developer, buildings) {
    try {
      const metrics = developer.metrics || {};
      const github = metrics.github || {};
      const leetcode = metrics.leetcode || {};
      
      const githubScore = (github.followers || 0) * 10;
      const leetcodeScore = (leetcode.solved || 0) * 5;
      const buildingBonus = Object.values(buildings).reduce((sum, b) => sum + (b.level * 1000), 0);
      
      return Math.round(githubScore + leetcodeScore + buildingBonus);
    } catch (error) {
      console.warn('⚠️ Error calculating population:', error.message);
      return 1000; // Default value
    }
  }

  /**
   * Update developer city with upgraded buildings
   */
  static async updateDeveloperCity(developerId) {
    try {
      const developer = await Developer.findById(developerId);
      if (!developer) {
        console.error('Developer not found:', developerId);
        return null;
      }

      // Calculate building levels
      const buildings = this.calculateBuildingLevels(developer);
      
      // Calculate city metrics
      const cityLevel = this.calculateCityLevel(buildings);
      const prosperity = this.calculateProsperity(developer, buildings);
      const population = this.calculatePopulation(developer, buildings);

      // Update developer document
      developer.buildings = buildings;
      developer.cityLevel = cityLevel;
      developer.prosperity = prosperity;
      developer.population = population;
      developer.lastBuildingUpdate = new Date();
      
      await developer.save();

      console.log(`✨ Updated ${developer.github_username || 'Developer'}'s city:`);
      console.log(`  📈 City Level: ${cityLevel}`);
      console.log(`  🏘️ Buildings: ${Object.values(buildings).filter(b => b.unlocked).length}/8 unlocked`);
      console.log(`  🌟 Prosperity: ${prosperity}%`);
      console.log(`  👥 Population: ${population}`);

      return developer;
    } catch (error) {
      console.error('Error updating developer city:', error);
      return null;
    }
  }

  /**
   * Get all buildings for a developer
   */
  static async getBuildings(developerId) {
    try {
      const developer = await Developer.findById(developerId);
      if (!developer) return null;

      return this.calculateBuildingLevels(developer);
    } catch (error) {
      console.error('Error getting buildings:', error);
      return null;
    }
  }

  /**
   * Check if a specific building is unlocked
   */
  static isBuildingUnlocked(buildings, buildingKey) {
    return buildings[buildingKey]?.unlocked || false;
  }

  /**
   * Get next achievement for a building
   */
  static getNextAchievement(buildingKey, currentLevel) {
    const building = this.BUILDING_THRESHOLDS[buildingKey];
    if (!building) return null;

    const nextThreshold = building.thresholds.find(t => t.level === currentLevel + 1);
    return nextThreshold || null;
  }
}

module.exports = BuildingUpgradeService;
