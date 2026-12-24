const express = require('express');
const { body, validationResult } = require('express-validator');
const HealthRecord = require('../models/HealthRecord');
const User = require('../models/User');
const auth = require('../middleware/auth');
const aiService = require('../services/aiService');

const router = express.Router();

// Get health records
router.get('/records', auth, async (req, res) => {
  try {
    const { type, limit = 20, page = 1, days = 30 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    const query = { 
      userId: req.userId,
      date: { $gte: startDate }
    };
    
    if (type && type !== 'all') {
      query.type = type;
    }

    const records = await HealthRecord.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await HealthRecord.countDocuments(query);

    res.json({
      records,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / parseInt(limit)),
        count: records.length,
        totalRecords: total
      }
    });
  } catch (error) {
    console.error('Get health records error:', error);
    res.status(500).json({ error: 'Failed to fetch health records' });
  }
});

// Add vital signs
router.post('/vitals', auth, [
  body('vitalSigns').isObject().withMessage('Vital signs data is required'),
  body('date').optional().isISO8601().withMessage('Invalid date format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { vitalSigns, date, notes } = req.body;

    const healthRecord = new HealthRecord({
      userId: req.userId,
      type: 'vitals',
      date: date ? new Date(date) : new Date(),
      vitalSigns,
      notes,
      recordedBy: 'user'
    });

    // Check for vital sign alerts
    const alerts = healthRecord.checkVitalAlerts();
    if (alerts.length > 0) {
      healthRecord.alertsTriggered = alerts;
      healthRecord.isEmergency = alerts.some(alert => 
        alert.includes('Very high') || alert.includes('Low oxygen')
      );
    }

    await healthRecord.save();

    // If emergency detected, emit socket event
    if (healthRecord.isEmergency) {
      const io = req.app.get('io');
      if (io) {
        io.to(`user_${req.userId}`).emit('health_emergency', {
          recordId: healthRecord._id,
          alerts,
          vitalSigns
        });
      }
    }

    res.status(201).json({
      message: 'Vital signs recorded successfully',
      record: healthRecord,
      alerts: alerts.length > 0 ? alerts : undefined
    });

  } catch (error) {
    console.error('Add vitals error:', error);
    res.status(500).json({ error: 'Failed to record vital signs' });
  }
});

// Add symptoms
router.post('/symptoms', auth, [
  body('symptoms').isArray({ min: 1 }).withMessage('At least one symptom is required'),
  body('symptoms.*.name').notEmpty().withMessage('Symptom name is required'),
  body('symptoms.*.severity').isInt({ min: 1, max: 10 }).withMessage('Severity must be 1-10'),
  body('date').optional().isISO8601().withMessage('Invalid date format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { symptoms, date, notes, mood } = req.body;
    const user = await User.findById(req.userId);

    const healthRecord = new HealthRecord({
      userId: req.userId,
      type: 'symptoms',
      date: date ? new Date(date) : new Date(),
      symptoms,
      mood,
      notes,
      recordedBy: 'user'
    });

    // Check for high severity symptoms
    const highSeveritySymptoms = symptoms.filter(s => s.severity >= 8);
    if (highSeveritySymptoms.length > 0) {
      healthRecord.isEmergency = true;
      healthRecord.alertsTriggered = [`High severity symptoms: ${highSeveritySymptoms.map(s => s.name).join(', ')}`];
    }

    await healthRecord.save();

    // Generate AI health advice
    let healthAdvice = null;
    try {
      const symptomNames = symptoms.map(s => s.name);
      healthAdvice = await aiService.generateHealthAdvice(symptomNames, {
        age: user.age,
        conditions: user.medicalInfo?.conditions
      });
    } catch (adviceError) {
      console.error('Health advice generation error:', adviceError);
    }

    res.status(201).json({
      message: 'Symptoms recorded successfully',
      record: healthRecord,
      healthAdvice,
      recommendation: highSeveritySymptoms.length > 0 ? 
        'Consider contacting your doctor due to high severity symptoms' : null
    });

  } catch (error) {
    console.error('Add symptoms error:', error);
    res.status(500).json({ error: 'Failed to record symptoms' });
  }
});

// Get health trends
router.get('/trends', auth, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    
    const trends = await HealthRecord.getHealthTrends(req.userId, parseInt(days));
    
    // Calculate averages and trends
    const analytics = {
      bloodPressure: {
        data: trends.bloodPressure,
        average: trends.bloodPressure.length > 0 ? {
          systolic: Math.round(trends.bloodPressure.reduce((sum, bp) => sum + bp.systolic, 0) / trends.bloodPressure.length),
          diastolic: Math.round(trends.bloodPressure.reduce((sum, bp) => sum + bp.diastolic, 0) / trends.bloodPressure.length)
        } : null,
        trend: calculateTrend(trends.bloodPressure.map(bp => bp.systolic))
      },
      heartRate: {
        data: trends.heartRate,
        average: trends.heartRate.length > 0 ? 
          Math.round(trends.heartRate.reduce((sum, hr) => sum + hr.value, 0) / trends.heartRate.length) : null,
        trend: calculateTrend(trends.heartRate.map(hr => hr.value))
      },
      weight: {
        data: trends.weight,
        average: trends.weight.length > 0 ? 
          Math.round(trends.weight.reduce((sum, w) => sum + w.value, 0) / trends.weight.length * 10) / 10 : null,
        trend: calculateTrend(trends.weight.map(w => w.value))
      }
    };

    res.json(analytics);

  } catch (error) {
    console.error('Get health trends error:', error);
    res.status(500).json({ error: 'Failed to fetch health trends' });
  }
});

// Get health summary
router.get('/summary', auth, async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const records = await HealthRecord.find({
      userId: req.userId,
      date: { $gte: startDate }
    }).sort({ date: -1 });

    const summary = {
      totalRecords: records.length,
      recordTypes: {},
      emergencyAlerts: 0,
      recentVitals: null,
      recentSymptoms: [],
      averageMood: null,
      healthScore: 85 // Placeholder - would be calculated based on various factors
    };

    // Analyze records
    let moodSum = 0;
    let moodCount = 0;

    records.forEach(record => {
      // Count record types
      summary.recordTypes[record.type] = (summary.recordTypes[record.type] || 0) + 1;
      
      // Count emergency alerts
      if (record.isEmergency) {
        summary.emergencyAlerts++;
      }

      // Get most recent vitals
      if (record.type === 'vitals' && record.vitalSigns && !summary.recentVitals) {
        summary.recentVitals = {
          date: record.date,
          bloodPressure: record.vitalSigns.bloodPressure,
          heartRate: record.vitalSigns.heartRate,
          temperature: record.vitalSigns.temperature
        };
      }

      // Collect recent symptoms
      if (record.type === 'symptoms' && record.symptoms) {
        summary.recentSymptoms.push(...record.symptoms.map(s => ({
          name: s.name,
          severity: s.severity,
          date: record.date
        })));
      }

      // Calculate average mood
      if (record.mood && record.mood.level) {
        moodSum += record.mood.level;
        moodCount++;
      }
    });

    if (moodCount > 0) {
      summary.averageMood = Math.round(moodSum / moodCount * 10) / 10;
    }

    // Limit recent symptoms to 5 most recent
    summary.recentSymptoms = summary.recentSymptoms
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    res.json(summary);

  } catch (error) {
    console.error('Get health summary error:', error);
    res.status(500).json({ error: 'Failed to fetch health summary' });
  }
});

// Update health record
router.put('/records/:id', auth, async (req, res) => {
  try {
    const record = await HealthRecord.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!record) {
      return res.status(404).json({ error: 'Health record not found' });
    }

    res.json({
      message: 'Health record updated successfully',
      record
    });
  } catch (error) {
    console.error('Update health record error:', error);
    res.status(500).json({ error: 'Failed to update health record' });
  }
});

// Delete health record
router.delete('/records/:id', auth, async (req, res) => {
  try {
    const record = await HealthRecord.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!record) {
      return res.status(404).json({ error: 'Health record not found' });
    }

    res.json({ message: 'Health record deleted successfully' });
  } catch (error) {
    console.error('Delete health record error:', error);
    res.status(500).json({ error: 'Failed to delete health record' });
  }
});

// Helper function to calculate trend
function calculateTrend(values) {
  if (values.length < 2) return 'stable';
  
  const recent = values.slice(-3); // Last 3 values
  const older = values.slice(0, -3); // Earlier values
  
  if (recent.length === 0 || older.length === 0) return 'stable';
  
  const recentAvg = recent.reduce((sum, val) => sum + val, 0) / recent.length;
  const olderAvg = older.reduce((sum, val) => sum + val, 0) / older.length;
  
  const change = ((recentAvg - olderAvg) / olderAvg) * 100;
  
  if (change > 5) return 'increasing';
  if (change < -5) return 'decreasing';
  return 'stable';
}

module.exports = router;