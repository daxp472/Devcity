const Developer = require('../models/Developer');
const DeveloperUpdateService = require('../services/developerUpdateService');

class DeveloperController {
  /**
   * Register a new developer or get existing one
   * POST /api/developers/register
   * Body: { github_username, leetcode_username, userId }
   */
  static async register(req, res) {
    try {
      const { github_username, leetcode_username, userId } = req.body;

      // Validate input
      if (!userId) {
        return res.status(400).json({ 
          success: false, 
          error: 'userId is required' 
        });
      }

      if (!github_username && !leetcode_username) {
        return res.status(400).json({ 
          success: false, 
          error: 'At least GitHub or LeetCode username is required' 
        });
      }

      // Check if developer profile already exists
      let developer = await Developer.findOne({ userId });

      if (developer) {
        // Update existing profile
        if (github_username) developer.github_username = github_username;
        if (leetcode_username) developer.leetcode_username = leetcode_username;
        await developer.save();
        
        return res.json({
          success: true,
          message: 'Developer profile updated',
          developer: developer.toObject(),
          isNew: false
        });
      }

      // Create new developer profile
      developer = new Developer({
        userId,
        github_username: github_username || '',
        leetcode_username: leetcode_username || '',
        profile: {
          fullName: '',
          bio: '',
          profilePicture: '',
          location: '',
          website: ''
        }
      });

      await developer.save();

      return res.status(201).json({
        success: true,
        message: 'Developer profile created successfully',
        developer: developer.toObject(),
        isNew: true
      });
    } catch (error) {
      console.error('Registration error:', error);
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Fetch fresh data from GitHub and LeetCode
   * POST /api/developers/:developerId/fetch-data
   */
  static async fetchData(req, res) {
    try {
      const { developerId } = req.params;

      // Validate developerId
      if (!developerId || developerId.length !== 24) {
        return res.status(400).json({
          success: false,
          error: 'Invalid developer ID'
        });
      }

      const result = await DeveloperUpdateService.fetchAndUpdateDeveloper(developerId);

      return res.json({
        success: true,
        message: 'Data fetched and updated successfully',
        data: result
      });
    } catch (error) {
      console.error('Fetch data error:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
        timestamp: new Date()
      });
    }
  }

  /**
   * Get complete developer profile with all stats
   * GET /api/developers/:developerId
   */
  static async getProfile(req, res) {
    try {
      const { developerId } = req.params;

      if (!developerId || developerId.length !== 24) {
        return res.status(400).json({
          success: false,
          error: 'Invalid developer ID'
        });
      }

      const developer = await Developer.findById(developerId)
        .select('-github_token')
        .lean();

      if (!developer) {
        return res.status(404).json({
          success: false,
          error: 'Developer not found'
        });
      }

      // Ensure buildings is proper object
      const buildings = developer.buildings instanceof Map 
        ? Object.fromEntries(developer.buildings)
        : developer.buildings || {};

      return res.json({
        success: true,
        developer: {
          ...developer,
          buildings
        }
      });
    } catch (error) {
      console.error('Get profile error:', error);
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get public developer profile (for viewing public reports)
   * GET /api/developers/:developerId/public
   */
  static async getPublicProfile(req, res) {
    try {
      const { developerId } = req.params;

      if (!developerId || developerId.length !== 24) {
        return res.status(400).json({
          success: false,
          error: 'Invalid developer ID'
        });
      }

      const developer = await Developer.findById(developerId)
        .select('-github_token')
        .lean();

      if (!developer) {
        return res.status(404).json({
          success: false,
          error: 'Developer not found'
        });
      }

      // Ensure buildings is a proper object
      const buildings = developer.buildings instanceof Map 
        ? Object.fromEntries(developer.buildings)
        : developer.buildings || {};

      return res.json({
        success: true,
        developer: {
          ...developer,
          buildings
        }
      });
    } catch (error) {
      console.error('Get public profile error:', error);
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Upgrade a building level
   * POST /api/developers/:developerId/buildings/:buildingKey/upgrade
   * Body: { newLevel }
   */
  static async upgradeBuilding(req, res) {
    try {
      const { developerId, buildingKey } = req.params;
      const { newLevel } = req.body;

      if (!developerId || developerId.length !== 24) {
        return res.status(400).json({
          success: false,
          error: 'Invalid developer ID'
        });
      }

      if (!buildingKey) {
        return res.status(400).json({
          success: false,
          error: 'Building key is required'
        });
      }

      if (typeof newLevel !== 'number' || newLevel < 0) {
        return res.status(400).json({
          success: false,
          error: 'Valid newLevel is required'
        });
      }

      const result = await DeveloperUpdateService.upgradeBuilding(developerId, buildingKey, newLevel);

      return res.json({
        success: true,
        message: 'Building upgraded successfully',
        data: result
      });
    } catch (error) {
      console.error('Building upgrade error:', error);
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get update history for a developer
   * GET /api/developers/:developerId/history?limit=20
   */
  static async getHistory(req, res) {
    try {
      const { developerId } = req.params;
      const limit = Math.min(parseInt(req.query.limit) || 20, 100);

      if (!developerId || developerId.length !== 24) {
        return res.status(400).json({
          success: false,
          error: 'Invalid developer ID'
        });
      }

      const history = await DeveloperUpdateService.getUpdateHistory(developerId, limit);

      return res.json({
        success: true,
        count: history.length,
        history
      });
    } catch (error) {
      console.error('Get history error:', error);
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get building details
   * GET /api/developers/:developerId/buildings
   */
  static async getBuildings(req, res) {
    try {
      const { developerId } = req.params;

      if (!developerId || developerId.length !== 24) {
        return res.status(400).json({
          success: false,
          error: 'Invalid developer ID'
        });
      }

      const developer = await Developer.findById(developerId).select('buildings cityLevel prosperity population');
      
      if (!developer) {
        return res.status(404).json({
          success: false,
          error: 'Developer not found'
        });
      }

      const buildings = developer.buildings instanceof Map 
        ? Object.fromEntries(developer.buildings)
        : developer.buildings;

      return res.json({
        success: true,
        buildings,
        cityLevel: developer.cityLevel,
        prosperity: developer.prosperity,
        population: developer.population
      });
    } catch (error) {
      console.error('Get buildings error:', error);
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Update profile information
   * PUT /api/developers/:developerId/profile
   * Body: { fullName, bio, location, website }
   */
  static async updateProfile(req, res) {
    try {
      const { developerId } = req.params;
      const { fullName, bio, location, website } = req.body;

      if (!developerId || developerId.length !== 24) {
        return res.status(400).json({
          success: false,
          error: 'Invalid developer ID'
        });
      }

      const developer = await Developer.findById(developerId);
      if (!developer) {
        return res.status(404).json({
          success: false,
          error: 'Developer not found'
        });
      }

      if (fullName) developer.profile.fullName = fullName;
      if (bio) developer.profile.bio = bio;
      if (location) developer.profile.location = location;
      if (website) developer.profile.website = website;

      await developer.save();

      return res.json({
        success: true,
        message: 'Profile updated successfully',
        profile: developer.profile
      });
    } catch (error) {
      console.error('Update profile error:', error);
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get developer stats summary
   * GET /api/developers/:developerId/stats
   */
  static async getStats(req, res) {
    try {
      const { developerId } = req.params;

      if (!developerId || developerId.length !== 24) {
        return res.status(400).json({
          success: false,
          error: 'Invalid developer ID'
        });
      }

      const developer = await Developer.findById(developerId)
        .select('devScore developer_level quality_score metrics lastAnalysis dataFetchStatus');

      if (!developer) {
        return res.status(404).json({
          success: false,
          error: 'Developer not found'
        });
      }

      return res.json({
        success: true,
        stats: {
          devScore: developer.devScore,
          developer_level: developer.developer_level,
          quality_score: developer.quality_score,
          metrics: developer.metrics,
          lastAnalysis: developer.lastAnalysis,
          dataFetchStatus: developer.dataFetchStatus
        }
      });
    } catch (error) {
      console.error('Get stats error:', error);
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Check if data is fresh (needs update)
   * GET /api/developers/:developerId/data-status
   */
  static async checkDataStatus(req, res) {
    try {
      const { developerId } = req.params;

      if (!developerId || developerId.length !== 24) {
        return res.status(400).json({
          success: false,
          error: 'Invalid developer ID'
        });
      }

      const developer = await Developer.findById(developerId)
        .select('lastAnalysis analysisStatus dataFetchStatus');

      if (!developer) {
        return res.status(404).json({
          success: false,
          error: 'Developer not found'
        });
      }

      const isFresh = DeveloperUpdateService.isDataFresh(developer, 24);

      return res.json({
        success: true,
        isFresh,
        lastAnalysis: developer.lastAnalysis,
        analysisStatus: developer.analysisStatus,
        dataFetchStatus: developer.dataFetchStatus
      });
    } catch (error) {
      console.error('Check data status error:', error);
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Link developer profile (same as register)
   * POST /api/developers/link
   */
  static async linkDeveloperProfile(req, res) {
    try {
      const { github_username, leetcode_username, x_username, linkedin_username, hackerrank_username, stackoverflow_username } = req.body;
      const userId = req.user.id; // Get userId from auth middleware

      // Validate input
      if (!github_username && !leetcode_username && !x_username && !linkedin_username && !hackerrank_username && !stackoverflow_username) {
        return res.status(400).json({
          success: false,
          error: 'At least one username is required'
        });
      }

      // Check if developer profile already exists
      let developer = await Developer.findOne({ userId });

      if (developer) {
        // CHECK 30-DAY COOLDOWN
        if (developer.canEditAgainAt && new Date() < new Date(developer.canEditAgainAt)) {
          const daysRemaining = Math.ceil((new Date(developer.canEditAgainAt) - new Date()) / (1000 * 60 * 60 * 24));
          return res.status(403).json({
            success: false,
            error: `Profile edit locked. You can edit again in ${daysRemaining} day(s)`,
            canEditAgainAt: developer.canEditAgainAt,
            daysRemaining
          });
        }

        // Update existing profile
        if (github_username) developer.github_username = github_username;
        if (leetcode_username) developer.leetcode_username = leetcode_username;
        if (x_username) developer.x_username = x_username;
        if (linkedin_username) developer.linkedin_username = linkedin_username;
        if (hackerrank_username) developer.hackerrank_username = hackerrank_username;
        if (stackoverflow_username) developer.stackoverflow_username = stackoverflow_username;
        
        // SET 30-DAY COOLDOWN
        const now = new Date();
        developer.lastEditedAt = now;
        developer.canEditAgainAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        
        await developer.save();

        return res.json({
          success: true,
          message: 'Developer profile updated. You can edit again in 30 days',
          developer: developer.toObject(),
          isNew: false,
          canEditAgainAt: developer.canEditAgainAt
        });
      }

      // Create new developer profile
      developer = new Developer({
        userId,
        github_username: github_username || '',
        leetcode_username: leetcode_username || '',
        x_username: x_username || '',
        linkedin_username: linkedin_username || '',
        hackerrank_username: hackerrank_username || '',
        stackoverflow_username: stackoverflow_username || '',
        profile: {
          fullName: '',
          bio: '',
          profilePicture: '',
          location: '',
          website: ''
        }
      });

      // SET 30-DAY COOLDOWN FOR NEW PROFILES TOO
      const now = new Date();
      developer.lastEditedAt = now;
      developer.canEditAgainAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

      await developer.save();

      return res.status(201).json({
        success: true,
        message: 'Developer profile created successfully. You can edit again in 30 days',
        developer: developer.toObject(),
        isNew: true,
        canEditAgainAt: developer.canEditAgainAt
      });
    } catch (error) {
      console.error('Link developer error:', error);
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get all developers for current user
   * GET /api/developers
   */
  static async getDevelopersList(req, res) {
    try {
      const userId = req.user.id; // Get userId from auth middleware

      const developers = await Developer.find({ userId })
        .select('-github_token')
        .lean()
        .sort({ createdAt: -1 });

      // Ensure buildings are proper objects for each developer
      const formattedDevelopers = developers.map(dev => ({
        ...dev,
        buildings: dev.buildings instanceof Map 
          ? Object.fromEntries(dev.buildings)
          : dev.buildings || {}
      }));

      return res.json({
        success: true,
        count: formattedDevelopers.length,
        developers: formattedDevelopers
      });
    } catch (error) {
      console.error('Get developers list error:', error);
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Analyze developer profile - fetch data from GitHub and LeetCode APIs
   * POST /api/developers/:developerId/analyze
   */
  static async analyze(req, res) {
    try {
      const { developerId } = req.params;

      if (!developerId || developerId.length !== 24) {
        return res.status(400).json({
          success: false,
          error: 'Invalid developer ID'
        });
      }

      // Find developer
      const developer = await Developer.findById(developerId);

      if (!developer) {
        return res.status(404).json({
          success: false,
          error: 'Developer not found'
        });
      }

      // Update analysis status
      developer.analysisStatus = 'analyzing';
      await developer.save();

      // Import services
      const GitHubService = require('../services/githubService');
      const LeetCodeService = require('../services/leetcodeService');
      const HackerRankService = require('../services/hackerrankService');
      const StackOverflowService = require('../services/stackoverflowService');

      try {
        // Fetch GitHub data
        if (developer.github_username && developer.github_username.trim() !== '') {
          try {
            const gitHubProfile = await GitHubService.getUserProfile(developer.github_username);
            const gitHubRepos = await GitHubService.getUserRepos(developer.github_username);
            
            // Calculate stats
            let totalStars = 0, totalForks = 0, totalWatchers = 0;
            gitHubRepos.forEach(repo => {
              totalStars += repo.stargazers_count || 0;
              totalForks += repo.forks_count || 0;
            });

            developer.metrics.github = {
              repos: gitHubProfile.public_repos || 0,
              followers: gitHubProfile.followers || 0,
              stars: totalStars,
              forks: totalForks,
              contributions: gitHubProfile.public_gists || 0,
              commits: gitHubRepos.length,
              pull_requests: 0,
              languages: gitHubRepos.filter(r => r.language).length || 0,
              quality_score: Math.min(100, (gitHubProfile.followers || 0) * 2 + (totalStars || 0))
            };

            developer.dataFetchStatus.github.success = true;
            developer.dataFetchStatus.github.lastFetch = new Date();
            console.log('✅ GitHub data fetched successfully for:', developer.github_username);
          } catch (error) {
            console.error('❌ GitHub fetch error:', error.message);
            developer.dataFetchStatus.github.lastError = error.message;
            developer.dataFetchStatus.github.success = false;
          }
        }

        // Fetch LeetCode data
        if (developer.leetcode_username && developer.leetcode_username.trim() !== '') {
          try {
            const leetCodeStats = await LeetCodeService.getUserStats(developer.leetcode_username);
            
            developer.metrics.leetcode = {
              solved: leetCodeStats.solved || 0,
              easySolved: leetCodeStats.easy || 0,
              mediumSolved: leetCodeStats.medium || 0,
              hardSolved: leetCodeStats.hard || 0,
              ranking: leetCodeStats.rating || 0,
              reputation: 0,
              acceptance_rate: leetCodeStats.acceptance_rate || 0
            };

            developer.dataFetchStatus.leetcode.success = true;
            developer.dataFetchStatus.leetcode.lastFetch = new Date();
            console.log('✅ LeetCode data fetched successfully for:', developer.leetcode_username);
          } catch (error) {
            console.error('❌ LeetCode fetch error:', error.message);
            developer.dataFetchStatus.leetcode.lastError = error.message;
            developer.dataFetchStatus.leetcode.success = false;
          }
        }

        // Calculate devScore based on fetched data
        developer.devScore = calculateDevScore(developer.metrics);
        developer.quality_score = calculateQualityScore(developer.metrics);

        // Update building levels using BuildingUpgradeService
        try {
          const BuildingUpgradeService = require('../services/buildingUpgradeService');
          const buildingUpdate = BuildingUpgradeService.calculateBuildingLevels(developer);
          // assign plain object so Mongoose persists subdocuments correctly
          developer.buildings = buildingUpdate.buildings || {};
          developer.cityLevel = buildingUpdate.cityLevel || developer.cityLevel;
          developer.prosperity = buildingUpdate.prosperity || developer.prosperity;
          developer.population = buildingUpdate.population || developer.population;
          developer.lastBuildingUpdate = new Date();
        } catch (buildErr) {
          console.error('Building update error:', buildErr.message || buildErr);
        }

        // Update analysis status to completed
        developer.analysisStatus = 'completed';
        developer.lastAnalysis = new Date();

      } catch (fetchError) {
        console.error('Error during analysis:', fetchError);
        developer.analysisStatus = 'failed';
      }

      await developer.save();

      return res.json({
        success: true,
        message: 'Analysis completed successfully',
        developer: developer.toObject(),
        analysisStatus: developer.analysisStatus,
        metrics: developer.metrics
      });
    } catch (error) {
      console.error('Analysis error:', error);
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Update a single platform username with 30-day cooldown
   * PUT /api/developers/:developerId/update-platform
   * Body: { platform, username }
   * Platforms: github, leetcode, x, linkedin, hackerrank, stackoverflow
   */
  static async updatePlatformUsername(req, res) {
    try {
      const { developerId } = req.params;
      const { platform, username } = req.body;
      const userId = req.user?.id;

      // Validation
      if (!platform || !username) {
        return res.status(400).json({
          success: false,
          error: 'Platform and username are required'
        });
      }

      const validPlatforms = ['github', 'leetcode', 'x', 'linkedin', 'hackerrank', 'stackoverflow'];
      if (!validPlatforms.includes(platform)) {
        return res.status(400).json({
          success: false,
          error: `Invalid platform. Must be one of: ${validPlatforms.join(', ')}`
        });
      }

      // Find developer
      const developer = await Developer.findById(developerId);
      if (!developer) {
        return res.status(404).json({
          success: false,
          error: 'Developer not found'
        });
      }

      // Check ownership
      if (userId && developer.userId !== userId) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to update this profile'
        });
      }

      // CHECK 30-DAY COOLDOWN
      if (developer.canEditAgainAt && new Date() < new Date(developer.canEditAgainAt)) {
        const daysRemaining = Math.ceil((new Date(developer.canEditAgainAt) - new Date()) / (1000 * 60 * 60 * 24));
        return res.status(403).json({
          success: false,
          error: `Profile locked. You can edit again in ${daysRemaining} day(s)`,
          canEditAgainAt: developer.canEditAgainAt,
          daysRemaining
        });
      }

      // Update the platform
      const platformField = `${platform}_username`;
      developer[platformField] = username;

      // SET 30-DAY COOLDOWN
      const now = new Date();
      developer.lastEditedAt = now;
      developer.canEditAgainAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

      await developer.save();

      return res.json({
        success: true,
        message: `${platform} username updated successfully. You can edit again in 30 days`,
        platform,
        developer: developer.toObject(),
        canEditAgainAt: developer.canEditAgainAt
      });
    } catch (error) {
      console.error('Update platform error:', error);
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Delete a developer profile
   * DELETE /api/developers/:developerId
   */
  static async deleteDeveloper(req, res) {
    try {
      const { developerId } = req.params;
      const userId = req.user?.id;

      if (!developerId || developerId.length !== 24) {
        return res.status(400).json({
          success: false,
          error: 'Invalid developer ID'
        });
      }

      const developer = await Developer.findById(developerId);

      if (!developer) {
        return res.status(404).json({
          success: false,
          error: 'Developer not found'
        });
      }

      // Optional: Check if user owns this developer profile
      if (userId && developer.userId !== userId) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to delete this profile'
        });
      }

      await Developer.findByIdAndDelete(developerId);

      return res.json({
        success: true,
        message: 'Developer profile deleted successfully'
      });
    } catch (error) {
      console.error('Delete developer error:', error);
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

/**
 * Helper function to calculate developer score
 */
function calculateDevScore(metrics) {
  if (!metrics) return 0;
  
  let score = 0;
  
  // GitHub contributions
  if (metrics.github) {
    score += (metrics.github.followers || 0) * 2;
    score += (metrics.github.repos || 0) * 5;
    score += (metrics.github.stars || 0) * 3;
    score += (metrics.github.contributions || 0) * 0.1;
  }
  
  // LeetCode problems
  if (metrics.leetcode) {
    score += (metrics.leetcode.solved || 0) * 10;
    score += (metrics.leetcode.easySolved || 0) * 2;
    score += (metrics.leetcode.mediumSolved || 0) * 5;
    score += (metrics.leetcode.hardSolved || 0) * 15;
  }
  
  // HackerRank
  if (metrics.hackerrank) {
    score += (metrics.hackerrank.solved || 0) * 3;
    score += (metrics.hackerrank.badges || 0) * 5;
  }
  
  // Stack Overflow
  if (metrics.stackoverflow) {
    score += (metrics.stackoverflow.reputation || 0) * 0.1;
    score += (metrics.stackoverflow.gold_badges || 0) * 50;
    score += (metrics.stackoverflow.silver_badges || 0) * 10;
  }
  
  return Math.round(score);
}

/**
 * Helper function to calculate quality score
 */
function calculateQualityScore(metrics) {
  if (!metrics) return 0;
  
  let quality = 0;
  let factors = 0;
  
  // Code quality indicators
  if (metrics.github) {
    if (metrics.github.pull_requests > 0) {
      quality += Math.min(metrics.github.pull_requests / 10, 20);
      factors++;
    }
    if (metrics.github.commits > 0) {
      quality += Math.min(metrics.github.commits / 100, 20);
      factors++;
    }
  }
  
  // Problem-solving quality (higher difficulty = higher quality)
  if (metrics.leetcode) {
    if (metrics.leetcode.hardSolved > 0) {
      quality += Math.min(metrics.leetcode.hardSolved * 2, 30);
      factors++;
    }
    if (metrics.leetcode.acceptance_rate) {
      quality += metrics.leetcode.acceptance_rate / 10;
      factors++;
    }
  }
  
  return factors > 0 ? Math.round(quality / factors) : 0;
}

/**
 * GET ALL DEVELOPERS GLOBALLY - For World Map View
 * No authentication required - Public API
 * GET /api/developers/world/all
 * Query params: ?page=1&limit=20&sort=devScore&search=username
 */
DeveloperController.getAllDevelopersForWorld = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const sortBy = req.query.sort || 'devScore';
    const searchQuery = req.query.search || '';
    
    // Build query
    let query = {
      devScore: { $gt: 0 }, // Only developers with at least some score
      cityLevel: { $exists: true }
    };

    if (searchQuery.trim()) {
      query.$or = [
        { github_username: new RegExp(searchQuery, 'i') },
        { leetcode_username: new RegExp(searchQuery, 'i') },
        { 'userId': new RegExp(searchQuery, 'i') }
      ];
    }

    // Count total
    const total = await Developer.countDocuments(query);
    const pages = Math.ceil(total / limit);

    // Fetch developers
    let sortObject = {};
    if (sortBy === 'devScore') sortObject = { devScore: -1 };
    else if (sortBy === 'level') sortObject = { developer_level: -1, devScore: -1 };
    else if (sortBy === 'recent') sortObject = { lastAnalysis: -1 };
    else sortObject = { devScore: -1 };

    const developers = await Developer.find(query)
      .select('-github_token -analysisStatus -n8nCallsUsed')
      .sort(sortObject)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('userId', 'username email')
      .lean();

    // Format response
    const formattedDevelopers = developers.map(dev => ({
      _id: dev._id,
      userId: dev.userId,
      username: dev.userId?.username || dev.github_username,
      github_username: dev.github_username,
      devScore: dev.devScore,
      developer_level: dev.developer_level,
      cityLevel: dev.cityLevel,
      prosperity: dev.prosperity,
      population: dev.population,
      metrics: dev.metrics,
      buildings: dev.buildings instanceof Map ? Object.fromEntries(dev.buildings) : dev.buildings || {},
      lastAnalysis: dev.lastAnalysis
    }));

    return res.json({
      success: true,
      data: formattedDevelopers,
      pagination: {
        page,
        limit,
        total,
        pages,
        hasMore: page < pages
      }
    });
  } catch (error) {
    console.error('Get all developers error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * GET DEVELOPER WORLD DATA - For 3D visualization
 * Includes X,Y position for world visualization
 * GET /api/developers/world/map
 */
DeveloperController.getWorldMapData = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 100, 200);
    
    const developers = await Developer.find({ devScore: { $gt: 0 } })
      .select('_id github_username devScore cityLevel prosperity buildings metrics lastAnalysis userId')
      .sort({ devScore: -1 })
      .limit(limit)
      .populate('userId', 'username')
      .lean();

    // Calculate positions for world view (scatter them around)
    const worldData = developers.map((dev, index) => {
      const angle = (index / developers.length) * Math.PI * 2;
      const radius = 50 + (Math.random() * 50); // Random distance from 50-100
      
      return {
        _id: dev._id,
        username: dev.userId?.username || dev.github_username,
        devScore: dev.devScore,
        cityLevel: dev.cityLevel,
        prosperity: dev.prosperity,
        buildings: dev.buildings instanceof Map ? Object.fromEntries(dev.buildings) : dev.buildings || {},
        x: Math.cos(angle) * radius + 100,
        y: Math.sin(angle) * radius + 100,
        z: Math.random() * 20,
        size: Math.min(dev.devScore / 10, 50)
      };
    });

    return res.json({
      success: true,
      data: worldData,
      total: worldData.length
    });
  } catch (error) {
    console.error('Get world map data error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * SAVE CITY NAME (Base name) for a developer
 * PUT /api/developers/:developerId/city-name
 * Body: { cityName }
 */
DeveloperController.setCityName = async (req, res) => {
  try {
    const { developerId } = req.params;
    const { cityName } = req.body;

    if (!developerId || developerId.length !== 24) {
      return res.status(400).json({
        success: false,
        error: 'Invalid developer ID'
      });
    }

    if (!cityName || cityName.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'City name is required'
      });
    }

    const developer = await Developer.findByIdAndUpdate(
      developerId,
      { cityName: cityName.trim() },
      { new: true }
    ).select('-github_token');

    return res.json({
      success: true,
      message: 'City name updated',
      cityName: developer.cityName,
      developer
    });
  } catch (error) {
    console.error('Set city name error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * UPDATE PLATFORM API KEYS
 * POST /api/developers/:developerId/api-keys
 * Body: { platform, apiKey, accessToken }
 */
DeveloperController.updateApiKey = async (req, res) => {
  try {
    const { developerId } = req.params;
    const { platform, apiKey, accessToken } = req.body;

    if (!developerId || developerId.length !== 24) {
      return res.status(400).json({
        success: false,
        error: 'Invalid developer ID'
      });
    }

    const supportedPlatforms = ['github', 'leetcode', 'hackerrank', 'stackoverflow'];
    if (!supportedPlatforms.includes(platform)) {
      return res.status(400).json({
        success: false,
        error: `Unsupported platform. Supported: ${supportedPlatforms.join(', ')}`
      });
    }

    const developer = await Developer.findById(developerId);
    if (!developer) {
      return res.status(404).json({
        success: false,
        error: 'Developer not found'
      });
    }

    // Store API keys securely (in production, use encryption)
    if (apiKey) {
      developer[`${platform}_token`] = apiKey;
    }
    if (accessToken) {
      developer[`${platform}_access_token`] = accessToken;
    }

    await developer.save();

    return res.json({
      success: true,
      message: `${platform} API key updated`,
      platform
    });
  } catch (error) {
    console.error('Update API key error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * GET GLOBAL STATISTICS
 * GET /api/developers/stats/global
 */
DeveloperController.getGlobalStats = async (req, res) => {
  try {
    const totalDevelopers = await Developer.countDocuments({ devScore: { $gt: 0 } });
    const avgDevScore = await Developer.aggregate([
      { $match: { devScore: { $gt: 0 } } },
      { $group: { _id: null, avg: { $avg: '$devScore' } } }
    ]);

    const cityDistribution = await Developer.aggregate([
      { $match: { devScore: { $gt: 0 } } },
      { $group: { _id: '$cityLevel', count: { $sum: 1 } } }
    ]);

    const levelDistribution = await Developer.aggregate([
      { $match: { devScore: { $gt: 0 } } },
      { $group: { _id: '$developer_level', count: { $sum: 1 } } }
    ]);

    return res.json({
      success: true,
      stats: {
        totalDevelopers,
        averageDevScore: avgDevScore[0]?.avg || 0,
        cityDistribution: Object.fromEntries(cityDistribution.map(c => [c._id, c.count])),
        levelDistribution: Object.fromEntries(levelDistribution.map(l => [l._id, l.count]))
      }
    });
  } catch (error) {
    console.error('Get global stats error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = DeveloperController;
