const GitHubService = require('./githubService');
const LeetCodeService = require('./leetcodeService');
const HackerRankService = require('./hackerrankService');
const StackOverflowService = require('./stackoverflowService');
const BuildingUpgradeService = require('./buildingUpgradeService');

class LocalAnalyticsService {
  /**
   * Calculate devScore from GitHub, LeetCode, HackerRank, StackOverflow
   * NO external webhooks - everything is local
   */
  static async analyzeLocalDeveloper(developer) {
    try {
      console.log(`\n📊 Starting LOCAL analytics for ${developer.username}...`);

      let devScore = 0;
      const metrics = {
        github: { repos: 0, followers: 0, stars: 0, forks: 0, commits: 0, pull_requests: 0, languages: 0, quality_score: 0 },
        leetcode: { solved: 0, easy: 0, medium: 0, hard: 0, ranking: 0, reputation: 0 },
        hackerrank: { solved: 0, score: 0, badges: 0, ranking: 0, certifications: 0 },
        stackoverflow: { reputation: 0, badges: 0, gold_badges: 0, silver_badges: 0, bronze_badges: 0, answer_count: 0, question_count: 0 },
        x: { followers: 0 },
        linkedin: { connections: 0 }
      };

      // 🐙 GITHUB ANALYTICS
      if (developer.github_username) {
        try {
          console.log(`\n🐙 Fetching GitHub data for ${developer.github_username}...`);
          const githubStats = await GitHubService.getGitHubStats(developer.github_username);
          
          metrics.github = githubStats;

          // Points calculation:
          // - Each repo: 5 points
          // - Each follower: 2 points
          // - Each star: 1 point
          // - Each fork: 0.5 points
          // - Each commit: 1 point (quality indicator)
          // - Each PR: 10 points (open source bonus!)
          // - Each language: 5 points (versatility bonus)
          
          let githubPoints =
            (githubStats.repos * 5) +
            (githubStats.followers * 2) +
            (githubStats.stars * 1) +
            (githubStats.forks * 0.5);

          // Add commits bonus (shows real activity, not spam)
          const commitBonus = (githubStats.commits || 0) * 1;
          githubPoints += commitBonus;

          // Add open source PR bonus (high value contributions!)
          const prBonus = (githubStats.pull_requests || 0) * 10;
          githubPoints += prBonus;

          // Add language diversity bonus
          const languageBonus = (githubStats.languages || 0) * 5;
          githubPoints += languageBonus;

          // Add quality score bonus
          const qualityBonus = (githubStats.quality_score || 0) * 0.5;
          githubPoints += qualityBonus;

          devScore += githubPoints;
          console.log(`✅ GitHub points: ${githubPoints}`);
          console.log(`   - Base: ${githubStats.repos * 5} (repos) + ${githubStats.followers * 2} (followers) + ${githubStats.stars} (stars)`);
          if (commitBonus > 0) console.log(`   - Commits bonus: +${commitBonus} ⭐`);
          if (prBonus > 0) console.log(`   - Open Source PRs bonus: +${prBonus} 🚀`);
          if (languageBonus > 0) console.log(`   - Language diversity: +${languageBonus} 💻`);
          if (qualityBonus > 0) console.log(`   - Quality score: +${qualityBonus} 🏆`);
        } catch (error) {
          console.log(`⚠️ GitHub fetch failed: ${error.message}`);
        }
      }

      // 🎯 LEETCODE ANALYTICS
      if (developer.leetcode_username) {
        try {
          console.log(`\n🎯 Fetching LeetCode data for ${developer.leetcode_username}...`);
          const leetcodeStats = await LeetCodeService.getUserStats(developer.leetcode_username);
          
          metrics.leetcode = leetcodeStats;

          // Points calculation:
          // - Easy problem: 10 points
          // - Medium problem: 25 points
          // - Hard problem: 50 points
          const leetcodePoints =
            (leetcodeStats.easy * 10) +
            (leetcodeStats.medium * 25) +
            (leetcodeStats.hard * 50);

          devScore += leetcodePoints;
          console.log(`✅ LeetCode points: ${leetcodePoints} (easy: ${leetcodeStats.easy}, medium: ${leetcodeStats.medium}, hard: ${leetcodeStats.hard})`);
        } catch (error) {
          console.log(`⚠️ LeetCode fetch failed: ${error.message}`);
        }
      }

      // 🏆 HACKERRANK ANALYTICS
      if (developer.hackerrank_username) {
        try {
          console.log(`\n🏆 Fetching HackerRank data for ${developer.hackerrank_username}...`);
          const hackerankStats = await HackerRankService.getUserStats(developer.hackerrank_username);
          
          metrics.hackerrank = hackerankStats;

          // Points calculation:
          // - Each problem solved: 5 points
          // - Score points: 0.1 points per unit
          // - Each badge: 2 points
          // - Each certification: 10 points (major!)
          const hackerrankPoints = HackerRankService.calculatePoints(hackerankStats);

          devScore += hackerrankPoints;
          console.log(`✅ HackerRank points: ${hackerrankPoints}`);
        } catch (error) {
          console.log(`⚠️ HackerRank fetch failed: ${error.message}`);
        }
      }

      // 💬 STACKOVERFLOW ANALYTICS
      if (developer.stackoverflow_username) {
        try {
          console.log(`\n💬 Fetching StackOverflow data for ${developer.stackoverflow_username}...`);
          const stackoverflowStats = await StackOverflowService.getUserStats(developer.stackoverflow_username);
          
          metrics.stackoverflow = stackoverflowStats;

          // Points calculation (from StackOverflowService.calculatePoints)
          const stackoverflowPoints = StackOverflowService.calculatePoints(stackoverflowStats);

          devScore += stackoverflowPoints;
          console.log(`✅ StackOverflow points: ${stackoverflowPoints}`);
          console.log(`   - Reputation: ${stackoverflowStats.reputation}`);
          console.log(`   - Badges: ${stackoverflowStats.badges}`);
          console.log(`   - Answers: ${stackoverflowStats.answer_count}`);
        } catch (error) {
          console.log(`⚠️ StackOverflow fetch failed: ${error.message}`);
        }
      }

      // 🐦 X/TWITTER ANALYTICS (Manual points if username provided)
      if (developer.x_username) {
        // Since Twitter API requires auth, we'll add a placeholder
        // User can manually update x_followers field
        metrics.x.followers = developer.x_followers || 0;
        const xPoints = (developer.x_followers || 0) * 0.5;
        devScore += xPoints;
        console.log(`🐦 X/Twitter points: ${xPoints} (followers: ${metrics.x.followers})`);
      }

      // 💼 LINKEDIN ANALYTICS (Manual points if username provided)
      if (developer.linkedin_username) {
        // Since LinkedIn API requires auth, we'll add a placeholder
        metrics.linkedin.connections = developer.linkedin_connections || 0;
        const linkedinPoints = (developer.linkedin_connections || 0) * 0.3;
        devScore += linkedinPoints;
        console.log(`💼 LinkedIn points: ${linkedinPoints} (connections: ${metrics.linkedin.connections})`);
      }

      // Quality score (based on commitment)
      const quality_score = this.calculateQualityScore(metrics);
      console.log(`\n🏆 Quality Score: ${quality_score}/100`);

      // Calculate development level
      const developer_level = this.calculateDeveloperLevel(devScore);
      console.log(`📈 Developer Level: ${developer_level}`);

      // Build developer object with metrics for building calculation
      const developerWithMetrics = {
        devScore,
        metrics,
        quality_score
      };

      // Calculate buildings and city progression
      const buildingData = BuildingUpgradeService.calculateBuildingLevels(developerWithMetrics);

      console.log(`\n🏙️ CITY STATS:`);
      console.log(`   City Level: ${buildingData.cityLevel}`);
      console.log(`   Population: ${buildingData.population.toLocaleString()}`);
      console.log(`   Prosperity: ${buildingData.prosperity}%`);

      return {
        devScore: Math.round(devScore),
        developer_level,
        quality_score,
        metrics,
        buildings: buildingData.buildings,
        cityLevel: buildingData.cityLevel,
        prosperity: buildingData.prosperity,
        population: buildingData.population,
        lastAnalyzed: new Date(),
        source: 'LOCAL_ANALYTICS'
      };
    } catch (error) {
      console.error('❌ Local analytics error:', error);
      throw error;
    }
  }

  /**
   * Calculate quality score based on metrics balance
   */
  static calculateQualityScore(metrics) {
    let score = 0;

    // GitHub quality (max 30 points)
    if (metrics.github.repos > 0) {
      const avgStarsPerRepo = metrics.github.repos > 0 ? metrics.github.stars / metrics.github.repos : 0;
      score += Math.min(30, Math.sqrt(metrics.github.followers) * 2 + avgStarsPerRepo * 0.5);
    }

    // LeetCode quality (max 40 points)
    const totalProblems = metrics.leetcode.easy + metrics.leetcode.medium + metrics.leetcode.hard;
    if (totalProblems > 0) {
      const hardRatio = metrics.leetcode.hard / totalProblems;
      score += Math.min(40, (hardRatio * 100) + (totalProblems / 10));
    }

    // Social presence (max 30 points)
    const socialFollowers = metrics.x.followers + (metrics.linkedin.connections / 10);
    score += Math.min(30, Math.log10(socialFollowers + 1) * 10);

    return Math.round(Math.min(100, score));
  }

  /**
   * Calculate developer level based on devScore
   * Levels: Novice (0-100), Beginner (100-250), Intermediate (250-400), Advanced (400-650)
   *         Expert (650-1000), Master (1000-1500), Legendary (1500-2200), Mythical (2200+)
   */
  static calculateDeveloperLevel(devScore) {
    if (devScore < 100) return 'Novice';
    if (devScore < 250) return 'Beginner';
    if (devScore < 400) return 'Intermediate';
    if (devScore < 650) return 'Advanced';
    if (devScore < 1000) return 'Expert';
    if (devScore < 1500) return 'Master';
    if (devScore < 2200) return 'Legendary';
    return 'Mythical';
  }
}

module.exports = LocalAnalyticsService;
