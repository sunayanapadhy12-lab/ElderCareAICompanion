const express = require('express');
const { body, validationResult } = require('express-validator');
const Medication = require('../models/Medication');
const HealthRecord = require('../models/HealthRecord');
const auth = require('../middleware/auth');
const cron = require('node-cron');

const router = express.Router();

// Get all medications for user
router.get('/', auth, async (req, res) => {
  try {
    const { active = 'true' } = req.query;
    const query = { userId: req.userId };
    
    if (active !== 'all') {
      query.isActive = active === 'true';
    }

    const medications = await Medication.find(query)
      .sort({ createdAt: -1 });

    res.json({
      medications,
      count: medications.length
    });
  } catch (error) {
    console.error('Get medications error:', error);
    res.status(500).json({ error: 'Failed to fetch medications' });
  }
});

// Get single medication
router.get('/:id', auth, async (req, res) => {
  try {
    const medication = await Medication.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!medication) {
      return res.status(404).json({ error: 'Medication not found' });
    }

    res.json(medication);
  } catch (error) {
    console.error('Get medication error:', error);
    res.status(500).json({ error: 'Failed to fetch medication' });
  }
});

// Add new medication
router.post('/', auth, [
  body('name').trim().notEmpty().withMessage('Medication name is required'),
  body('type').isIn(['tablet', 'capsule', 'liquid', 'injection', 'cream', 'inhaler', 'drops', 'other'])
    .withMessage('Invalid medication type'),
  body('dosage.amount').notEmpty().withMessage('Dosage amount is required'),
  body('dosage.frequency').notEmpty().withMessage('Dosage frequency is required'),
  body('dosage.times').isArray({ min: 1 }).withMessage('At least one dose time is required'),
  body('startDate').isISO8601().withMessage('Valid start date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const medicationData = {
      ...req.body,
      userId: req.userId
    };

    const medication = new Medication(medicationData);
    await medication.save();

    res.status(201).json({
      message: 'Medication added successfully',
      medication
    });
  } catch (error) {
    console.error('Add medication error:', error);
    res.status(500).json({ error: 'Failed to add medication' });
  }
});

// Update medication
router.put('/:id', auth, [
  body('name').optional().trim().notEmpty().withMessage('Medication name cannot be empty'),
  body('type').optional().isIn(['tablet', 'capsule', 'liquid', 'injection', 'cream', 'inhaler', 'drops', 'other'])
    .withMessage('Invalid medication type')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const medication = await Medication.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!medication) {
      return res.status(404).json({ error: 'Medication not found' });
    }

    res.json({
      message: 'Medication updated successfully',
      medication
    });
  } catch (error) {
    console.error('Update medication error:', error);
    res.status(500).json({ error: 'Failed to update medication' });
  }
});

// Delete medication (soft delete)
router.delete('/:id', auth, async (req, res) => {
  try {
    const medication = await Medication.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { isActive: false },
      { new: true }
    );

    if (!medication) {
      return res.status(404).json({ error: 'Medication not found' });
    }

    res.json({ message: 'Medication deleted successfully' });
  } catch (error) {
    console.error('Delete medication error:', error);
    res.status(500).json({ error: 'Failed to delete medication' });
  }
});

// Get today's medication schedule
router.get('/schedule/today', auth, async (req, res) => {
  try {
    const medications = await Medication.find({
      userId: req.userId,
      isActive: true,
      reminderEnabled: true
    });

    const todaySchedule = [];
    
    medications.forEach(med => {
      const doses = med.getTodaysDoses();
      todaySchedule.push(...doses);
    });

    // Sort by time
    todaySchedule.sort((a, b) => a.time.localeCompare(b.time));

    res.json({
      schedule: todaySchedule,
      date: new Date().toISOString().split('T')[0]
    });
  } catch (error) {
    console.error('Get schedule error:', error);
    res.status(500).json({ error: 'Failed to fetch medication schedule' });
  }
});

// Record medication taken
router.post('/:id/taken', auth, [
  body('timeTaken').optional().isISO8601().withMessage('Invalid time format'),
  body('dosageTaken').optional().notEmpty().withMessage('Dosage taken cannot be empty'),
  body('sideEffects').optional().isArray().withMessage('Side effects must be an array')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const medication = await Medication.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!medication) {
      return res.status(404).json({ error: 'Medication not found' });
    }

    const { timeTaken, dosageTaken, sideEffects, notes } = req.body;

    // Create health record for medication taken
    const healthRecord = new HealthRecord({
      userId: req.userId,
      type: 'medication-taken',
      medicationTaken: [{
        medicationId: medication._id,
        medicationName: medication.name,
        dosageTaken: dosageTaken || medication.dosage.amount,
        timeTaken: timeTaken ? new Date(timeTaken) : new Date(),
        sideEffects: sideEffects || []
      }],
      notes,
      recordedBy: 'user'
    });

    await healthRecord.save();

    // Update stock quantity if tracked
    if (medication.stockQuantity > 0) {
      medication.stockQuantity -= 1;
      await medication.save();
    }

    res.json({
      message: 'Medication intake recorded successfully',
      healthRecord
    });
  } catch (error) {
    console.error('Record medication taken error:', error);
    res.status(500).json({ error: 'Failed to record medication intake' });
  }
});

// Record missed medication
router.post('/:id/missed', auth, async (req, res) => {
  try {
    const medication = await Medication.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!medication) {
      return res.status(404).json({ error: 'Medication not found' });
    }

    const { scheduledTime, reason } = req.body;

    // Create health record for missed medication
    const healthRecord = new HealthRecord({
      userId: req.userId,
      type: 'medication-taken',
      medicationTaken: [{
        medicationId: medication._id,
        medicationName: medication.name,
        dosageTaken: medication.dosage.amount,
        timeTaken: scheduledTime ? new Date(scheduledTime) : new Date(),
        missedDose: true
      }],
      notes: reason ? `Missed dose: ${reason}` : 'Missed dose',
      recordedBy: 'user'
    });

    await healthRecord.save();

    res.json({
      message: 'Missed medication recorded successfully',
      healthRecord
    });
  } catch (error) {
    console.error('Record missed medication error:', error);
    res.status(500).json({ error: 'Failed to record missed medication' });
  }
});

// Get medication adherence stats
router.get('/stats/adherence', auth, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const medicationRecords = await HealthRecord.find({
      userId: req.userId,
      type: 'medication-taken',
      date: { $gte: startDate }
    }).populate('medicationTaken.medicationId');

    const stats = {
      totalDoses: 0,
      takenDoses: 0,
      missedDoses: 0,
      adherenceRate: 0,
      byMedication: {}
    };

    medicationRecords.forEach(record => {
      record.medicationTaken.forEach(med => {
        stats.totalDoses++;
        
        if (med.missedDose) {
          stats.missedDoses++;
        } else {
          stats.takenDoses++;
        }

        const medName = med.medicationName;
        if (!stats.byMedication[medName]) {
          stats.byMedication[medName] = { taken: 0, missed: 0, total: 0 };
        }
        
        stats.byMedication[medName].total++;
        if (med.missedDose) {
          stats.byMedication[medName].missed++;
        } else {
          stats.byMedication[medName].taken++;
        }
      });
    });

    stats.adherenceRate = stats.totalDoses > 0 ? 
      Math.round((stats.takenDoses / stats.totalDoses) * 100) : 100;

    // Calculate adherence rate for each medication
    Object.keys(stats.byMedication).forEach(medName => {
      const med = stats.byMedication[medName];
      med.adherenceRate = med.total > 0 ? 
        Math.round((med.taken / med.total) * 100) : 100;
    });

    res.json(stats);
  } catch (error) {
    console.error('Get adherence stats error:', error);
    res.status(500).json({ error: 'Failed to fetch adherence statistics' });
  }
});

module.exports = router;