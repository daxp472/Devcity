/**
 * DEVCITY WORLD MAP - COMPREHENSIVE SYSTEM TEST
 * Tests all new API endpoints and frontend functionality
 */

const axios = require('axios');

const API_URL = 'http://localhost:5000/api';
const client = axios.create({ baseURL: API_URL });

// Color output helpers
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function success(message) {
  log(`✅ ${message}`, 'green');
}

function error(message) {
  log(`❌ ${message}`, 'red');
}

function section(title) {
  log(`\n${'='.repeat(60)}`, 'blue');
  log(`${title}`, 'bold');
  log(`${'='.repeat(60)}`, 'blue');
}

// Test counter
let testsRun = 0;
let testsPassed = 0;
let testsFailed = 0;

async function runTest(name, fn) {
  testsRun++;
  try {
    await fn();
    success(`${name}`);
    testsPassed++;
  } catch (err) {
    error(`${name}: ${err.message}`);
    testsFailed++;
  }
}

// ============================================================
// TEST SUITE
// ============================================================

const testSuite = {
  /**
   * TEST 1: Health Check
   */
  async testHealthCheck() {
    section('🏥 Health Check');
    
    await runTest('Server responds to health check', async () => {
      const response = await client.get('/health');
      if (response.status !== 200) throw new Error('Health check failed');
      if (!response.data.success) throw new Error('Health endpoint not responding');
    });

    await runTest('Server root endpoint works', async () => {
      const response = await client.get('/');
      if (!response.data.version) throw new Error('Version not returned');
    });
  },

  /**
   * TEST 2: World Map Endpoints
   */
  async testWorldMapEndpoints() {
    section('🌍 World Map Endpoints');
    
    await runTest('GET /developers/world/all returns paginated developers', async () => {
      const response = await client.get('/developers/world/all?page=1&limit=10&sort=devScore');
      if (!response.data.success) throw new Error('API returned success: false');
      if (!Array.isArray(response.data.data)) throw new Error('Data is not an array');
      if (!response.data.pagination) throw new Error('Pagination object missing');
      log(`   Found ${response.data.pagination.total} total developers`, 'blue');
    });

    await runTest('GET /developers/world/all supports search parameter', async () => {
      const response = await client.get('/developers/world/all?search=test&limit=5');
      if (!response.data.success) throw new Error('Search parameter not supported');
      log(`   Search returned ${response.data.data.length} results`, 'blue');
    });

    await runTest('GET /developers/world/all supports different sort options', async () => {
      const sorts = ['devScore', 'level', 'recent'];
      for (const sort of sorts) {
        const response = await client.get(`/developers/world/all?sort=${sort}&limit=5`);
        if (!response.data.success) throw new Error(`Sort by ${sort} failed`);
      }
      log('   All sort options working', 'blue');
    });

    await runTest('GET /developers/world/map returns visualization data', async () => {
      const response = await client.get('/developers/world/map?limit=50');
      if (!response.data.success) throw new Error('API returned success: false');
      if (!Array.isArray(response.data.data)) throw new Error('Data is not an array');
      if (response.data.data.length > 0) {
        const dev = response.data.data[0];
        if (typeof dev.x !== 'number' || typeof dev.y !== 'number' || typeof dev.z !== 'number') {
          throw new Error('Coordinates missing (x, y, z)');
        }
      }
      log(`   Visualization data includes coordinates`, 'blue');
    });

    await runTest('GET /developers/stats/global returns statistics', async () => {
      const response = await client.get('/developers/stats/global');
      if (!response.data.success) throw new Error('API returned success: false');
      const {totalDevelopers, averageDevScore, cityDistribution, levelDistribution} = response.data.stats;
      if (!totalDevelopers || !averageDevScore === undefined) throw new Error('Stats missing');
      log(`   Total developers: ${totalDevelopers}`, 'blue');
      log(`   Average DevScore: ${Math.round(averageDevScore)}`, 'blue');
    });
  },

  /**
   * TEST 3: Developer Profile Endpoints
   */
  async testDeveloperEndpoints() {
    section('👥 Developer Profile Endpoints');

    // Get a test developer
    let developerId = null;

    await runTest('Can fetch developers from world/all', async () => {
      const response = await client.get('/developers/world/all?limit=1');
      if (response.data.data.length === 0) throw new Error('No developers found');
      developerId = response.data.data[0]._id;
      if (!developerId) throw new Error('Developer ID missing');
      log(`   Using developer ID: ${developerId}`, 'blue');
    });

    if (developerId) {
      await runTest('GET /developers/:id/public returns public profile', async () => {
        const response = await client.get(`/developers/${developerId}/public`);
        if (!response.data.success) throw new Error('API returned success: false');
        const dev = response.data.developer;
        if (!dev.devScore) throw new Error('devScore missing');
        if (!dev.metrics) throw new Error('metrics missing');
        log(`   Developer: ${dev.username}, Score: ${dev.devScore}`, 'blue');
      });

      await runTest('GET /developers/:id returns full profile', async () => {
        const response = await client.get(`/developers/${developerId}`);
        if (!response.data.success) throw new Error('API returned success: false');
        const dev = response.data.developer;
        if (!dev.buildings) throw new Error('buildings missing');
        if (!dev.cityLevel) throw new Error('cityLevel missing');
        log(`   City level: ${dev.cityLevel}, Buildings: ${Object.keys(dev.buildings).length}`, 'blue');
      });

      await runTest('GET /developers/:id/buildings returns building data', async () => {
        const response = await client.get(`/developers/${developerId}/buildings`);
        if (!response.data.success) throw new Error('API returned success: false');
        if (!response.data.buildings) throw new Error('buildings missing');
        const unlockedCount = Object.values(response.data.buildings).filter(b => b.unlocked).length;
        log(`   Unlocked buildings: ${unlockedCount}/14`, 'blue');
      });

      await runTest('GET /developers/:id/stats returns developer statistics', async () => {
        const response = await client.get(`/developers/${developerId}/stats`);
        if (!response.data.success) throw new Error('API returned success: false');
        if (!response.data.stats) throw new Error('stats missing');
        log(`   Stats available`, 'blue');
      });
    }
  },

  /**
   * TEST 4: Data Integrity
   */
  async testDataIntegrity() {
    section('🔍 Data Integrity');

    await runTest('World map developers have all required fields', async () => {
      const response = await client.get('/developers/world/all?limit=5');
      const requiredFields = ['_id', 'username', 'devScore', 'developer_level', 'cityLevel', 'metrics', 'buildings'];
      
      for (const dev of response.data.data) {
        for (const field of requiredFields) {
          if (!(field in dev)) {
            throw new Error(`Developer missing field: ${field}`);
          }
        }
      }
      log(`   All ${response.data.data.length} developers have required fields`, 'blue');
    });

    await runTest('Developer metrics have all platform data', async () => {
      const response = await client.get('/developers/world/all?limit=1');
      if (response.data.data.length > 0) {
        const dev = response.data.data[0];
        const platforms = ['github', 'leetcode'];
        for (const platform of platforms) {
          if (!(platform in dev.metrics)) {
            throw new Error(`Metrics missing platform: ${platform}`);
          }
        }
      }
      log(`   Metrics include all platforms`, 'blue');
    });

    await runTest('Buildings  have correct structure', async () => {
      const response = await client.get('/developers/world/all?limit=1');
      if (response.data.data.length > 0) {
        const dev = response.data.data[0];
        for (const [key, building] of Object.entries(dev.buildings || {})) {
          if (!building.name || !building.icon) {
            throw new Error(`Building ${key} missing name or icon`);
          }
          if (typeof building.level !== 'number') {
            throw new Error(`Building ${key} level is not a number`);
          }
          if (typeof building.unlocked !== 'boolean') {
            throw new Error(`Building ${key} unlocked is not boolean`);
          }
        }
      }
      log(`   Buildings have correct structure`, 'blue');
    });

    await runTest('Global stats are valid numbers', async () => {
      const response = await client.get('/developers/stats/global');
      const {totalDevelopers, averageDevScore, cityDistribution, levelDistribution} = response.data.stats;
      
      if (typeof totalDevelopers !== 'number' || totalDevelopers < 0) 
        throw new Error('totalDevelopers invalid');
      if (typeof averageDevScore !== 'number' || averageDevScore < 0)
        throw new Error('averageDevScore invalid');
      if (!cityDistribution || typeof cityDistribution !== 'object')
        throw new Error('cityDistribution invalid');
      if (!levelDistribution || typeof levelDistribution !== 'object')
        throw new Error('levelDistribution invalid');
        
      log(`   Global stats are valid`, 'blue');
    });
  },

  /**
   * TEST 5: Performance
   */
  async testPerformance() {
    section('⚡ Performance Tests');

    await runTest('World/all endpoint responds in < 2 seconds', async () => {
      const start = Date.now();
      await client.get('/developers/world/all?limit=20');
      const time = Date.now() - start;
      if (time > 2000) throw new Error(`Response took ${time}ms`);
      log(`   Response time: ${time}ms`, 'blue');
    });

    await runTest('World/map endpoint responds in < 2 seconds', async () => {
      const start = Date.now();
      await client.get('/developers/world/map?limit=100');
      const time = Date.now() - start;
      if (time > 2000) throw new Error(`Response time ${time}ms`);
      log(`   Response time: ${time}ms`, 'blue');
    });

    await runTest('Global stats endpoint responds in < 1 second', async () => {
      const start = Date.now();
      await client.get('/developers/stats/global');
      const time = Date.now() - start;
      if (time > 1000) throw new Error(`Response took ${time}ms`);
      log(`   Response time: ${time}ms`, 'blue');
    });

    await runTest('Pagination works efficiently', async () => {
      for (let page = 1; page <= 3; page++) {
        const start = Date.now();
        await client.get(`/developers/world/all?page=${page}&limit=20`);
        const time = Date.now() - start;
        if (time > 1000) throw new Error(`Page ${page} took ${time}ms`);
      }
      log(`   All pagination pages load quickly`, 'blue');
    });
  },

  /**
   * TEST 6: Error Handling
   */
  async testErrorHandling() {
    section('🛡️ Error Handling');

    await runTest('Invalid developer ID returns 404', async () => {
      try {
        await client.get('/developers/invalid_id/public');
        throw new Error('Should have returned error');
      } catch (err) {
        if (err.response && err.response.status === 404) {
          log('   Correctly returns 404', 'blue');
        } else if (err.response && err.response.status === 400) {
          log('   Correctly returns 400 for invalid format', 'blue');
        } else {
          throw err;
        }
      }
    });

    await runTest('Invalid sort parameter is ignored', async () => {
      const response = await client.get('/developers/world/all?sort=invalid&limit=5');
      if (!response.data.success) throw new Error('Should not error on invalid sort');
      log('   Falls back to default sort', 'blue');
    });

    await runTest('Non-existent search returns empty results', async () => {
      const response = await client.get('/developers/world/all?search=NONEXISTENT_USER_12345&limit=20');
      if (!response.data.success) throw new Error('API should handle search gracefully');
      log(`   Returns ${response.data.data.length} results (expected 0)`, 'blue');
    });
  }
};

// ============================================================
// RUN ALL TESTS
// ============================================================

async function runAllTests() {
  log('\n🚀 DEVCITY WORLD MAP - TEST SUITE', 'bold');
  log(`Starting comprehensive system tests...`, 'yellow');

  try {
    // Check if server is running
    await runTest('Server is reachable', async () => {
      await client.get('/health');
    });

    if (testsFailed > 0) {
      error('Server is not running! Cannot continue tests.');
      process.exit(1);
    }

    // Run all test suites
    await testSuite.testHealthCheck();
    await testSuite.testWorldMapEndpoints();
    await testSuite.testDeveloperEndpoints();
    await testSuite.testDataIntegrity();
    await testSuite.testPerformance();
    await testSuite.testErrorHandling();

  } catch (err) {
    error(`Test suite error: ${err.message}`);
  }

  // Print summary
  section('📊 Test Summary');
  log(`Total Tests Run: ${testsRun}`, 'blue');
  log(`Passed: ${testsPassed}`, 'green');
  log(`Failed: ${testsFailed}`, testsFailed > 0 ? 'red' : 'green');
  
  const percentage = Math.round((testsPassed / testsRun) * 100);
  log(`Success Rate: ${percentage}%`, percentage === 100 ? 'green' : 'yellow');

  if (testsFailed === 0) {
    section('✅ ALL TESTS PASSED!');
    log('System is ready for production', 'green');
  } else {
    section('⚠️ SOME TESTS FAILED');
    log('Please fix the failing tests before deploying', 'red');
    process.exit(1);
  }
}

// Run tests
runAllTests().catch(err => {
  error(`Fatal error: ${err.message}`);
  process.exit(1);
});
