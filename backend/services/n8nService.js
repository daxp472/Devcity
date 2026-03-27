const axios = require('axios');
const Developer = require('../models/Developer');

// Your n8n cloud instance webhook
const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL || 'https://daxpatel.app.n8n.cloud/webhook/devscore-webhook';
const N8N_CALL_LIMIT = 500;
const FALLBACK_THRESHOLD = 50;

class N8nService {
  // Check if we've hit the n8n limit
  static async checkN8nLimit() {
    try {
      const totalCalls = await Developer.aggregate([
        { $group: { _id: null, totalCalls: { $sum: '$n8nCallsUsed' } } }
      ]);
      
      const currentCalls = totalCalls[0]?.totalCalls || 0;
      const remainingCalls = N8N_CALL_LIMIT - currentCalls;
      
      return {
        currentCalls,
        remainingCalls,
        limitReached: remainingCalls <= 0,
        shouldUseLocal: remainingCalls < FALLBACK_THRESHOLD
      };
    } catch (error) {
      console.error('Error checking n8n limit:', error);
      return { currentCalls: 0, remainingCalls: N8N_CALL_LIMIT, limitReached: false, shouldUseLocal: false };
    }
  }

  static async triggerAnalysis(developerData) {
    try {
      // Check n8n limit
      const limitStatus = await this.checkN8nLimit();
      
      if (limitStatus.limitReached) {
        console.log('⚠️ N8N LIMIT REACHED! Switching to local analytics...');
        return { status: 'local_analysis', message: 'Using local database for analysis (n8n limit reached)' };
      }
      
      if (limitStatus.shouldUseLocal) {
        console.log(`⚠️ Only ${limitStatus.remainingCalls} n8n calls remaining. Using local analytics...`);
        return { status: 'local_analysis', message: `Using local database (${limitStatus.remainingCalls} n8n calls left)` };
      }

      const n8nWebhookUrl = N8N_WEBHOOK_URL;

      console.log('🚀 Triggering n8n analysis at:', n8nWebhookUrl);
      console.log(`📊 N8N Usage: ${limitStatus.currentCalls}/${N8N_CALL_LIMIT} calls used`);

      const payload = {
        github_username: developerData.github_username || null,
        leetcode_username: developerData.leetcode_username || null,
        x_username: developerData.x_username || null,
        linkedin_username: developerData.linkedin_username || null,
        developerId: developerData._id || developerData.id
      };

      console.log('📤 Sending payload:', payload);

      const response = await axios.post(n8nWebhookUrl, payload, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      // Increment usage counter
      await Developer.findByIdAndUpdate(
        developerData._id || developerData.id,
        { $inc: { n8nCallsUsed: 1 } }
      );

      console.log('✅ n8n response received:', response.data);
      
      // If we got valid response data, save it to database
      if (response.data && response.data.devScore) {
        const BuildingUpgradeService = require('./buildingUpgradeService');
        const developer = await Developer.findById(developerData._id || developerData.id);
        
        if (developer) {
          // Update with n8n metrics
          developer.devScore = response.data.devScore || 0;
          developer.developer_level = response.data.developer_level || 'Beginner';
          developer.quality_score = response.data.quality_score || 0;
          developer.metrics = response.data.metrics || {};
          developer.lastAnalysis = new Date();
          developer.analysisStatus = 'completed';
          
          // Calculate city buildings
          const buildingStats = BuildingUpgradeService.calculateBuildingLevels(developer.metrics);
          developer.buildings = buildingStats.buildings;
          developer.cityLevel = buildingStats.cityLevel;
          developer.prosperity = buildingStats.prosperity;
          developer.population = buildingStats.population;
          
          await developer.save();
          
          console.log('💾 Developer profile updated with n8n data');
          console.log(`🏢 City level: ${buildingStats.cityLevel}, Prosperity: ${buildingStats.prosperity}%`);
        }
      }
      
      return response.data;
    } catch (error) {
      console.error('❌ n8n webhook error:', error.message);
      console.log('💾 Falling back to local analysis...');
      return { status: 'local_analysis', message: 'Using local database for analysis (n8n error)' };
    }
  }

  static async validateUsername(platform, username) {
    // Basic validation
    if (!username || username.trim().length === 0) {
      return false;
    }
    return true;
  }
  
  // Handle webhook callback from n8n (for alternative integration)
  static async processN8nCallback(data) {
    try {
      const { developerId, devScore, developer_level, quality_score, metrics } = data;
      
      if (!developerId) {
        throw new Error('Missing developerId in callback');
      }
      
      const BuildingUpgradeService = require('./buildingUpgradeService');
      const developer = await Developer.findById(developerId);
      
      if (!developer) {
        throw new Error('Developer not found');
      }
      
      // Update developer with n8n results
      developer.devScore = devScore || 0;
      developer.developer_level = developer_level || 'Beginner';
      developer.quality_score = quality_score || 0;
      developer.metrics = metrics || {};
      developer.lastAnalysis = new Date();
      developer.analysisStatus = 'completed';
      
      // Calculate city buildings
      const buildingStats = BuildingUpgradeService.calculateBuildingLevels(developer.metrics);
      developer.buildings = buildingStats.buildings;
      developer.cityLevel = buildingStats.cityLevel;
      developer.prosperity = buildingStats.prosperity;
      developer.population = buildingStats.population;
      
      await developer.save();
      
      console.log('✅ N8n callback processed successfully');
      return { success: true, developer };
    } catch (error) {
      console.error('❌ N8n callback error:', error.message);
      throw error;
    }
  }
}

module.exports = N8nService;
