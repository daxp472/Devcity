const Developer = require('../models/Developer');

class LeaderboardService {
  /**
   * Get top developers leaderboard (top 500)
   */
  static async getTopDevelopers(limit = 500, page = 1) {
    try {
      const skip = (page - 1) * limit;

      // Get top developers sorted by devScore
      const topDevelopers = await Developer.find()
        .select('-_id username devScore developer_level quality_score cityLevel prosperity population buildings metrics')
        .sort({ devScore: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      // Add rank to each developer
      const rankedDevelopers = topDevelopers.map((dev, index) => ({
        ...dev,
        rank: skip + index + 1,
        badge: this.getRankBadge(skip + index + 1),
        percentile: this.calculatePercentile(index, limit)
      }));

      // Get total count
      const totalDevelopers = await Developer.countDocuments();

      return {
        leaderboard: rankedDevelopers,
        pagination: {
          page,
          limit,
          total: totalDevelopers,
          pages: Math.ceil(totalDevelopers / limit),
          hasMore: skip + limit < totalDevelopers
        }
      };
    } catch (error) {
      console.error('Leaderboard error:', error);
      throw error;
    }
  }

  /**
   * Get developer's rank and position
   */
  static async getDeveloperRank(devScore) {
    try {
      const higherScores = await Developer.countDocuments({
        devScore: { $gt: devScore }
      });

      const totalDevelopers = await Developer.countDocuments();
      const rank = higherScores + 1;
      const percentile = Math.round((1 - higherScores / totalDevelopers) * 100);

      return {
        rank,
        totalDevelopers,
        percentile,
        badge: this.getRankBadge(rank),
        inTopPercent: rank <= 500
      };
    } catch (error) {
      console.error('Rank calculation error:', error);
      return null;
    }
  }

  /**
   * Get leaderboard by category
   */
  static async getLeaderboardByCategory(category, limit = 50, page = 1) {
    try {
      const skip = (page - 1) * limit;

      let query = {};
      let sortBy = { devScore: -1 };

      switch (category) {
        case 'quality':
          sortBy = { quality_score: -1 };
          query = { quality_score: { $gt: 0 } };
          break;
        case 'active':
          // Analyzed recently
          query = { lastAnalyzed: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } };
          sortBy = { lastAnalyzed: -1 };
          break;
        case 'city_level':
          sortBy = { cityLevel: -1, devScore: -1 };
          break;
        case 'contributors':
          // High PR count
          query = { 'metrics.github.pull_requests': { $gt: 0 } };
          sortBy = { 'metrics.github.pull_requests': -1 };
          break;
        default:
          sortBy = { devScore: -1 };
      }

      const developers = await Developer.find(query)
        .select('-_id username devScore developer_level quality_score cityLevel prosperity buildings metrics')
        .sort(sortBy)
        .skip(skip)
        .limit(limit)
        .lean();

      const rankedDevelopers = developers.map((dev, index) => ({
        ...dev,
        rank: skip + index + 1,
        badge: this.getRankBadge(skip + index + 1)
      }));

      const totalCount = await Developer.countDocuments(query);

      return {
        category,
        leaderboard: rankedDevelopers,
        pagination: {
          page,
          limit,
          total: totalCount,
          pages: Math.ceil(totalCount / limit)
        }
      };
    } catch (error) {
      console.error('Category leaderboard error:', error);
      throw error;
    }
  }

  /**
   * Get rank badge/medal
   */
  static getRankBadge(rank) {
    if (rank === 1) return '🥇 #1 Rank - Legendary Coder';
    if (rank <= 10) return '🥇 Top 10 - Exceptional Talent';
    if (rank <= 50) return '🥈 Top 50 - Elite Developer';
    if (rank <= 100) return '🥉 Top 100 - Expert Level';
    if (rank <= 500) return '⭐ Top 500 - Rising Star';
    return null;
  }

  /**
   * Get trending developers (increased score recently)
   */
  static async getTrendingDevelopers(limit = 20, days = 7) {
    try {
      const dateThreshold = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      const trending = await Developer.find({
        lastAnalyzed: { $gte: dateThreshold }
      })
        .select('-_id username devScore developer_level quality_score cityLevel lastAnalyzed')
        .sort({ devScore: -1, lastAnalyzed: -1 })
        .limit(limit)
        .lean();

      return {
        period: `Last ${days} days`,
        developers: trending.map((dev, index) => ({
          ...dev,
          rank: index + 1,
          trend: '📈 Rising'
        }))
      };
    } catch (error) {
      console.error('Trending error:', error);
      throw error;
    }
  }

  /**
   * Search leaderboard
   */
  static async searchLeaderboard(query) {
    try {
      const results = await Developer.find({
        $or: [
          { username: { $regex: query, $options: 'i' } },
          { github_username: { $regex: query, $options: 'i' } }
        ]
      })
        .select('-_id username devScore developer_level quality_score cityLevel')
        .limit(20)
        .lean();

      // Get rank for each result
      const withRanks = await Promise.all(
        results.map(async (dev) => {
          const rankInfo = await this.getDeveloperRank(dev.devScore);
          return {
            ...dev,
            ...rankInfo
          };
        })
      );

      return withRanks;
    } catch (error) {
      console.error('Search error:', error);
      throw error;
    }
  }

  /**
   * Get statistics
   */
  static async getLeaderboardStats() {
    try {
      const total = await Developer.countDocuments();
      const topDevelopers = await Developer.find()
        .select('devScore')
        .sort({ devScore: -1 })
        .limit(500)
        .lean();

      const avgScore = topDevelopers.reduce((sum, dev) => sum + dev.devScore, 0) / topDevelopers.length;
      const maxScore = topDevelopers[0]?.devScore || 0;
      const minScore = topDevelopers[topDevelopers.length - 1]?.devScore || 0;

      return {
        total_developers: total,
        top_500: topDevelopers.length,
        avg_score_top_500: Math.round(avgScore),
        max_score: maxScore,
        min_score_top_500: minScore,
        score_range: maxScore - minScore
      };
    } catch (error) {
      console.error('Stats error:', error);
      throw error;
    }
  }

  /**
   * Calculate percentile (0-100)
   */
  static calculatePercentile(index, limit) {
    return Math.max(0, Math.round((1 - index / limit) * 100));
  }
}

module.exports = LeaderboardService;
