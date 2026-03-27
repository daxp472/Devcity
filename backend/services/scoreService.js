class ScoreService {
  static calculateDevScore(metrics) {
    const {
      github_repos = 0,
      github_followers = 0,
      github_stars = 0,
      leetcode_solved = 0,
      x_followers = 0,
      linkedin_followers = 0
    } = metrics;

    const score =
      (github_repos * 5) +
      (github_followers * 2) +
      (github_stars * 3) +
      (leetcode_solved * 2) +
      (x_followers * 0.5) +
      (linkedin_followers * 0.5);

    return Math.round(score);
  }

  static getDeveloperLevel(devScore) {
    if (devScore >= 1000) return 'Elite';
    if (devScore >= 500) return 'Advanced';
    if (devScore >= 200) return 'Intermediate';
    return 'Beginner';
  }

  static calculateQualityScore(metrics) {
    const {
      github_repos = 0,
      github_stars = 0,
      github_forks = 0
    } = metrics;

    if (github_repos === 0) return 0;

    const avgStars = github_stars / github_repos;
    const avgForks = github_forks / github_repos;

    const qualityScore = (avgStars * 10) + (avgForks * 5);

    return Math.round(qualityScore);
  }
}

module.exports = ScoreService;
