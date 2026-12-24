const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const HealthcareProvider = require('../models/HealthcareProvider');
const User = require('../models/User');
const HealthRecord = require('../models/HealthRecord');
const Medication = require('../models/Medication');

// Healthcare Provider Dashboard - Get patient overview
router.get('/dashboard/:providerId', auth, async (req, res) => {
  try {
    const { providerId } = req.params;
    
    // Verify provider access
    const provider = await HealthcareProvider.findById(providerId);
    if (!provider) {
      return res.status(404).json({ error: 'Healthcare provider not found' });
    }

    // Get all patients assigned to this provider
    const patients = await User.find({ 
      healthcareProvider: providerId,
      role: 'patient' 
    }).select('-password');

    // Get recent health records for all patients
    const recentRecords = await HealthRecord.find({
      userId: { $in: patients.map(p => p._id) },
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
    }).populate('userId', 'name email');

    // Get medication adherence data
    const medicationData = await Medication.aggregate([
      {
        $match: {
          userId: { $in: patients.map(p => p._id) }
        }
      },
      {
        $group: {
          _id: '$userId',
          totalMedications: { $sum: 1 },
          adherenceRate: { $avg: '$adherenceRate' }
        }
      }
    ]);

    // Calculate dashboard metrics
    const dashboardData = {
      provider: {
        id: provider._id,
        name: provider.name,
        specialty: provider.specialty,
        license: provider.licenseNumber
      },
      patients: {
        total: patients.length,
        active: patients.filter(p => p.lastActive > new Date(Date.now() - 24 * 60 * 60 * 1000)).length,
        list: patients.map(patient => ({
          id: patient._id,
          name: patient.name,
          email: patient.email,
          age: patient.age,
          lastActive: patient.lastActive,
          riskLevel: calculateRiskLevel(patient),
          medicationAdherence: medicationData.find(m => m._id.equals(patient._id))?.adherenceRate || 0
        }))
      },
      recentActivity: {
        healthRecords: recentRecords.length,
        emergencyAlerts: recentRecords.filter(r => r.type === 'emergency').length,
        criticalReadings: recentRecords.filter(r => r.severity === 'critical').length
      },
      alerts: await generateProviderAlerts(patients)
    };

    res.json(dashboardData);
  } catch (error) {
    console.error('Provider dashboard error:', error);
    res.status(500).json({ error: 'Failed to load provider dashboard' });
  }
});

// Get detailed patient information
router.get('/patient/:patientId', auth, async (req, res) => {
  try {
    const { patientId } = req.params;
    
    // Get patient details
    const patient = await User.findById(patientId).select('-password');
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    // Get comprehensive health data
    const healthRecords = await HealthRecord.find({ userId: patientId })
      .sort({ createdAt: -1 })
      .limit(50);

    const medications = await Medication.find({ userId: patientId })
      .sort({ createdAt: -1 });

    const emergencyContacts = patient.emergencyContacts || [];

    // Calculate health trends
    const healthTrends = calculateHealthTrends(healthRecords);
    
    // Generate care recommendations
    const careRecommendations = generateCareRecommendations(patient, healthRecords, medications);

    const patientData = {
      patient: {
        id: patient._id,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        age: patient.age,
        gender: patient.gender,
        address: patient.address,
        emergencyContacts,
        lastActive: patient.lastActive,
        registrationDate: patient.createdAt
      },
      healthSummary: {
        records: healthRecords.slice(0, 10), // Recent 10 records
        trends: healthTrends,
        riskFactors: identifyRiskFactors(healthRecords),
        overallStatus: calculateOverallHealthStatus(healthRecords)
      },
      medications: {
        current: medications.filter(m => m.isActive),
        adherenceRate: calculateAverageAdherence(medications),
        missedDoses: getMissedDoses(medications),
        interactions: checkDrugInteractions(medications)
      },
      careRecommendations,
      recentActivity: {
        appUsage: patient.appUsageStats,
        emergencyAlerts: healthRecords.filter(r => r.type === 'emergency').length,
        lastHealthUpdate: healthRecords[0]?.createdAt
      }
    };

    res.json(patientData);
  } catch (error) {
    console.error('Patient details error:', error);
    res.status(500).json({ error: 'Failed to load patient details' });
  }
});

// Update patient care plan
router.put('/patient/:patientId/care-plan', auth, async (req, res) => {
  try {
    const { patientId } = req.params;
    const { carePlan, medications, healthGoals, notes } = req.body;

    // Update patient care plan
    const patient = await User.findByIdAndUpdate(
      patientId,
      {
        $set: {
          carePlan,
          healthGoals,
          'providerNotes': notes,
          'carePlanUpdated': new Date()
        }
      },
      { new: true }
    );

    // Update medications if provided
    if (medications && medications.length > 0) {
      for (const med of medications) {
        if (med._id) {
          // Update existing medication
          await Medication.findByIdAndUpdate(med._id, med);
        } else {
          // Create new medication
          await Medication.create({
            ...med,
            userId: patientId,
            prescribedBy: req.user.id
          });
        }
      }
    }

    // Log care plan update
    await HealthRecord.create({
      userId: patientId,
      type: 'care_plan_update',
      data: {
        updatedBy: req.user.id,
        changes: { carePlan, medications, healthGoals, notes },
        timestamp: new Date()
      },
      notes: `Care plan updated by ${req.user.name}`
    });

    res.json({
      message: 'Care plan updated successfully',
      patient: patient,
      updatedAt: new Date()
    });
  } catch (error) {
    console.error('Care plan update error:', error);
    res.status(500).json({ error: 'Failed to update care plan' });
  }
});

// Send message to patient
router.post('/patient/:patientId/message', auth, async (req, res) => {
  try {
    const { patientId } = req.params;
    const { message, priority, type } = req.body;

    // Create provider message record
    const providerMessage = {
      from: req.user.id,
      to: patientId,
      message,
      priority: priority || 'normal',
      type: type || 'general',
      timestamp: new Date(),
      read: false
    };

    // Save message to patient's record
    await User.findByIdAndUpdate(
      patientId,
      {
        $push: {
          providerMessages: providerMessage
        }
      }
    );

    // Send push notification to patient
    // (Implementation would depend on your notification service)
    
    res.json({
      message: 'Message sent successfully',
      messageId: providerMessage.timestamp
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Get provider analytics
router.get('/analytics/:providerId', auth, async (req, res) => {
  try {
    const { providerId } = req.params;
    const { timeRange = '30d' } = req.query;

    // Calculate date range
    const days = timeRange === '7d' ? 7 : timeRange === '90d' ? 90 : 30;
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // Get patients for this provider
    const patients = await User.find({ 
      healthcareProvider: providerId,
      role: 'patient' 
    });

    const patientIds = patients.map(p => p._id);

    // Analytics queries
    const [
      healthRecordsCount,
      medicationAdherence,
      emergencyAlerts,
      appUsageStats
    ] = await Promise.all([
      HealthRecord.countDocuments({
        userId: { $in: patientIds },
        createdAt: { $gte: startDate }
      }),
      
      Medication.aggregate([
        {
          $match: {
            userId: { $in: patientIds },
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: null,
            averageAdherence: { $avg: '$adherenceRate' },
            totalMedications: { $sum: 1 }
          }
        }
      ]),
      
      HealthRecord.countDocuments({
        userId: { $in: patientIds },
        type: 'emergency',
        createdAt: { $gte: startDate }
      }),
      
      User.aggregate([
        {
          $match: {
            _id: { $in: patientIds },
            lastActive: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: null,
            activeUsers: { $sum: 1 },
            totalLogins: { $sum: '$loginCount' }
          }
        }
      ])
    ]);

    const analytics = {
      timeRange: `${days} days`,
      patients: {
        total: patients.length,
        active: appUsageStats[0]?.activeUsers || 0,
        engagementRate: ((appUsageStats[0]?.activeUsers || 0) / patients.length * 100).toFixed(1)
      },
      healthData: {
        recordsSubmitted: healthRecordsCount,
        averageRecordsPerPatient: (healthRecordsCount / patients.length).toFixed(1),
        emergencyAlerts: emergencyAlerts
      },
      medications: {
        averageAdherence: medicationAdherence[0]?.averageAdherence?.toFixed(1) || 0,
        totalPrescriptions: medicationAdherence[0]?.totalMedications || 0
      },
      appUsage: {
        totalLogins: appUsageStats[0]?.totalLogins || 0,
        averageLoginsPerUser: ((appUsageStats[0]?.totalLogins || 0) / patients.length).toFixed(1)
      }
    };

    res.json(analytics);
  } catch (error) {
    console.error('Provider analytics error:', error);
    res.status(500).json({ error: 'Failed to load analytics' });
  }
});

// Helper functions
function calculateRiskLevel(patient) {
  // Simple risk calculation based on age, health records, etc.
  let risk = 'low';
  
  if (patient.age > 80) risk = 'medium';
  if (patient.age > 85) risk = 'high';
  
  // Additional risk factors would be calculated here
  
  return risk;
}

function calculateHealthTrends(healthRecords) {
  // Calculate trends for key health metrics
  const trends = {};
  
  const metrics = ['bloodPressure', 'heartRate', 'weight', 'bloodSugar'];
  
  metrics.forEach(metric => {
    const records = healthRecords
      .filter(r => r.data && r.data[metric])
      .slice(0, 10)
      .reverse();
    
    if (records.length >= 2) {
      const latest = records[records.length - 1].data[metric];
      const previous = records[records.length - 2].data[metric];
      
      trends[metric] = {
        current: latest,
        previous: previous,
        trend: latest > previous ? 'up' : latest < previous ? 'down' : 'stable',
        change: ((latest - previous) / previous * 100).toFixed(1)
      };
    }
  });
  
  return trends;
}

function generateCareRecommendations(patient, healthRecords, medications) {
  const recommendations = [];
  
  // Age-based recommendations
  if (patient.age > 75) {
    recommendations.push({
      type: 'preventive',
      priority: 'medium',
      title: 'Regular Health Monitoring',
      description: 'Encourage daily vital signs tracking due to advanced age'
    });
  }
  
  // Medication adherence recommendations
  const avgAdherence = calculateAverageAdherence(medications);
  if (avgAdherence < 80) {
    recommendations.push({
      type: 'medication',
      priority: 'high',
      title: 'Improve Medication Adherence',
      description: `Current adherence rate is ${avgAdherence}%. Consider medication reminders or simplified regimen.`
    });
  }
  
  return recommendations;
}

function identifyRiskFactors(healthRecords) {
  const riskFactors = [];
  
  // Analyze recent health records for risk patterns
  const recentRecords = healthRecords.slice(0, 10);
  
  // Check for concerning vital signs
  recentRecords.forEach(record => {
    if (record.data?.bloodPressure) {
      const [systolic, diastolic] = record.data.bloodPressure.split('/').map(Number);
      if (systolic > 140 || diastolic > 90) {
        riskFactors.push('Hypertension');
      }
    }
  });
  
  return [...new Set(riskFactors)]; // Remove duplicates
}

function calculateOverallHealthStatus(healthRecords) {
  // Simple algorithm to determine overall health status
  const recentRecords = healthRecords.slice(0, 5);
  
  if (recentRecords.length === 0) return 'unknown';
  
  const emergencyRecords = recentRecords.filter(r => r.severity === 'critical').length;
  const warningRecords = recentRecords.filter(r => r.severity === 'warning').length;
  
  if (emergencyRecords > 0) return 'critical';
  if (warningRecords > 2) return 'concerning';
  
  return 'stable';
}

function calculateAverageAdherence(medications) {
  if (medications.length === 0) return 0;
  
  const totalAdherence = medications.reduce((sum, med) => sum + (med.adherenceRate || 0), 0);
  return (totalAdherence / medications.length).toFixed(1);
}

function getMissedDoses(medications) {
  return medications.reduce((total, med) => total + (med.missedDoses || 0), 0);
}

function checkDrugInteractions(medications) {
  // Simplified drug interaction checking
  // In production, this would use a comprehensive drug interaction database
  const interactions = [];
  
  for (let i = 0; i < medications.length; i++) {
    for (let j = i + 1; j < medications.length; j++) {
      // Simple example - check for common interactions
      if (medications[i].name.toLowerCase().includes('warfarin') && 
          medications[j].name.toLowerCase().includes('aspirin')) {
        interactions.push({
          medications: [medications[i].name, medications[j].name],
          severity: 'moderate',
          description: 'Increased bleeding risk'
        });
      }
    }
  }
  
  return interactions;
}

async function generateProviderAlerts(patients) {
  const alerts = [];
  
  // Check for patients who haven't been active recently
  const inactivePatients = patients.filter(p => 
    p.lastActive < new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
  );
  
  if (inactivePatients.length > 0) {
    alerts.push({
      type: 'patient_inactive',
      priority: 'medium',
      count: inactivePatients.length,
      message: `${inactivePatients.length} patients haven't been active in 3+ days`
    });
  }
  
  return alerts;
}

module.exports = router;