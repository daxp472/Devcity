const axios = require('axios');

class LeetCodeService {
  /**
   * Fetch LeetCode stats using multiple proven endpoints
   * Priority: 1) Alfa API (most reliable) 2) GraphQL (official) 3) Alternative
   */
  static async getUserStats(username) {
    try {
      // Try Alfa API first (most proven stable endpoint)
      console.log(`📍 Fetching LeetCode data for: ${username} (using Alfa API)...`);
      return await this.getStatsFromAlfaAPI(username);
    } catch (error) {
      console.log(`⚠️ Alfa API failed, trying GraphQL...`);
      try {
        return await this.getStatsFromGraphQL(username);
      } catch (graphqlError) {
        console.log(`⚠️ GraphQL API failed, trying backup API...`);
        try {
          return await this.getStatsFromBackupAPI(username);
        } catch (backupError) {
          console.log(`❌ All LeetCode APIs failed for ${username}`);
          return this.getDefaultStats();
        }
      }
    }
  }

  /**
   * Alfa LeetCode API - Most reliable proven endpoint
   */
  static async getStatsFromAlfaAPI(username) {
    const response = await axios.get(
      `https://alfa-leetcode-api.onrender.com/userProfile/${username}`,
      { 
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    );

    const data = response.data;
    
    if (!data.matchedUser) {
      throw new Error('User not found in Alfa API');
    }

    const stats = data.matchedUser.submitStatsGlobal?.acSubmissionNum || [];
    let easy = 0, medium = 0, hard = 0;

    stats.forEach(item => {
      if (item.difficulty === 'Easy') easy = item.count;
      if (item.difficulty === 'Medium') medium = item.count;
      if (item.difficulty === 'Hard') hard = item.count;
    });

    const acceptRate = data.matchedUser.submitStatsGlobal?.totalSubmissionNum || [];
    let totalAccepted = 0, totalSubmitted = 0;
    acceptRate.forEach(item => {
      if (item.difficulty === 'Total') {
        totalAccepted = item.count || 0;
        totalSubmitted = item.submissions || 1;
      }
    });

    const acceptanceRate = totalSubmitted > 0 ? ((totalAccepted / totalSubmitted) * 100).toFixed(2) : 0;

    console.log(`✅ LeetCode data fetched successfully for: ${username} (Alfa API)`);
    return {
      solved: easy + medium + hard,
      easy,
      medium,
      hard,
      rating: data.matchedUser.profile?.ranking || 0,
      acceptance_rate: parseFloat(acceptanceRate) || 0
    };
  }

  /**
   * Official LeetCode GraphQL with correct query format
   */
  static async getStatsFromGraphQL(username) {
    const query = `
      query getUserProfile($username: String!) {
        matchedUser(username: $username) {
          username
          submitStats {
            acSubmissionNum {
              difficulty
              count
              submissions
            }
            totalSubmissionNum {
              difficulty
              count
              submissions
            }
          }
          profile {
            ranking
            reputation
            realName
          }
        }
      }
    `;

    const response = await axios.post(
      'https://leetcode.com/graphql/',
      {
        query: query,
        variables: { username: username }
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://leetcode.com/',
          'Origin': 'https://leetcode.com',
          'X-Requested-With': 'XMLHttpRequest'
        },
        timeout: 10000
      }
    );

    if (response.data?.errors) {
      throw new Error(`GraphQL Error: ${response.data.errors[0]?.message}`);
    }

    const matchedUser = response.data?.data?.matchedUser;
    
    if (!matchedUser) {
      throw new Error('User not found in GraphQL');
    }

    const submissions = matchedUser.submitStats?.acSubmissionNum || [];
    let easy = 0, medium = 0, hard = 0;

    submissions.forEach(item => {
      if (item.difficulty === 'Easy') easy = item.count;
      if (item.difficulty === 'Medium') medium = item.count;
      if (item.difficulty === 'Hard') hard = item.count;
    });

    // Calculate acceptance rate
    const totalStats = matchedUser.submitStats?.totalSubmissionNum || [];
    let totalAccepted = 0, totalSubmitted = 0;
    totalStats.forEach(item => {
      if (item.difficulty === 'All') {
        totalAccepted = item.count || 0;
        totalSubmitted = item.submissions || 1;
      }
    });

    const acceptanceRate = totalSubmitted > 0 ? ((totalAccepted / totalSubmitted) * 100).toFixed(2) : 0;

    console.log(`✅ LeetCode data fetched successfully for: ${username} (GraphQL)`);
    return {
      solved: easy + medium + hard,
      easy,
      medium,
      hard,
      rating: matchedUser.profile?.ranking || 0,
      acceptance_rate: parseFloat(acceptanceRate) || 0
    };
  }

  /**
   * Backup API endpoint
   */
  static async getStatsFromBackupAPI(username) {
    const response = await axios.get(
      `https://leetcode-stats-api.herokuapp.com/${username}`,
      { 
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    );

    const data = response.data;

    if (data.status === 'error' || !data.totalSolved) {
      throw new Error('Invalid data from backup API');
    }

    console.log(`✅ LeetCode data fetched successfully for: ${username} (Backup API)`);
    return {
      solved: data.totalSolved || 0,
      easy: data.easySolved || 0,
      medium: data.mediumSolved || 0,
      hard: data.hardSolved || 0,
      rating: data.ranking || 0,
      acceptance_rate: data.acceptanceRate || 0
    };
  }

  /**
   * Default stats when all APIs fail
   */
  static getDefaultStats() {
    return {
      solved: 0,
      easy: 0,
      medium: 0,
      hard: 0,
      rating: 0,
      acceptance_rate: 0
    };
  }
}

module.exports = LeetCodeService;

