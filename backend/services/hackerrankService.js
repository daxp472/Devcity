/**
 * HackerRank Service
 * Fetches user statistics from HackerRank API
 * Includes solved problems, badges, and ranking
 */

const axios = require('axios');

class HackerRankService {
  /**
   * Get HackerRank user statistics
   * HackerRank doesn't have a public free API, so we scrape basic data
   * or use the unofficial API endpoints
   */
  static async getUserStats(username) {
    try {
      console.log(`🎯 Fetching HackerRank data for ${username}...`);

      const stats = {
        solved: 0,
        score: 0,
        badges: 0,
        ranking: 0,
        certifications: 0
      };

      try {
        // Try HackerRank's unofficial API endpoint
        const response = await axios.get(
          `https://www.hackerrank.com/rest/hackers/${username}/profile`,
          {
            timeout: 5000,
            headers: {
              'User-Agent': 'Mozilla/5.0'
            }
          }
        );

        if (response.data && response.data.hacker) {
          const data = response.data.hacker;
          stats.solved = data.solved_challenge_count || 0;
          stats.score = data.score || 0;
          stats.badges = data.badges ? Object.keys(data.badges).length : 0;
          stats.ranking = data.rank || 0;
          stats.certifications = data.certifications ? data.certifications.length : 0;

          console.log(`✅ HackerRank points: ${stats.solved * 5 + stats.score * 0.1}`);
          console.log(`   - Problems solved: ${stats.solved}`);
          console.log(`   - Score: ${stats.score}`);
          console.log(`   - Badges: ${stats.badges}`);
          console.log(`   - Certifications: ${stats.certifications}`);
        }
      } catch (error) {
        console.log(`⚠️ HackerRank API failed: ${error.message}`);
        console.log(`   → Returning safe defaults (0)`);
      }

      return stats;
    } catch (error) {
      console.error('❌ HackerRank service error:', error.message);
      return {
        solved: 0,
        score: 0,
        badges: 0,
        ranking: 0,
        certifications: 0
      };
    }
  }

  /**
   * Calculate HackerRank points for scoring
   */
  static calculatePoints(stats) {
    return (
      (stats.solved * 5) +           // Each problem: 5 points
      (stats.score * 0.1) +          // Direct score: 0.1 points per unit
      (stats.badges * 2) +           // Each badge: 2 points
      (stats.certifications * 10)    // Each cert: 10 points (major!)
    );
  }
}

module.exports = HackerRankService;
