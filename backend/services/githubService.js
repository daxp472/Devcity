const axios = require('axios');

class GitHubService {
  static async getUserProfile(username) {
    try {
      const response = await axios.get(`https://api.github.com/users/${username}`);
      return response.data;
    } catch (error) {
      if (error.response && error.response.status === 404) {
        throw new Error(`GitHub user ${username} not found`);
      }
      throw new Error(`GitHub API error: ${error.message}`);
    }
  }

  static async getUserRepos(username) {
    try {
      const response = await axios.get(
        `https://api.github.com/users/${username}/repos?per_page=100&sort=updated`
      );
      return response.data;
    } catch (error) {
      if (error.response && error.response.status === 404) {
        return [];
      }
      throw new Error(`GitHub API error: ${error.message}`);
    }
  }

  /**
   * Get recent commits to measure actual activity (not spam)
   */
  static async getRecentCommits(username) {
    try {
      // Get repos first
      const repos = await this.getUserRepos(username);
      let totalCommits = 0;

      // Check commits in recent repos (up to 10)
      const recentRepos = repos.slice(0, 10);

      for (const repo of recentRepos) {
        try {
          const response = await axios.get(
            `https://api.github.com/repos/${username}/${repo.name}/commits?author=${username}&per_page=1`,
            {
              headers: {
                'Accept': 'application/vnd.github.v3+json'
              }
            }
          );

          // Check if commits exist
          if (response.headers.link) {
            // Parse total count from link header
            const matches = response.headers.link.match(/&page=(\d+)>; rel="last"/);
            if (matches) {
              totalCommits += parseInt(matches[1]);
            }
          } else if (response.data && response.data.length > 0) {
            totalCommits += response.data.length;
          }
        } catch (e) {
          // Continue if repo doesn't have commits
          continue;
        }
      }

      return totalCommits;
    } catch (error) {
      console.log(`⚠️ Could not fetch commits for ${username}: ${error.message}`);
      return 0;
    }
  }

  /**
   * Get open source contributions (PRs, issues)
   */
  static async getOpenSourceContributions(username) {
    try {
      // Search for PRs and issues created by user
      const searchResponse = await axios.get(
        `https://api.github.com/search/issues?q=author:${username}+is:pr+is:public&per_page=1`
      );

      const prCount = searchResponse.data.total_count || 0;

      // Calculate open source score
      return {
        pull_requests: prCount,
        contribution_score: Math.min(100, prCount * 5) // Each PR = 5 points, max 100
      };
    } catch (error) {
      console.log(`⚠️ Could not fetch open source contributions: ${error.message}`);
      return { pull_requests: 0, contribution_score: 0 };
    }
  }

  /**
   * Calculate code quality metrics
   */
  static async calculateQualityMetrics(username, repos) {
    // Analyze repo metrics for quality
    let totalLanguages = new Set();
    let avgSize = 0;
    let avgForks = 0;
    let avgStars = 0;
    let qualityScore = 0;

    repos.forEach(repo => {
      if (repo.language) totalLanguages.add(repo.language);
      avgSize += repo.size;
      avgForks += repo.forks_count;
      avgStars += repo.stargazers_count;
    });

    if (repos.length > 0) {
      avgSize = avgSize / repos.length;
      avgForks = avgForks / repos.length;
      avgStars = avgStars / repos.length;

      // Quality score based on:
      // - Diversity of languages
      // - Average project size (indicates complexity)
      // - Average stars (community recognition)
      qualityScore = Math.min(100,
        (totalLanguages.size * 5) + // Up to 50 for languages
        Math.log10(avgSize + 1) * 10 + // Up to 30 for complexity
        Math.log10(avgStars + 1) * 20 // Up to 40 for recognition
      );
    }

    return {
      languages: totalLanguages.size,
      avg_repo_size: Math.round(avgSize),
      avg_stars: Math.round(avgStars),
      avg_forks: Math.round(avgForks),
      quality_score: Math.round(qualityScore)
    };
  }

  /**
   * Get comprehensive GitHub stats including quality
   */
  static async getGitHubStats(username) {
    const profile = await this.getUserProfile(username);
    const repos = await this.getUserRepos(username);

    const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);

    // Get additional quality metrics
    const commits = await this.getRecentCommits(username);
    const openSource = await this.getOpenSourceContributions(username);
    const quality = await this.calculateQualityMetrics(username, repos);

    return {
      // Basic stats
      repos: profile.public_repos || 0,
      followers: profile.followers || 0,
      stars: totalStars,
      forks: totalForks,

      // Quality indicators
      commits: commits,
      pull_requests: openSource.pull_requests,
      languages: quality.languages,
      avg_stars_per_repo: quality.avg_stars,
      quality_score: quality.quality_score,

      // Real activity indicator (commits > 0 means real contributions)
      is_active: commits > 0,
      activity_level: commits > 100 ? 'high' : commits > 20 ? 'medium' : 'low'
    };
  }
}

module.exports = GitHubService;

