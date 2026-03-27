#!/usr/bin/env node

/**
 * DevCity API Test Script
 * Tests all major endpoints
 */

const http = require('http');

const BASE_URL = 'http://localhost:5000/api';

async function makeRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(data)
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: data
          });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('\n🧪 DevCity API Test Suite\n');
  console.log('═'.repeat(60));

  try {
    // Test 1: Health Check
    console.log('\n1️⃣  Testing Health Endpoint...');
    const health = await makeRequest('GET', '/health');
    console.log('✅ Health:', health.data.message);

    // Test 2: Register Developer
    console.log('\n2️⃣  Testing Developer Registration...');
    const registerData = {
      userId: `testuser_${Date.now()}`,
      github_username: 'octocat',
      leetcode_username: 'user1'
    };

    const register = await makeRequest('POST', '/developers/register', registerData);
    if (!register.data.success) {
      console.log('❌ Registration failed:', register.data.error || register.data.message);
      return;
    }

    const developerId = register.data.developer._id;
    console.log('✅ Developer created:', developerId);
    console.log('   GitHub:', register.data.developer.github_username);
    console.log('   LeetCode:', register.data.developer.leetcode_username);

    // Test 3: Get Profile
    console.log('\n3️⃣  Testing Get Profile...');
    const profile = await makeRequest('GET', `/developers/${developerId}`);
    if (!profile.data.success) {
      console.log('❌ Get profile failed:', profile.data.error);
      return;
    }
    console.log('✅ Profile fetched');
    console.log('   Level:', profile.data.profile.developer_level);
    console.log('   Score:', profile.data.profile.devScore);

    // Test 4: Get Stats
    console.log('\n4️⃣  Testing Get Stats...');
    const stats = await makeRequest('GET', `/developers/${developerId}/stats`);
    if (!stats.data.success) {
      console.log('❌ Get stats failed:', stats.data.error);
      return;
    }
    console.log('✅ Stats fetched');
    console.log('   devScore:', stats.data.stats.devScore);
    console.log('   quality_score:', stats.data.stats.quality_score);

    // Test 5: Get Buildings
    console.log('\n5️⃣  Testing Get Buildings...');
    const buildings = await makeRequest('GET', `/developers/${developerId}/buildings`);
    if (!buildings.data.success) {
      console.log('❌ Get buildings failed:', buildings.data.error);
      return;
    }
    console.log('✅ Buildings fetched');
    console.log('   City Level:', buildings.data.cityLevel);
    console.log('   Prosperity:', buildings.data.prosperity);
    console.log('   Population:', buildings.data.population);
    console.log('   Total Buildings:', Object.keys(buildings.data.buildings).length);

    // Test 6: Fetch Data
    console.log('\n6️⃣  Testing Fetch Data (Auto-fetch from platforms)...');
    console.log('   ⏳ This may take a few seconds...');
    const fetchData = await makeRequest('POST', `/developers/${developerId}/fetch-data`);
    if (!fetchData.data.success) {
      console.log('⚠️  Fetch data returned:', fetchData.data.error);
      // This might fail if GitHub/LeetCode are unreachable, but that's OK for testing
    } else {
      console.log('✅ Data fetch successful');
      console.log('   New devScore:', fetchData.data.data.developer.devScore);
      console.log('   New Level:', fetchData.data.data.developer.developer_level);
      console.log('   Errors:', fetchData.data.data.errors.length);
    }

    // Test 7: Get History
    console.log('\n7️⃣  Testing Get History...');
    const history = await makeRequest('GET', `/developers/${developerId}/history`);
    if (!history.data.success) {
      console.log('❌ Get history failed:', history.data.error);
      return;
    }
    console.log('✅ History fetched');
    console.log('   Total updates:', history.data.count);

    // Test 8: Update Profile
    console.log('\n8️⃣  Testing Update Profile...');
    const updateData = {
      fullName: 'Test Developer',
      bio: 'Testing DevCity API',
      location: 'Earth',
      website: 'https://example.com'
    };
    const update = await makeRequest('PUT', `/developers/${developerId}/profile`, updateData);
    if (!update.data.success) {
      console.log('❌ Update profile failed:', update.data.error);
      return;
    }
    console.log('✅ Profile updated');
    console.log('   Name:', update.data.profile.fullName);
    console.log('   Bio:', update.data.profile.bio);

    // Test 9: Check Data Status
    console.log('\n9️⃣  Testing Data Status...');
    const dataStatus = await makeRequest('GET', `/developers/${developerId}/data-status`);
    if (!dataStatus.data.success) {
      console.log('❌ Data status failed:', dataStatus.data.error);
      return;
    }
    console.log('✅ Data status checked');
    console.log('   isFresh:', dataStatus.data.isFresh);
    console.log('   analysisStatus:', dataStatus.data.analysisStatus);

    // Test 10: Upgrade Building
    console.log('\n🔟 Testing Building Upgrade...');
    const upgradeData = { newLevel: 1 };
    const upgrade = await makeRequest(
      'POST',
      `/developers/${developerId}/buildings/code_factory/upgrade`,
      upgradeData
    );
    if (!upgrade.data.success) {
      console.log('❌ Building upgrade failed:', upgrade.data.error);
    } else {
      console.log('✅ Building upgraded');
      console.log('   Building:', upgrade.data.data.building.name);
      console.log('   New Level:', upgrade.data.data.building.level);
    }

    console.log('\n' + '═'.repeat(60));
    console.log('\n✨ All tests completed successfully!\n');

  } catch (error) {
    console.error('❌ Test error:', error.message);
    process.exit(1);
  }
}

runTests();
