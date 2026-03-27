/**
 * StackOverflow Service
 * Fetches user statistics from StackOverflow API
 * Uses official StackOverflow API (free tier available)
 */

const axios = require('axios');

class StackOverflowService {
  /**
   * Get StackOverflow user statistics
   * Using official StackOverflow API
   * Free tier allows ~10K requests/day
   */
  static async getUserStats(username) {
    try {
      console.log(`💬 Fetching StackOverflow data for ${username}...`);

      const stats = {
        reputation: 0,
        badges: 0,
        gold_badges: 0,
        silver_badges: 0,
        bronze_badges: 0,
        answer_count: 0,
        question_count: 0
      };

      try {
        // Search for user by name first
        const searchResponse = await axios.get(
          'https://api.stackexchange.com/2.3/users',
          {
            params: {
              inname: username,
              site: 'stackoverflow',
              pagesize: 1,
              sort: 'reputation',
              order: 'desc'
            },
            timeout: 5000
          }
        );

        if (searchResponse.data && searchResponse.data.items && searchResponse.data.items.length > 0) {
          const userId = searchResponse.data.items[0].user_id;

          // Get detailed user stats
          const userResponse = await axios.get(
            `https://api.stackexchange.com/2.3/users/${userId}`,
            {
              params: {
                site: 'stackoverflow',
                pagesize: 1
              },
              timeout: 5000
            }
          );

          if (userResponse.data && userResponse.data.items && userResponse.data.items.length > 0) {
            const userData = userResponse.data.items[0];
            stats.reputation = userData.reputation || 0;
            stats.answer_count = userData.answer_count || 0;
            stats.question_count = userData.question_count || 0;
            stats.badge_counts = userData.badge_counts || {};
            stats.gold_badges = userData.badge_counts?.gold || 0;
            stats.silver_badges = userData.badge_counts?.silver || 0;
            stats.bronze_badges = userData.badge_counts?.bronze || 0;
            stats.badges = stats.gold_badges + stats.silver_badges + stats.bronze_badges;

            console.log(`✅ StackOverflow points: ${this.calculatePoints(stats)}`);
            console.log(`   - Reputation: ${stats.reputation}`);
            console.log(`   - Badges: ${stats.badges} (🥇${stats.gold_badges} 🥈${stats.silver_badges} 🥉${stats.bronze_badges})`);
            console.log(`   - Answers: ${stats.answer_count}`);
            console.log(`   - Questions: ${stats.question_count}`);
          }
        } else {
          console.log(`⚠️ StackOverflow user not found: ${username}`);
        }
      } catch (error) {
        console.log(`⚠️ StackOverflow API error: ${error.message}`);
        console.log(`   → Returning safe defaults (0)`);
      }

      return stats;
    } catch (error) {
      console.error('❌ StackOverflow service error:', error.message);
      return {
        reputation: 0,
        badges: 0,
        gold_badges: 0,
        silver_badges: 0,
        bronze_badges: 0,
        answer_count: 0,
        question_count: 0
      };
    }
  }

  /**
   * Calculate StackOverflow points for scoring
   */
  static calculatePoints(stats) {
    return (
      (stats.reputation / 100) +          // Reputation / 100
      (stats.gold_badges * 10) +          // Gold badge: 10 points (significant!)
      (stats.silver_badges * 5) +         // Silver: 5 points
      (stats.bronze_badges * 2) +         // Bronze: 2 points
      (stats.answer_count * 0.5) +        // Answer count: 0.5 points
      (stats.question_count * 0.3)        // Question count: 0.3 points
    );
  }
}

module.exports = StackOverflowService;
