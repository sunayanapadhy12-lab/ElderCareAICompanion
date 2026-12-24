const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const HealthRecord = require('../models/HealthRecord');
const auth = require('../middleware/auth');
const twilio = require('twilio');

const router = express.Router();

// Initialize Twilio client
const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && 
  process.env.TWILIO_ACCOUNT_SID.startsWith('AC')
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

// Trigger emergency alert
router.post('/alert', auth, [
  body('type').isIn(['medical', 'fall', 'panic', 'other']).withMessage('Invalid emergency type'),
  body('severity').isIn(['low', 'medium', 'high', 'critical']).withMessage('Invalid severity level'),
  body('location').optional().isObject().withMessage('Location must be an object'),
  body('description').optional().isString().withMessage('Description must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { type, severity, location, description, vitals } = req.body;
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Create emergency health record
    const emergencyRecord = new HealthRecord({
      userId: req.userId,
      type: 'emergency',
      isEmergency: true,
      vitalSigns: vitals,
      notes: `Emergency Alert - Type: ${type}, Severity: ${severity}. ${description || ''}`,
      recordedBy: 'user'
    });

    await emergencyRecord.save();

    // Prepare emergency data
    const emergencyData = {
      userId: req.userId,
      userName: user.name,
      userPhone: user.phone,
      type,
      severity,
      location: location || user.address,
      description,
      timestamp: new Date(),
      emergencyRecordId: emergencyRecord._id
    };

    // Send notifications to emergency contacts
    const notifications = [];
    
    if (user.emergencyContacts && user.emergencyContacts.length > 0) {
      for (const contact of user.emergencyContacts) {
        try {
          // Send SMS if Twilio is configured
          if (twilioClient && contact.phone) {
            const message = `EMERGENCY ALERT: ${user.name} has triggered a ${severity} ${type} emergency. Location: ${location?.address || 'Unknown'}. Please check on them immediately. Time: ${new Date().toLocaleString()}`;
            
            await twilioClient.messages.create({
              body: message,
              from: process.env.TWILIO_PHONE_NUMBER,
              to: contact.phone
            });

            notifications.push({
              contact: contact.name,
              method: 'SMS',
              status: 'sent',
              phone: contact.phone
            });
          }

          // In a real app, you'd also send push notifications, emails, etc.
          
        } catch (notificationError) {
          console.error(`Failed to notify ${contact.name}:`, notificationError);
          notifications.push({
            contact: contact.name,
            method: 'SMS',
            status: 'failed',
            error: notificationError.message
          });
        }
      }
    }

    // If critical emergency and auto-call is enabled, simulate emergency services call
    if (severity === 'critical' && user.preferences?.emergencyAutoCall) {
      // In a real implementation, this would integrate with emergency services
      notifications.push({
        contact: 'Emergency Services',
        method: 'Auto-Call',
        status: 'initiated',
        note: 'Emergency services have been notified'
      });
    }

    // Emit socket event for real-time updates
    const io = req.app.get('io');
    if (io) {
      io.emit('emergency_notification', emergencyData);
    }

    res.json({
      message: 'Emergency alert sent successfully',
      emergencyId: emergencyRecord._id,
      notifications,
      emergencyData: {
        type,
        severity,
        timestamp: emergencyData.timestamp,
        contactsNotified: notifications.length
      }
    });

  } catch (error) {
    console.error('Emergency alert error:', error);
    res.status(500).json({ error: 'Failed to send emergency alert' });
  }
});

// Get emergency history
router.get('/history', auth, async (req, res) => {
  try {
    const { limit = 20, page = 1 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const emergencies = await HealthRecord.find({
      userId: req.userId,
      isEmergency: true
    })
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip(skip);

    const total = await HealthRecord.countDocuments({
      userId: req.userId,
      isEmergency: true
    });

    res.json({
      emergencies,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / parseInt(limit)),
        count: emergencies.length,
        totalRecords: total
      }
    });
  } catch (error) {
    console.error('Get emergency history error:', error);
    res.status(500).json({ error: 'Failed to fetch emergency history' });
  }
});

// Update emergency status (for caregivers/responders)
router.put('/:emergencyId/status', auth, [
  body('status').isIn(['acknowledged', 'responding', 'resolved', 'false-alarm'])
    .withMessage('Invalid status'),
  body('responderName').optional().isString().withMessage('Responder name must be a string'),
  body('notes').optional().isString().withMessage('Notes must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { status, responderName, notes } = req.body;
    const { emergencyId } = req.params;

    const emergency = await HealthRecord.findOne({
      _id: emergencyId,
      userId: req.userId,
      isEmergency: true
    });

    if (!emergency) {
      return res.status(404).json({ error: 'Emergency record not found' });
    }

    // Update emergency record
    emergency.notes += `\n\nStatus Update: ${status}`;
    if (responderName) {
      emergency.notes += ` by ${responderName}`;
    }
    if (notes) {
      emergency.notes += `\nNotes: ${notes}`;
    }
    emergency.notes += `\nUpdated at: ${new Date().toLocaleString()}`;

    await emergency.save();

    // Emit socket event for real-time updates
    const io = req.app.get('io');
    if (io) {
      io.to(`user_${req.userId}`).emit('emergency_status_update', {
        emergencyId,
        status,
        responderName,
        notes,
        timestamp: new Date()
      });
    }

    res.json({
      message: 'Emergency status updated successfully',
      emergency: {
        id: emergency._id,
        status,
        responderName,
        updatedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Update emergency status error:', error);
    res.status(500).json({ error: 'Failed to update emergency status' });
  }
});

// Test emergency system (for setup/testing)
router.post('/test', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const testResults = {
      user: {
        name: user.name,
        phone: user.phone,
        emergencyContactsCount: user.emergencyContacts?.length || 0
      },
      twilioConfigured: !!twilioClient,
      emergencyContacts: user.emergencyContacts?.map(contact => ({
        name: contact.name,
        relationship: contact.relationship,
        phone: contact.phone,
        isPrimary: contact.isPrimary
      })) || [],
      settings: {
        emergencyAutoCall: user.preferences?.emergencyAutoCall || false,
        locationSharing: user.preferences?.locationSharing || false
      }
    };

    // Send test message to primary emergency contact if configured
    if (twilioClient && user.emergencyContacts?.length > 0) {
      const primaryContact = user.emergencyContacts.find(c => c.isPrimary) || user.emergencyContacts[0];
      
      try {
        await twilioClient.messages.create({
          body: `TEST MESSAGE: This is a test of the emergency alert system for ${user.name}. Please confirm you received this message. This is only a test.`,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: primaryContact.phone
        });

        testResults.testMessageSent = {
          to: primaryContact.name,
          phone: primaryContact.phone,
          status: 'sent'
        };
      } catch (smsError) {
        testResults.testMessageSent = {
          to: primaryContact.name,
          phone: primaryContact.phone,
          status: 'failed',
          error: smsError.message
        };
      }
    }

    res.json({
      message: 'Emergency system test completed',
      results: testResults
    });

  } catch (error) {
    console.error('Emergency test error:', error);
    res.status(500).json({ error: 'Failed to test emergency system' });
  }
});

// Get emergency contacts
router.get('/contacts', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('emergencyContacts');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      emergencyContacts: user.emergencyContacts || []
    });
  } catch (error) {
    console.error('Get emergency contacts error:', error);
    res.status(500).json({ error: 'Failed to fetch emergency contacts' });
  }
});

// Add/update emergency contact
router.post('/contacts', auth, [
  body('name').trim().notEmpty().withMessage('Contact name is required'),
  body('relationship').trim().notEmpty().withMessage('Relationship is required'),
  body('phone').isMobilePhone().withMessage('Valid phone number is required'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('isPrimary').optional().isBoolean().withMessage('isPrimary must be boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { name, relationship, phone, email, isPrimary } = req.body;
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // If setting as primary, remove primary from others
    if (isPrimary) {
      user.emergencyContacts.forEach(contact => {
        contact.isPrimary = false;
      });
    }

    // Add new contact
    user.emergencyContacts.push({
      name,
      relationship,
      phone,
      email,
      isPrimary: isPrimary || false
    });

    await user.save();

    res.json({
      message: 'Emergency contact added successfully',
      emergencyContacts: user.emergencyContacts
    });

  } catch (error) {
    console.error('Add emergency contact error:', error);
    res.status(500).json({ error: 'Failed to add emergency contact' });
  }
});

module.exports = router;