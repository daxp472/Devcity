const City = require('../models/Achievement');
const Developer = require('../models/Developer');
const User = require('../models/User');

// Create a city for a user
exports.createCity = async (req, res) => {
  try {
    const userId = req.user.id;
    const { cityName } = req.body;

    if (!cityName) {
      return res.status(400).json({ error: 'City name is required' });
    }

    const existingCity = await City.findOne({ userId });
    if (existingCity) {
      return res.status(400).json({ error: 'User already has a city' });
    }

    const city = new City({
      userId,
      cityName,
      level: 1,
      cityType: 'Village',
      achievements: []
    });

    await city.save();
    res.status(201).json(city);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get user's city
exports.getUserCity = async (req, res) => {
  try {
    const userId = req.user.id;
    const city = await City.findOne({ userId }).populate('userId', 'username email');

    if (!city) {
      return res.status(404).json({ error: 'City not found' });
    }

    res.json(city);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Search developers by username and return their latest successful developer profile
exports.getCityByUsername = async (req, res) => {
  try {
    const { username } = req.params;

    // Find matching users (partial, case-insensitive)
    const users = await User.find({ username: { $regex: username, $options: 'i' } }).limit(50).lean();

    if (!users || users.length === 0) {
      return res.json([]);
    }

    // For each user, find their latest successful Developer profile
    const results = await Promise.all(users.map(async (user) => {
      const dev = await Developer.findOne({ userId: user._id, analysisStatus: 'completed' })
        .sort({ lastAnalysis: -1, updatedAt: -1 })
        .select('-github_token')
        .lean();

      if (!dev) return null;

      return {
        _id: dev._id,
        cityName: dev.profile?.fullName ? `${dev.profile.fullName}'s City` : `${user.username}'s City`,
        userId: { _id: user._id, username: user.username },
        cityType: dev.cityLevel || 'Village',
        level: dev.level || dev.cityLevel || 1,
        devScore: dev.devScore || 0,
        prosperity: dev.prosperity || 0,
        population: dev.population || 0,
        buildings: dev.buildings || {},
        lastAnalysis: dev.lastAnalysis,
        updatedAt: dev.updatedAt,
        createdAt: dev.createdAt || dev.updatedAt
      };
    }));

    // Filter out users without a successful developer profile
    const filtered = results.filter(Boolean);

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all cities (world exploration)
exports.getAllCities = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const sortBy = req.query.sortBy || 'devScore';
    const skip = (page - 1) * limit;

    const sortOptions = {};
    if (sortBy === 'devScore') {
      sortOptions.devScore = -1;
    } else if (sortBy === 'level') {
      sortOptions.level = -1;
    } else if (sortBy === 'recent') {
      sortOptions.createdAt = -1;
    }

    const cities = await City.find()
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .populate('userId', 'username email');

    const total = await City.countDocuments();

    res.json({
      cities,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update city based on developer metrics
exports.updateCityMetrics = async (req, res) => {
  try {
    const userId = req.user.id;
    const { devScore, level, metrics } = req.body;

    let city = await City.findOne({ userId });
    if (!city) {
      return res.status(404).json({ error: 'City not found' });
    }

    city.devScore = devScore;
    city.level = level;

    // Calculate city type
    city.calculateCityType();

    // Calculate achievements
    city.calculateAchievements(metrics);

    // Calculate prosperity (0-100 based on metrics)
    const totalScore = (metrics.github?.stars || 0) + 
                      (metrics.leetcode?.totalSolved || 0) * 2 + 
                      (metrics.x?.followers || 0);
    city.prosperity = Math.min(100, Math.floor(totalScore / 10));

    // Calculate population (fake metric based on followers)
    city.population = (metrics.github?.followers || 0) * 10 + 
                     (metrics.leetcode?.totalSolved || 0) * 5;

    await city.save();
    res.json(city);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get leaderboard
exports.getLeaderboard = async (req, res) => {
  try {
    const period = req.query.period || 'all';
    const limit = parseInt(req.query.limit) || 100;

    let filter = {};
    if (period === 'month') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      filter.updatedAt = { $gte: monthAgo };
    } else if (period === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      filter.updatedAt = { $gte: weekAgo };
    }

    const leaderboard = await City.find(filter)
      .sort({ devScore: -1 })
      .limit(limit)
      .populate('userId', 'username email');

    const ranked = leaderboard.map((city, index) => ({
      rank: index + 1,
      ...city.toObject()
    }));

    res.json(ranked);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get city statistics
exports.getCityStats = async (req, res) => {
  try {
    const totalCities = await City.countDocuments();
    const avgDevScore = await City.aggregate([
      { $group: { _id: null, avg: { $avg: '$devScore' } } }
    ]);
    const avgLevel = await City.aggregate([
      { $group: { _id: null, avg: { $avg: '$level' } } }
    ]);

    const cityTypeCounts = await City.aggregate([
      { $group: { _id: '$cityType', count: { $sum: 1 } } }
    ]);

    res.json({
      totalCities,
      averageDevScore: avgDevScore[0]?.avg || 0,
      averageLevel: avgLevel[0]?.avg || 0,
      cityTypeCounts: cityTypeCounts.reduce((acc, ct) => ({
        ...acc,
        [ct._id]: ct.count
      }), {})
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get developers by skill/platform
exports.getDevelopersBySkill = async (req, res) => {
  try {
    const { skill, page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const validSkills = ['github', 'leetcode', 'hackerrank', 'stackoverflow', 'x', 'linkedin'];
    if (!skill || !validSkills.includes(skill)) {
      return res.status(400).json({
        success: false,
        error: `Invalid skill. Must be one of: ${validSkills.join(', ')}`
      });
    }

    // Find developers with this skill
    const query = {};
    query[`${skill}_username`] = { $exists: true, $ne: null, $ne: '' };

    const developers = await Developer.find(query)
      .sort({ devScore: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-github_token')
      .lean();

    const total = await Developer.countDocuments(query);

    res.json({
      success: true,
      skill,
      count: developers.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      developers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Get explore page data (featured, trending, etc.)
exports.getExplorePage = async (req, res) => {
  try {
    // Top developers this month
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    const topDevelopersCurrent = await Developer.find({
      updatedAt: { $gte: monthAgo }
    })
      .sort({ devScore: -1 })
      .limit(10)
      .select('-github_token')
      .lean();

    // Top developers overall
    const topDevelopersAll = await Developer.find()
      .sort({ devScore: -1 })
      .limit(10)
      .select('-github_token')
      .lean();

    // Developers by level distribution
    const levelDistribution = await Developer.aggregate([
      {
        $group: {
          _id: '$developer_level',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Platform usage stats
    const platformStats = await Developer.aggregate([
      {
        $facet: {
          github: [
            { $match: { github_username: { $exists: true, $ne: null, $ne: '' } } },
            { $count: 'count' }
          ],
          leetcode: [
            { $match: { leetcode_username: { $exists: true, $ne: null, $ne: '' } } },
            { $count: 'count' }
          ],
          hackerrank: [
            { $match: { hackerrank_username: { $exists: true, $ne: null, $ne: '' } } },
            { $count: 'count' }
          ],
          stackoverflow: [
            { $match: { stackoverflow_username: { $exists: true, $ne: null, $ne: '' } } },
            { $count: 'count' }
          ],
          x: [
            { $match: { x_username: { $exists: true, $ne: null, $ne: '' } } },
            { $count: 'count' }
          ],
          linkedin: [
            { $match: { linkedin_username: { $exists: true, $ne: null, $ne: '' } } },
            { $count: 'count' }
          ]
        }
      }
    ]);

    const totalDevelopers = await Developer.countDocuments();

    res.json({
      success: true,
      totalDevelopers,
      topDevelopersCurrent,
      topDevelopersAll,
      levelDistribution,
      platformStats: {
        github: platformStats[0]?.github[0]?.count || 0,
        leetcode: platformStats[0]?.leetcode[0]?.count || 0,
        hackerrank: platformStats[0]?.hackerrank[0]?.count || 0,
        stackoverflow: platformStats[0]?.stackoverflow[0]?.count || 0,
        x: platformStats[0]?.x[0]?.count || 0,
        linkedin: platformStats[0]?.linkedin[0]?.count || 0
      }
    });
  } catch (error) {
    console.error('Explore page error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
