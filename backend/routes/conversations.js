const express = require('express');
const { body, validationResult } = require('express-validator');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const auth = require('../middleware/auth');
const aiService = require('../services/aiService');
const speechService = require('../services/speechService');

const router = express.Router();

// Get user's conversations
router.get('/', auth, async (req, res) => {
  try {
    const { limit = 20, page = 1, active = 'true' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const query = { userId: req.userId };
    if (active !== 'all') {
      query.isActive = active === 'true';
    }

    const conversations = await Conversation.find(query)
      .sort({ lastMessageAt: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .select('title lastMessageAt context.currentTopic context.emergencyLevel priority');

    const total = await Conversation.countDocuments(query);

    res.json({
      conversations,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / parseInt(limit)),
        count: conversations.length,
        totalRecords: total
      }
    });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

// Get specific conversation
router.get('/:id', auth, async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    res.json(conversation);
  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({ error: 'Failed to fetch conversation' });
  }
});

// Start new conversation
router.post('/', auth, [
  body('message').trim().notEmpty().withMessage('Initial message is required'),
  body('type').optional().isIn(['text', 'voice']).withMessage('Invalid message type')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { message, type = 'text' } = req.body;
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Create new conversation
    const conversation = new Conversation({
      userId: req.userId,
      title: message.length > 50 ? message.substring(0, 50) + '...' : message,
      messages: [{
        role: 'user',
        content: message,
        type,
        timestamp: new Date()
      }]
    });

    // Get AI response
    try {
      const aiResponse = await aiService.generateResponse(message, user, conversation);
      
      await conversation.addMessage('assistant', aiResponse.content, 'text', {
        sentiment: aiResponse.sentiment,
        intent: aiResponse.intent,
        confidence: aiResponse.confidence,
        processingTime: aiResponse.processingTime
      });

      // Update conversation context
      conversation.context = {
        currentTopic: aiResponse.topic || 'general',
        userMood: aiResponse.userMood || 'neutral',
        emergencyLevel: aiResponse.emergencyLevel || 'none'
      };

      await conversation.save();

      res.status(201).json({
        message: 'Conversation started successfully',
        conversation,
        aiResponse: aiResponse.content
      });

    } catch (aiError) {
      console.error('AI response error:', aiError);
      
      // Save conversation even if AI fails
      await conversation.save();
      
      res.status(201).json({
        message: 'Conversation started successfully',
        conversation,
        aiResponse: "I'm here to help you. How are you feeling today?",
        warning: 'AI service temporarily unavailable'
      });
    }

  } catch (error) {
    console.error('Start conversation error:', error);
    res.status(500).json({ error: 'Failed to start conversation' });
  }
});

// Send message to existing conversation
router.post('/:id/messages', auth, [
  body('message').trim().notEmpty().withMessage('Message is required'),
  body('type').optional().isIn(['text', 'voice']).withMessage('Invalid message type')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { message, type = 'text' } = req.body;
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const user = await User.findById(req.userId);

    // Add user message
    await conversation.addMessage('user', message, type);

    // Get AI response
    try {
      const aiResponse = await aiService.generateResponse(message, user, conversation);
      
      await conversation.addMessage('assistant', aiResponse.content, 'text', {
        sentiment: aiResponse.sentiment,
        intent: aiResponse.intent,
        confidence: aiResponse.confidence,
        processingTime: aiResponse.processingTime
      });

      // Update conversation context
      conversation.context = {
        ...conversation.context,
        currentTopic: aiResponse.topic || conversation.context.currentTopic,
        userMood: aiResponse.userMood || conversation.context.userMood,
        emergencyLevel: aiResponse.emergencyLevel || conversation.context.emergencyLevel
      };

      // Check if emergency level increased
      if (aiResponse.emergencyLevel && aiResponse.emergencyLevel !== 'none') {
        conversation.priority = aiResponse.emergencyLevel === 'critical' ? 'urgent' : 'high';
        
        // Emit socket event for emergency detection
        const io = req.app.get('io');
        if (io) {
          io.to(`user_${req.userId}`).emit('emergency_detected', {
            conversationId: conversation._id,
            emergencyLevel: aiResponse.emergencyLevel,
            message: aiResponse.emergencyMessage
          });
        }
      }

      await conversation.save();

      res.json({
        message: 'Message sent successfully',
        aiResponse: aiResponse.content,
        conversation: {
          id: conversation._id,
          context: conversation.context,
          priority: conversation.priority
        }
      });

    } catch (aiError) {
      console.error('AI response error:', aiError);
      
      // Provide fallback response
      const fallbackResponse = "I'm having trouble processing that right now. Can you tell me more about how you're feeling?";
      await conversation.addMessage('assistant', fallbackResponse, 'text');
      await conversation.save();
      
      res.json({
        message: 'Message sent successfully',
        aiResponse: fallbackResponse,
        warning: 'AI service temporarily unavailable'
      });
    }

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Process voice message
router.post('/:id/voice', auth, async (req, res) => {
  try {
    // This would handle voice file upload and processing
    // For now, return a placeholder response
    res.json({
      message: 'Voice processing not yet implemented',
      suggestion: 'Please use text messages for now'
    });
  } catch (error) {
    console.error('Voice message error:', error);
    res.status(500).json({ error: 'Failed to process voice message' });
  }
});

// Get conversation summary
router.get('/:id/summary', auth, async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // Generate summary if not exists
    if (!conversation.summary && conversation.messages.length > 5) {
      try {
        const summary = await aiService.generateSummary(conversation);
        conversation.summary = summary;
        await conversation.save();
      } catch (summaryError) {
        console.error('Summary generation error:', summaryError);
      }
    }

    res.json({
      summary: conversation.summary || 'No summary available yet',
      messageCount: conversation.messages.length,
      duration: conversation.duration,
      context: conversation.context
    });

  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({ error: 'Failed to get conversation summary' });
  }
});

// Delete conversation
router.delete('/:id', auth, async (req, res) => {
  try {
    const conversation = await Conversation.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { isActive: false },
      { new: true }
    );

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    res.json({ message: 'Conversation deleted successfully' });
  } catch (error) {
    console.error('Delete conversation error:', error);
    res.status(500).json({ error: 'Failed to delete conversation' });
  }
});

// Get conversation analytics
router.get('/analytics/overview', auth, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const conversations = await Conversation.find({
      userId: req.userId,
      createdAt: { $gte: startDate }
    });

    const analytics = {
      totalConversations: conversations.length,
      totalMessages: conversations.reduce((sum, conv) => sum + conv.messages.length, 0),
      averageMessagesPerConversation: 0,
      moodDistribution: {},
      topicDistribution: {},
      emergencyAlerts: 0,
      averageResponseTime: 0
    };

    if (conversations.length > 0) {
      analytics.averageMessagesPerConversation = Math.round(analytics.totalMessages / conversations.length);

      // Analyze moods and topics
      conversations.forEach(conv => {
        if (conv.context.userMood) {
          analytics.moodDistribution[conv.context.userMood] = 
            (analytics.moodDistribution[conv.context.userMood] || 0) + 1;
        }
        
        if (conv.context.currentTopic) {
          analytics.topicDistribution[conv.context.currentTopic] = 
            (analytics.topicDistribution[conv.context.currentTopic] || 0) + 1;
        }

        if (conv.context.emergencyLevel !== 'none') {
          analytics.emergencyAlerts++;
        }
      });
    }

    res.json(analytics);

  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch conversation analytics' });
  }
});

module.exports = router;