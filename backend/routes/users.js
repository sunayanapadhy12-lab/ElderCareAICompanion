const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// Update user profile
router.put('/profile', auth, [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('phone').optional().isMobilePhone().withMessage('Please provide a valid phone number'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Please provide a valid email')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const allowedUpdates = ['name', 'phone', 'address', 'profilePicture'];
    const updates = {};
    
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.userId,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      user
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Update user preferences
router.put('/preferences', auth, [
  body('voiceEnabled').optional().isBoolean().withMessage('voiceEnabled must be boolean'),
  body('fontSize').optional().isIn(['small', 'medium', 'large', 'extra-large']).withMessage('Invalid font size'),
  body('theme').optional().isIn(['light', 'dark', 'high-contrast']).withMessage('Invalid theme'),
  body('language').optional().isString().withMessage('Language must be a string'),
  body('reminderSound').optional().isString().withMessage('Reminder sound must be a string'),
  body('emergencyAutoCall').optional().isBoolean().withMessage('emergencyAutoCall must be boolean'),
  body('locationSharing').optional().isBoolean().withMessage('locationSharing must be boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update preferences
    Object.keys(req.body).forEach(key => {
      if (user.preferences[key] !== undefined || req.body[key] !== undefined) {
        user.preferences[key] = req.body[key];
      }
    });

    await user.save();

    res.json({
      message: 'Preferences updated successfully',
      preferences: user.preferences
    });

  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: 'Failed to update preferences' });
  }
});

// Update medical information
router.put('/medical-info', auth, [
  body('conditions').optional().isArray().withMessage('Conditions must be an array'),
  body('allergies').optional().isArray().withMessage('Allergies must be an array'),
  body('bloodType').optional().isString().withMessage('Blood type must be a string'),
  body('doctorName').optional().isString().withMessage('Doctor name must be a string'),
  body('doctorPhone').optional().isString().withMessage('Doctor phone must be a string'),
  body('insurance').optional().isString().withMessage('Insurance must be a string'),
  body('emergencyMedicalInfo').optional().isString().withMessage('Emergency medical info must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update medical info
    if (!user.medicalInfo) {
      user.medicalInfo = {};
    }

    Object.keys(req.body).forEach(key => {
      user.medicalInfo[key] = req.body[key];
    });

    await user.save();

    res.json({
      message: 'Medical information updated successfully',
      medicalInfo: user.medicalInfo
    });

  } catch (error) {
    console.error('Update medical info error:', error);
    res.status(500).json({ error: 'Failed to update medical information' });
  }
});

// Add emergency contact
router.post('/emergency-contacts', auth, [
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

    res.status(201).json({
      message: 'Emergency contact added successfully',
      emergencyContacts: user.emergencyContacts
    });

  } catch (error) {
    console.error('Add emergency contact error:', error);
    res.status(500).json({ error: 'Failed to add emergency contact' });
  }
});

// Update emergency contact
router.put('/emergency-contacts/:contactId', auth, [
  body('name').optional().trim().notEmpty().withMessage('Contact name cannot be empty'),
  body('relationship').optional().trim().notEmpty().withMessage('Relationship cannot be empty'),
  body('phone').optional().isMobilePhone().withMessage('Valid phone number is required'),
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

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const contact = user.emergencyContacts.id(req.params.contactId);
    if (!contact) {
      return res.status(404).json({ error: 'Emergency contact not found' });
    }

    // If setting as primary, remove primary from others
    if (req.body.isPrimary) {
      user.emergencyContacts.forEach(c => {
        if (c._id.toString() !== req.params.contactId) {
          c.isPrimary = false;
        }
      });
    }

    // Update contact
    Object.keys(req.body).forEach(key => {
      if (contact[key] !== undefined) {
        contact[key] = req.body[key];
      }
    });

    await user.save();

    res.json({
      message: 'Emergency contact updated successfully',
      emergencyContacts: user.emergencyContacts
    });

  } catch (error) {
    console.error('Update emergency contact error:', error);
    res.status(500).json({ error: 'Failed to update emergency contact' });
  }
});

// Delete emergency contact
router.delete('/emergency-contacts/:contactId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const contact = user.emergencyContacts.id(req.params.contactId);
    if (!contact) {
      return res.status(404).json({ error: 'Emergency contact not found' });
    }

    contact.remove();
    await user.save();

    res.json({
      message: 'Emergency contact deleted successfully',
      emergencyContacts: user.emergencyContacts
    });

  } catch (error) {
    console.error('Delete emergency contact error:', error);
    res.status(500).json({ error: 'Failed to delete emergency contact' });
  }
});

// Get user dashboard data
router.get('/dashboard', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // This would typically aggregate data from various collections
    // For now, return basic user info and placeholder data
    const dashboardData = {
      user: {
        name: user.name,
        age: user.age,
        profilePicture: user.profilePicture
      },
      quickStats: {
        emergencyContacts: user.emergencyContacts?.length || 0,
        activeMedications: 0, // Would be calculated from Medication collection
        recentConversations: 0, // Would be calculated from Conversation collection
        healthRecords: 0 // Would be calculated from HealthRecord collection
      },
      preferences: user.preferences,
      lastActive: user.lastActive
    };

    res.json(dashboardData);

  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Update device token for push notifications
router.put('/device-token', auth, [
  body('deviceToken').notEmpty().withMessage('Device token is required'),
  body('platform').optional().isIn(['ios', 'android']).withMessage('Invalid platform')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { deviceToken, platform } = req.body;
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Add device token if not already present
    if (!user.deviceTokens.includes(deviceToken)) {
      user.deviceTokens.push(deviceToken);
      await user.save();
    }

    res.json({
      message: 'Device token updated successfully',
      deviceTokenCount: user.deviceTokens.length
    });

  } catch (error) {
    console.error('Update device token error:', error);
    res.status(500).json({ error: 'Failed to update device token' });
  }
});

// Deactivate account
router.put('/deactivate', auth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      { isActive: false },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Account deactivated successfully',
      user
    });

  } catch (error) {
    console.error('Deactivate account error:', error);
    res.status(500).json({ error: 'Failed to deactivate account' });
  }
});

module.exports = router;