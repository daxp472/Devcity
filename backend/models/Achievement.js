const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    enum: [
      'Code Factory',
      'Algorithm Arena',
      'Open Source Lab',
      'Media Tower',
      'Cloud Architect',
      'AI Pioneer',
      'Data Scientist',
      'DevOps Master'
    ]
  },
  description: String,
  requiredLevel: {
    type: Number,
    required: true
  },
  icon: String,
  color: String,
  unlockedAt: Date
}, { _id: false });

const citySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  cityName: {
    type: String,
    required: true
  },
  cityType: {
    type: String,
    enum: ['Village', 'Town', 'City', 'Tech Metropolis'],
    default: 'Village'
  },
  level: {
    type: Number,
    default: 1
  },
  devScore: {
    type: Number,
    default: 0
  },
  achievements: [achievementSchema],
  population: {
    type: Number,
    default: 0 // Will be calculated from metrics
  },
  prosperity: {
    type: Number,
    default: 0, // 0-100
    min: 0,
    max: 100
  },
  buildings: [{
    name: String,
    level: Number,
    unlocked: Boolean,
    progress: Number // 0-100
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate city type based on level
citySchema.methods.calculateCityType = function() {
  if (this.level >= 20) {
    this.cityType = 'Tech Metropolis';
  } else if (this.level >= 10) {
    this.cityType = 'City';
  } else if (this.level >= 5) {
    this.cityType = 'Town';
  } else {
    this.cityType = 'Village';
  }
  return this.cityType;
};

// Calculate achievements based on metrics
citySchema.methods.calculateAchievements = function(metrics) {
  const achievementMap = {
    'Code Factory': 6,
    'Algorithm Arena': 4,
    'Open Source Lab': 3,
    'Media Tower': 5,
    'Cloud Architect': 8,
    'AI Pioneer': 12,
    'Data Scientist': 10,
    'DevOps Master': 15
  };

  const newAchievements = [];
  
  for (const [achName, requiredLevel] of Object.entries(achievementMap)) {
    if (this.level >= requiredLevel) {
      const exists = this.achievements.find(a => a.name === achName);
      if (!exists) {
        newAchievements.push({
          name: achName,
          description: `Reached level ${requiredLevel}`,
          requiredLevel,
          unlockedAt: new Date()
        });
      }
    }
  }

  this.achievements = [
    ...this.achievements.filter(a => a.unlockedAt),
    ...newAchievements
  ];

  return newAchievements;
};

module.exports = mongoose.model('City', citySchema);
