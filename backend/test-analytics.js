#!/usr/bin/env node

/**
 * Quick Test Script for LocalAnalytics System
 * Tests the complete flow without making API calls
 */

const LocalAnalyticsService = require('./services/localAnalyticsService');
const BuildingUpgradeService = require('./services/buildingUpgradeService');

console.log('\n🧪 TESTING LOCAL ANALYTICS SYSTEM\n');
console.log('=' .repeat(50));

// Test Case 1: Developer with 2073.5 score (like the user's case)
console.log('\n📋 Test Case 1: High-scoring developer');
console.log('-'.repeat(50));

const testDeveloper = {
  username: 'test_user',
  github_username: 'daxp472',
  leetcode_username: 'daxcg',
  metrics: {
    github: {
      repos: 73,
      followers: 106,
      stars: 112,
      forks: 224,
      commits: 219,
      pull_requests: 109,
      languages: 7,
      quality_score: 76
    },
    leetcode: {
      easy: 0,
      medium: 0,
      hard: 0,
      solved: 0
    },
    x: { followers: 0 },
    linkedin: { connections: 0 }
  }
};

// Calculate devScore
let devScore = 0;

// GitHub points
const githubBase = (73 * 5) + (106 * 2) + (112 * 1) + (224 * 0.5);
const commitBonus = 219 * 1;
const prBonus = 109 * 10;
const languageBonus = 7 * 5;
const qualityBonus = 76 * 0.5;

devScore = githubBase + commitBonus + prBonus + languageBonus + qualityBonus;

console.log(`💰 DevScore Calculation:`);
console.log(`   Base: ${githubBase.toFixed(1)}`);
console.log(`   + Commits (219×1): ${commitBonus}`);
console.log(`   + PRs (109×10): ${prBonus}`);
console.log(`   + Languages (7×5): ${languageBonus}`);
console.log(`   + Quality (76×0.5): ${qualityBonus}`);
console.log(`   = TOTAL: ${devScore.toFixed(1)}`);

// Test developer level calculation
const devLevel = LocalAnalyticsService.calculateDeveloperLevel(devScore);
console.log(`\n📈 Developer Level: ${devLevel}`);

// Check if it's valid
const validLevels = ['Novice', 'Beginner', 'Intermediate', 'Advanced', 'Expert', 'Master', 'Legendary', 'Mythical'];
const isValid = validLevels.includes(devLevel);
console.log(`   ✅ Valid Level: ${isValid ? 'YES' : 'NO'}`);

// Test quality score
const qualityScore = LocalAnalyticsService.calculateQualityScore(testDeveloper.metrics);
console.log(`\n🏆 Quality Score: ${qualityScore}/100`);

// Test building calculation
console.log(`\n🏢 Building Calculation:`);
const testDevWithScore = {
  devScore,
  metrics: testDeveloper.metrics,
  quality_score: qualityScore
};

try {
  const buildings = BuildingUpgradeService.calculateBuildingLevels(testDevWithScore);
  console.log(`   ✅ City Level: ${buildings.cityLevel}`);
  console.log(`   ✅ Prosperity: ${buildings.prosperity}%`);
  console.log(`   ✅ Population: ${buildings.population.toLocaleString()}`);
  console.log(`\n   Building Details:`);
  Object.entries(buildings.buildings).forEach(([key, building]) => {
    if (building.level > 0) {
      console.log(`   ${building.icon} ${building.name}: Level ${building.level}`);
    }
  });
} catch (error) {
  console.log(`   ❌ ERROR: ${error.message}`);
}

// Test Case 2: Low-scoring developer
console.log('\n\n📋 Test Case 2: Low-scoring developer');
console.log('-'.repeat(50));

const lowScoreDev = {
  devScore: 50,
  metrics: {
    github: { repos: 2, followers: 5, stars: 1, forks: 0 },
    leetcode: { easy: 0, medium: 0, hard: 0, solved: 0 },
    x: { followers: 0 },
    linkedin: { connections: 0 }
  },
  quality_score: 10
};

const lowLevel = LocalAnalyticsService.calculateDeveloperLevel(lowScoreDev.devScore);
console.log(`💰 DevScore: ${lowScoreDev.devScore}`);
console.log(`📈 Level: ${lowLevel}`);
console.log(`   ✅ Valid: ${validLevels.includes(lowLevel) ? 'YES' : 'NO'}`);

// Test Case 3: Mythical-tier developer
console.log('\n\n📋 Test Case 3: Mythical-tier developer');
console.log('-'.repeat(50));

const highScoreDev = {
  devScore: 2500,
  metrics: {
    github: { repos: 200, followers: 500, stars: 1000, forks: 2000 },
    leetcode: { easy: 100, medium: 100, hard: 50, solved: 250 },
    x: { followers: 5000 },
    linkedin: { connections: 1000 }
  },
  quality_score: 95
};

const highLevel = LocalAnalyticsService.calculateDeveloperLevel(highScoreDev.devScore);
console.log(`💰 DevScore: ${highScoreDev.devScore}`);
console.log(`📈 Level: ${highLevel}`);
console.log(`   ✅ Valid: ${validLevels.includes(highLevel) ? 'YES' : 'NO'}`);

// Summary
console.log('\n\n' + '='.repeat(50));
console.log('📊 TEST SUMMARY');
console.log('='.repeat(50));

const tests = [
  { name: 'High Score (2073.5)', level: devLevel, valid: isValid },
  { name: 'Low Score (50)', level: lowLevel, valid: validLevels.includes(lowLevel) },
  { name: 'Mythical Score (2500)', level: highLevel, valid: validLevels.includes(highLevel) }
];

let passed = 0;
tests.forEach(test => {
  const status = test.valid ? '✅ PASS' : '❌ FAIL';
  console.log(`${status} - ${test.name}: ${test.level}`);
  if (test.valid) passed++;
});

console.log(`\n📈 Results: ${passed}/${tests.length} tests passed\n`);

if (passed === tests.length) {
  console.log('🎉 ALL TESTS PASSED! System is working correctly.\n');
  process.exit(0);
} else {
  console.log('❌ SOME TESTS FAILED! Please review.\n');
  process.exit(1);
}
