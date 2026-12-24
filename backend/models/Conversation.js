const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: { 
    type: String, 
    enum: ['user', 'assistant', 'system'], 
    required: true 
  },
  content: { 
    type: String, 
    required: true 
  },
  type: { 
    type: String, 
    enum: ['text', 'voice', 'image'], 
    default: 'text' 
  },
  audioUrl: String, // for voice messages
  imageUrl: String, // for image messages
  metadata: {
    sentiment: String, // positive, negative, neutral, concerned
    intent: String, // medication, emergency, health, general, etc.
    confidence: Number,
    processingTime: Number
  },
  timestamp: { 
    type: Date, 
    default: Date.now 
  }
});

const conversationSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  title: { 
    type: String, 
    default: 'Conversation' 
  },
  messages: [messageSchema],
  context: {
    currentTopic: String,
    userMood: String,
    healthConcerns: [String],
    medicationDiscussed: [String],
    emergencyLevel: { 
      type: String, 
      enum: ['none', 'low', 'medium', 'high', 'critical'], 
      default: 'none' 
    }
  },
  summary: String, // AI-generated summary of conversation
  isActive: { 
    type: Boolean, 
    default: true 
  },
  lastMessageAt: { 
    type: Date, 
    default: Date.now 
  },
  tags: [String], // for categorization
  priority: { 
    type: String, 
    enum: ['low', 'normal', 'high', 'urgent'], 
    default: 'normal' 
  }
}, {
  timestamps: true
});

// Index for efficient queries
conversationSchema.index({ userId: 1, lastMessageAt: -1 });
conversationSchema.index({ userId: 1, isActive: 1 });
conversationSchema.index({ 'context.emergencyLevel': 1 });

// Update last message timestamp
conversationSchema.pre('save', function(next) {
  if (this.messages && this.messages.length > 0) {
    this.lastMessageAt = this.messages[this.messages.length - 1].timestamp;
  }
  next();
});

// Add message method
conversationSchema.methods.addMessage = function(role, content, type = 'text', metadata = {}) {
  const message = {
    role,
    content,
    type,
    metadata,
    timestamp: new Date()
  };
  
  this.messages.push(message);
  this.lastMessageAt = message.timestamp;
  
  return this.save();
};

// Get recent messages
conversationSchema.methods.getRecentMessages = function(limit = 10) {
  return this.messages
    .slice(-limit)
    .map(msg => ({
      role: msg.role,
      content: msg.content,
      type: msg.type,
      timestamp: msg.timestamp
    }));
};

// Check if conversation needs attention
conversationSchema.virtual('needsAttention').get(function() {
  return this.context.emergencyLevel !== 'none' || 
         this.priority === 'urgent' ||
         this.priority === 'high';
});

// Get conversation duration
conversationSchema.virtual('duration').get(function() {
  if (this.messages.length < 2) return 0;
  
  const firstMessage = this.messages[0].timestamp;
  const lastMessage = this.messages[this.messages.length - 1].timestamp;
  
  return lastMessage - firstMessage;
});

conversationSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Conversation', conversationSchema);