const cron = require('node-cron');
const Developer = require('../models/Developer');
const GitHubService = require('../services/githubService');
const LeetCodeService = require('../services/leetcodeService');
const ScoreService = require('../services/scoreService');

async function updateDeveloperStats() {
  console.log('Starting scheduled developer stats update...');

  try {
    const developers = await Developer.getAll();
    console.log(`Found ${developers.length} developers to update`);

    for (const developer of developers) {
      try {
        console.log(`Updating stats for ${developer.github_username}...`);

        const githubStats = await GitHubService.getGitHubStats(developer.github_username);

        let leetcodeStats = { solved: 0 };
        if (developer.leetcode_username) {
          leetcodeStats = await LeetCodeService.getUserStats(developer.leetcode_username);
        }

        const metrics = {
          github_repos: githubStats.repos,
          github_stars: githubStats.stars,
          github_forks: githubStats.forks,
          github_followers: githubStats.followers,
          leetcode_solved: leetcodeStats.solved
        };

        const devScore = ScoreService.calculateDevScore(metrics);
        const developerLevel = ScoreService.getDeveloperLevel(devScore);
        const qualityScore = ScoreService.calculateQualityScore(metrics);

        const updateData = {
          ...metrics,
          dev_score: devScore,
          developer_level: developerLevel,
          quality_score: qualityScore,
          last_analyzed: new Date().toISOString()
        };

        await Developer.update(developer.id, updateData);
        console.log(`Successfully updated ${developer.github_username}`);

        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        console.error(`Error updating ${developer.github_username}:`, error.message);
      }
    }

    console.log('Completed developer stats update');
  } catch (error) {
    console.error('Error in scheduled update:', error);
  }
}

function startCronJobs() {
  cron.schedule('0 10 * * *', () => {
    console.log('Running scheduled update at 10:00 AM');
    updateDeveloperStats();
  });

  cron.schedule('0 22 * * *', () => {
    console.log('Running scheduled update at 10:00 PM');
    updateDeveloperStats();
  });

  console.log('Cron jobs scheduled: Updates will run at 10:00 AM and 10:00 PM daily');
}

module.exports = { startCronJobs, updateDeveloperStats };
