const User = require('../models/User');
const HealthRecord = require('../models/HealthRecord');
const Medication = require('../models/Medication');
const Conversation = require('../models/Conversation');

class AnalyticsService {
  constructor() {
    this.metrics = {
      userEngagement: {},
      healthTrends: {},
      medicationAdherence: {},
      emergencyAlerts: {},
      aiInteractions: {}
    };
  }

  // Track user engagement metrics
  async trackUserEngagement(userId, action, metadata = {}) {
    try {
      const user = await User.findById(userId);
      if (!user) return;

      // Update user's engagement stats
      const engagementData = {
        action,
        timestamp: new Date(),
        metadata,
        sessionId: metadata.sessionId || 'unknown'
      };

      await User.findByIdAndUpdate(userId, {
        $push: {
          engagementHistory: {
            $each: [engagementData],
            $slice: -100 // Keep last 100 engagement events
          }
        },
        $inc: {
          [`engagementStats.${action}`]: 1,
          'engagementStats.totalActions': 1
        },
        lastActive: new Date()
      });

      // Update global metrics
      this.updateGlobalMetrics('userEngagement', action);

      return true;
    } catch (error) {
      console.error('Track user engagement error:', error);
      return false;
    }
  }

  // Analyze health trends across all users
  async analyzeHealthTrends(timeRange = '30d') {
    try {
      const days = this.parseDays(timeRange);
      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      const healthTrends = await HealthRecord.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate },
            'data.bloodPressure': { $exists: true }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$createdAt'
              }
            },
            avgSystolic: {
              $avg: {
                $toInt: {
                  $arrayElemAt: [
                    { $split: ['$data.bloodPressure', '/'] },
                    0
                  ]
                }
              }
            },
            avgDiastolic: {
              $avg: {
                $toInt: {
                  $arrayElemAt: [
                    { $split: ['$data.bloodPressure', '/'] },
                    1
                  ]
                }
              }
            },
            recordCount: { $sum: 1 }
          }
        },
        {
          $sort: { _id: 1 }
        }
      ]);

      // Calculate heart rate trends
      const heartRateTrends = await HealthRecord.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate },
            'data.heartRate': { $exists: true }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$createdAt'
              }
            },
            avgHeartRate: { $avg: '$data.heartRate' },
            recordCount: { $sum: 1 }
          }
        },
        {
          $sort: { _id: 1 }
        }
      ]);

      return {
        bloodPressure: healthTrends,
        heartRate: heartRateTrends,
        timeRange: `${days} days`,
        generatedAt: new Date()
      };
    } catch (error) {
      console.error('Analyze health trends error:', error);
      return null;
    }
  }

  // Calculate medication adherence analytics
  async calculateMedicationAdherence(timeRange = '30d') {
    try {
      const days = this.parseDays(timeRange);
      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      const adherenceData = await Medication.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: null,
            totalMedications: { $sum: 1 },
            averageAdherence: { $avg: '$adherenceRate' },
            totalDoses: { $sum: '$totalDoses' },
            missedDoses: { $sum: '$missedDoses' },
            onTimeRate: {
              $avg: {
                $divide: [
                  { $subtract: ['$totalDoses', '$missedDoses'] },
                  '$totalDoses'
                ]
              }
            }
          }
        }
      ]);

      // Get adherence by age group
      const adherenceByAge = await User.aggregate([
        {
          $lookup: {
            from: 'medications',
            localField: '_id',
            foreignField: 'userId',
            as: 'medications'
          }
        },
        {
          $match: {
            'medications.0': { $exists: true }
          }
        },
        {
          $addFields: {
            ageGroup: {
              $switch: {
                branches: [
                  { case: { $lt: ['$age', 65] }, then: 'under-65' },
                  { case: { $lt: ['$age', 75] }, then: '65-74' },
                  { case: { $lt: ['$age', 85] }, then: '75-84' },
                  { case: { $gte: ['$age', 85] }, then: '85+' }
                ],
                default: 'unknown'
              }
            }
          }
        },
        {
          $unwind: '$medications'
        },
        {
          $group: {
            _id: '$ageGroup',
            averageAdherence: { $avg: '$medications.adherenceRate' },
            userCount: { $addToSet: '$_id' }
          }
        },
        {
          $addFields: {
            userCount: { $size: '$userCount' }
          }
        }
      ]);

      return {
        overall: adherenceData[0] || {},
        byAgeGroup: adherenceByAge,
        timeRange: `${days} days`,
        generatedAt: new Date()
      };
    } catch (error) {
      console.error('Calculate medication adherence error:', error);
      return null;
    }
  }

  // Analyze AI conversation patterns
  async analyzeAIInteractions(timeRange = '30d') {
    try {
      const days = this.parseDays(timeRange);
      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      const conversationStats = await Conversation.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: null,
            totalConversations: { $sum: 1 },
            totalMessages: { $sum: { $size: '$messages' } },
            averageMessagesPerConversation: {
              $avg: { $size: '$messages' }
            },
            emergencyDetections: {
              $sum: {
                $cond: [
                  { $eq: ['$emergencyDetected', true] },
                  1,
                  0
                ]
              }
            }
          }
        }
      ]);

      // Analyze conversation topics
      const topicAnalysis = await Conversation.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate }
          }
        },
        {
          $unwind: '$messages'
        },
        {
          $match: {
            'messages.sender': 'user'
          }
        },
        {
          $group: {
            _id: {
              $toLower: {
                $substr: ['$messages.content', 0, 20]
              }
            },
            count: { $sum: 1 }
          }
        },
        {
          $sort: { count: -1 }
        },
        {
          $limit: 10
        }
      ]);

      // User satisfaction analysis (based on conversation length and frequency)
      const satisfactionMetrics = await User.aggregate([
        {
          $lookup: {
            from: 'conversations',
            localField: '_id',
            foreignField: 'userId',
            as: 'conversations'
          }
        },
        {
          $addFields: {
            conversationCount: { $size: '$conversations' },
            avgConversationLength: {
              $avg: {
                $map: {
                  input: '$conversations',
                  as: 'conv',
                  in: { $size: '$$conv.messages' }
                }
              }
            }
          }
        },
        {
          $group: {
            _id: null,
            activeUsers: {
              $sum: {
                $cond: [
                  { $gt: ['$conversationCount', 0] },
                  1,
                  0
                ]
              }
            },
            averageConversationsPerUser: { $avg: '$conversationCount' },
            averageMessageLength: { $avg: '$avgConversationLength' }
          }
        }
      ]);

      return {
        conversationStats: conversationStats[0] || {},
        topicAnalysis,
        satisfactionMetrics: satisfactionMetrics[0] || {},
        timeRange: `${days} days`,
        generatedAt: new Date()
      };
    } catch (error) {
      console.error('Analyze AI interactions error:', error);
      return null;
    }
  }

  // Generate emergency response analytics
  async analyzeEmergencyResponse(timeRange = '30d') {
    try {
      const days = this.parseDays(timeRange);
      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      const emergencyStats = await HealthRecord.aggregate([
        {
          $match: {
            type: 'emergency',
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$createdAt'
              }
            },
            emergencyCount: { $sum: 1 },
            responseTime: { $avg: '$data.responseTime' },
            severity: {
              $push: '$severity'
            }
          }
        },
        {
          $sort: { _id: 1 }
        }
      ]);

      // Analyze emergency types
      const emergencyTypes = await HealthRecord.aggregate([
        {
          $match: {
            type: 'emergency',
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: '$data.emergencyType',
            count: { $sum: 1 },
            averageResponseTime: { $avg: '$data.responseTime' }
          }
        },
        {
          $sort: { count: -1 }
        }
      ]);

      // False positive analysis
      const falsePositives = await HealthRecord.aggregate([
        {
          $match: {
            type: 'emergency',
            'data.falsePositive': true,
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: null,
            falsePositiveCount: { $sum: 1 }
          }
        }
      ]);

      const totalEmergencies = await HealthRecord.countDocuments({
        type: 'emergency',
        createdAt: { $gte: startDate }
      });

      const falsePositiveRate = totalEmergencies > 0 
        ? ((falsePositives[0]?.falsePositiveCount || 0) / totalEmergencies * 100).toFixed(2)
        : 0;

      return {
        dailyStats: emergencyStats,
        emergencyTypes,
        totalEmergencies,
        falsePositiveRate: `${falsePositiveRate}%`,
        timeRange: `${days} days`,
        generatedAt: new Date()
      };
    } catch (error) {
      console.error('Analyze emergency response error:', error);
      return null;
    }
  }

  // Generate comprehensive dashboard analytics
  async generateDashboardAnalytics(timeRange = '30d') {
    try {
      const [
        userStats,
        healthTrends,
        medicationAdherence,
        aiInteractions,
        emergencyResponse
      ] = await Promise.all([
        this.getUserStatistics(timeRange),
        this.analyzeHealthTrends(timeRange),
        this.calculateMedicationAdherence(timeRange),
        this.analyzeAIInteractions(timeRange),
        this.analyzeEmergencyResponse(timeRange)
      ]);

      return {
        summary: {
          timeRange,
          generatedAt: new Date(),
          totalUsers: userStats.totalUsers,
          activeUsers: userStats.activeUsers,
          engagementRate: userStats.engagementRate
        },
        userEngagement: userStats,
        healthTrends,
        medicationAdherence,
        aiInteractions,
        emergencyResponse,
        recommendations: this.generateRecommendations({
          userStats,
          healthTrends,
          medicationAdherence,
          aiInteractions,
          emergencyResponse
        })
      };
    } catch (error) {
      console.error('Generate dashboard analytics error:', error);
      return null;
    }
  }

  // Get user statistics
  async getUserStatistics(timeRange = '30d') {
    try {
      const days = this.parseDays(timeRange);
      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      const userStats = await User.aggregate([
        {
          $facet: {
            totalUsers: [
              { $count: 'count' }
            ],
            activeUsers: [
              {
                $match: {
                  lastActive: { $gte: startDate }
                }
              },
              { $count: 'count' }
            ],
            newUsers: [
              {
                $match: {
                  createdAt: { $gte: startDate }
                }
              },
              { $count: 'count' }
            ],
            ageDistribution: [
              {
                $group: {
                  _id: {
                    $switch: {
                      branches: [
                        { case: { $lt: ['$age', 65] }, then: 'under-65' },
                        { case: { $lt: ['$age', 75] }, then: '65-74' },
                        { case: { $lt: ['$age', 85] }, then: '75-84' },
                        { case: { $gte: ['$age', 85] }, then: '85+' }
                      ],
                      default: 'unknown'
                    }
                  },
                  count: { $sum: 1 }
                }
              }
            ]
          }
        }
      ]);

      const stats = userStats[0];
      const totalUsers = stats.totalUsers[0]?.count || 0;
      const activeUsers = stats.activeUsers[0]?.count || 0;
      const newUsers = stats.newUsers[0]?.count || 0;

      return {
        totalUsers,
        activeUsers,
        newUsers,
        engagementRate: totalUsers > 0 ? ((activeUsers / totalUsers) * 100).toFixed(1) : 0,
        ageDistribution: stats.ageDistribution,
        timeRange: `${days} days`
      };
    } catch (error) {
      console.error('Get user statistics error:', error);
      return null;
    }
  }

  // Generate actionable recommendations
  generateRecommendations(analyticsData) {
    const recommendations = [];

    // User engagement recommendations
    if (analyticsData.userStats?.engagementRate < 50) {
      recommendations.push({
        category: 'user_engagement',
        priority: 'high',
        title: 'Improve User Engagement',
        description: `Current engagement rate is ${analyticsData.userStats.engagementRate}%. Consider implementing push notifications and gamification features.`,
        actions: [
          'Implement daily health check reminders',
          'Add achievement badges for consistent app usage',
          'Send personalized health tips'
        ]
      });
    }

    // Medication adherence recommendations
    if (analyticsData.medicationAdherence?.overall?.averageAdherence < 80) {
      recommendations.push({
        category: 'medication_adherence',
        priority: 'high',
        title: 'Enhance Medication Adherence',
        description: 'Medication adherence is below optimal levels. Focus on reminder improvements.',
        actions: [
          'Implement smart reminder algorithms',
          'Add family member notifications',
          'Provide adherence coaching through AI'
        ]
      });
    }

    // Emergency response recommendations
    if (analyticsData.emergencyResponse?.falsePositiveRate > 20) {
      recommendations.push({
        category: 'emergency_response',
        priority: 'medium',
        title: 'Reduce False Emergency Alerts',
        description: `False positive rate is ${analyticsData.emergencyResponse.falsePositiveRate}. Improve detection algorithms.`,
        actions: [
          'Refine emergency detection algorithms',
          'Add confirmation dialogs for emergency alerts',
          'Implement machine learning for better accuracy'
        ]
      });
    }

    return recommendations;
  }

  // Helper methods
  parseDays(timeRange) {
    const match = timeRange.match(/(\d+)d/);
    return match ? parseInt(match[1]) : 30;
  }

  updateGlobalMetrics(category, metric) {
    if (!this.metrics[category]) {
      this.metrics[category] = {};
    }
    
    if (!this.metrics[category][metric]) {
      this.metrics[category][metric] = 0;
    }
    
    this.metrics[category][metric]++;
  }

  getGlobalMetrics() {
    return this.metrics;
  }

  resetGlobalMetrics() {
    this.metrics = {
      userEngagement: {},
      healthTrends: {},
      medicationAdherence: {},
      emergencyAlerts: {},
      aiInteractions: {}
    };
  }
}

module.exports = new AnalyticsService();