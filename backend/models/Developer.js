const mongoose = require('mongoose');

const developerSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true
    },
    cityName: {
      type: String,
      default: 'Developer City',
      trim: true
    },
    github_username: {
      type: String,
      trim: true
    },
    leetcode_username: {
      type: String,
      trim: true
    },
    x_username: {
      type: String,
      trim: true
    },
    linkedin_username: {
      type: String,
      trim: true
    },
    hackerrank_username: {
      type: String,
      trim: true
    },
    stackoverflow_username: {
      type: String,
      trim: true
    },
    github_token: {
      type: String,
      default: null,
      select: false // Don't return in queries by default for security
    },
    github_access_token: {
      type: String,
      default: null,
      select: false
    },
    leetcode_token: {
      type: String,
      default: null,
      select: false
    },
    hackerrank_token: {
      type: String,
      default: null,
      select: false
    },
    stackoverflow_token: {
      type: String,
      default: null,
      select: false
    },
    devScore: {
      type: Number,
      default: 0
    },
    developer_level: {
      type: String,
      enum: ['Novice', 'Beginner', 'Intermediate', 'Advanced', 'Expert', 'Master', 'Legendary', 'Mythical'],
      default: 'Novice'
    },
    quality_score: {
      type: Number,
      default: 0
    },
    metrics: {
      github: {
        repos: { type: Number, default: 0 },
        followers: { type: Number, default: 0 },
        stars: { type: Number, default: 0 },
        forks: { type: Number, default: 0 },
        contributions: { type: Number, default: 0 },
        commits: { type: Number, default: 0 },
        pull_requests: { type: Number, default: 0 },
        languages: { type: Number, default: 0 },
        quality_score: { type: Number, default: 0 }
      },
      leetcode: {
        solved: { type: Number, default: 0 },
        easySolved: { type: Number, default: 0 },
        mediumSolved: { type: Number, default: 0 },
        hardSolved: { type: Number, default: 0 },
        ranking: { type: Number, default: 0 },
        reputation: { type: Number, default: 0 },
        acceptance_rate: { type: Number, default: 0 }
      },
      hackerrank: {
        solved: { type: Number, default: 0 },
        score: { type: Number, default: 0 },
        badges: { type: Number, default: 0 },
        ranking: { type: Number, default: 0 },
        certifications: { type: Number, default: 0 }
      },
      stackoverflow: {
        reputation: { type: Number, default: 0 },
        badges: { type: Number, default: 0 },
        gold_badges: { type: Number, default: 0 },
        silver_badges: { type: Number, default: 0 },
        bronze_badges: { type: Number, default: 0 },
        answer_count: { type: Number, default: 0 },
        question_count: { type: Number, default: 0 }
      },
      social: {
        x_followers: { type: Number, default: 0 },
        linkedin_connections: { type: Number, default: 0 }
      }
    },
    lastAnalysis: {
      type: Date,
      default: null
    },
    analysisStatus: {
      type: String,
      enum: ['pending', 'analyzing', 'completed', 'failed'],
      default: 'pending'
    },
    lastEditedAt: {
      type: Date,
      default: null
    },
    canEditAgainAt: {
      type: Date,
      default: null
    },
    n8nCallsUsed: {
      type: Number,
      default: 0
    },
    buildings: {
      type: Map,
      of: new mongoose.Schema({
        name: String,
        icon: String,
        level: { type: Number, default: 0 },
        metric: { type: Number, default: 0 },
        nextLevel: Number,
        nextRequired: Number,
        nextDescription: String,
        progressToNext: { type: Number, default: 0 },
        unlocked: { type: Boolean, default: false }
      }, { _id: false }),
      default: () => ({})
    },
    cityLevel: {
      type: String,
      enum: ['Village', 'Town', 'City', 'Tech Metropolis'],
      default: 'Village'
    },
    prosperity: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    population: {
      type: Number,
      default: 0
    },
    lastBuildingUpdate: {
      type: Date,
      default: null
    },
    updateHistory: [
      {
        timestamp: { type: Date, default: Date.now },
        type: {
          type: String,
          enum: ['data_fetch', 'building_upgrade', 'level_change', 'score_update'],
          default: 'data_fetch'
        },
        details: mongoose.Schema.Types.Mixed,
        oldValues: mongoose.Schema.Types.Mixed,
        newValues: mongoose.Schema.Types.Mixed
      }
    ],
    dataFetchStatus: {
      github: {
        lastFetch: { type: Date, default: null },
        lastError: { type: String, default: null },
        success: { type: Boolean, default: false }
      },
      leetcode: {
        lastFetch: { type: Date, default: null },
        lastError: { type: String, default: null },
        success: { type: Boolean, default: false }
      }
    },
    profile: {
      fullName: String,
      bio: String,
      profilePicture: String,
      location: String,
      website: String
    }
  },
  {
    timestamps: true
  }
);

// Pre-save hook to track changes
developerSchema.pre('save', function(next) {
  if (this.isModified()) {
    this.lastEditedAt = new Date();
  }
  next();
});

// Index for faster lookups - userId is UNIQUE (one dev profile per user)
developerSchema.index({ userId: 1 }, { unique: true });
developerSchema.index({ github_username: 1 });
developerSchema.index({ leetcode_username: 1 });
developerSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Developer', developerSchema);
