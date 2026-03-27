const LeaderboardService = require('../services/leaderboardService');

// Get top 500 developers leaderboard
exports.getLeaderboard = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;

    const result = await LeaderboardService.getTopDevelopers(
      parseInt(limit),
      parseInt(page)
    );

    return res.status(200).json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error('Leaderboard error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch leaderboard',
      error: error.message
    });
  }
};

// Get leaderboard by category
exports.getLeaderboardByCategory = async (req, res) => {
  try {
    const { category = 'devscore', page = 1, limit = 50 } = req.query;

    if (!['quality', 'active', 'city_level', 'contributors', 'devscore'].includes(category)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category'
      });
    }

    const result = await LeaderboardService.getLeaderboardByCategory(
      category,
      parseInt(limit),
      parseInt(page)
    );

    return res.status(200).json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error('Category leaderboard error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch category leaderboard',
      error: error.message
    });
  }
};

// Get trending developers
exports.getTrendingDevelopers = async (req, res) => {
  try {
    const { days = 7, limit = 20 } = req.query;

    const result = await LeaderboardService.getTrendingDevelopers(
      parseInt(limit),
      parseInt(days)
    );

    return res.status(200).json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error('Trending error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch trending developers',
      error: error.message
    });
  }
};

// Search leaderboard
exports.searchLeaderboard = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 2 characters'
      });
    }

    const results = await LeaderboardService.searchLeaderboard(q);

    return res.status(200).json({
      success: true,
      query: q,
      results
    });
  } catch (error) {
    console.error('Search error:', error);
    return res.status(500).json({
      success: false,
      message: 'Search failed',
      error: error.message
    });
  }
};

// Get leaderboard statistics
exports.getStats = async (req, res) => {
  try {
    const stats = await LeaderboardService.getLeaderboardStats();

    return res.status(200).json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Stats error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: error.message
    });
  }
};

// Get developer's rank (protected - needs auth)
exports.getMyRank = async (req, res) => {
  try {
    const Developer = require('../models/Developer');
    const userId = req.user.id;

    const developer = await Developer.findOne({ userId });

    if (!developer) {
      return res.status(404).json({
        success: false,
        message: 'Developer profile not found'
      });
    }

    const rankInfo = await LeaderboardService.getDeveloperRank(developer.devScore);

    return res.status(200).json({
      success: true,
      developer: {
        username: developer.username,
        devScore: developer.devScore,
        developer_level: developer.developer_level
      },
      rank: rankInfo
    });
  } catch (error) {
    console.error('Rank error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch rank',
      error: error.message
    });
  }
};
