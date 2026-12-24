import { authService } from './authService';

class ConversationService {
  constructor() {
    this.api = authService.api;
  }

  async getConversations(page = 1, limit = 20, active = true) {
    try {
      const response = await this.api.get('/conversations', {
        params: { 
          page, 
          limit, 
          active: active ? 'true' : 'all' 
        }
      });
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async getConversation(conversationId) {
    try {
      const response = await this.api.get(`/conversations/${conversationId}`);
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async startConversation(message, type = 'text') {
    try {
      const response = await this.api.post('/conversations', {
        message,
        type
      });
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async sendMessage(conversationId, message, type = 'text') {
    try {
      const response = await this.api.post(`/conversations/${conversationId}/messages`, {
        message,
        type
      });
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async getConversationSummary(conversationId) {
    try {
      const response = await this.api.get(`/conversations/${conversationId}/summary`);
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async deleteConversation(conversationId) {
    try {
      const response = await this.api.delete(`/conversations/${conversationId}`);
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async getAnalytics(days = 30) {
    try {
      const response = await this.api.get('/conversations/analytics/overview', {
        params: { days }
      });
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  // Helper methods for conversation management
  formatMessageTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const minutes = Math.floor((now - date) / (1000 * 60));
      return minutes <= 1 ? 'Just now' : `${minutes} minutes ago`;
    } else if (diffInHours < 24) {
      const hours = Math.floor(diffInHours);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  }

  getEmergencyLevelColor(level) {
    const colors = {
      none: '#4CAF50',
      low: '#8BC34A',
      medium: '#FF9800',
      high: '#F44336',
      critical: '#9C27B0'
    };
    return colors[level] || colors.none;
  }

  getEmergencyLevelText(level) {
    const texts = {
      none: 'Normal',
      low: 'Minor Concern',
      medium: 'Moderate Concern',
      high: 'High Concern',
      critical: 'Critical'
    };
    return texts[level] || texts.none;
  }

  getSentimentColor(sentiment) {
    const colors = {
      positive: '#4CAF50',
      neutral: '#757575',
      negative: '#F44336',
      concerned: '#FF9800'
    };
    return colors[sentiment] || colors.neutral;
  }

  getSentimentIcon(sentiment) {
    const icons = {
      positive: 'sentiment-satisfied',
      neutral: 'sentiment-neutral',
      negative: 'sentiment-dissatisfied',
      concerned: 'warning'
    };
    return icons[sentiment] || icons.neutral;
  }

  getIntentIcon(intent) {
    const icons = {
      medication: 'medication',
      health: 'favorite',
      emergency: 'emergency',
      social: 'chat',
      general: 'help'
    };
    return icons[intent] || icons.general;
  }

  shouldShowEmergencyAlert(conversation) {
    return conversation.context?.emergencyLevel && 
           conversation.context.emergencyLevel !== 'none';
  }

  getConversationPreview(conversation) {
    if (!conversation.messages || conversation.messages.length === 0) {
      return 'No messages yet';
    }

    const lastMessage = conversation.messages[conversation.messages.length - 1];
    const preview = lastMessage.content;
    
    // Truncate long messages
    return preview.length > 100 ? preview.substring(0, 100) + '...' : preview;
  }

  getMessagesByRole(conversation, role) {
    if (!conversation.messages) return [];
    return conversation.messages.filter(msg => msg.role === role);
  }

  getConversationDuration(conversation) {
    if (!conversation.messages || conversation.messages.length < 2) {
      return 0;
    }

    const firstMessage = new Date(conversation.messages[0].timestamp);
    const lastMessage = new Date(conversation.messages[conversation.messages.length - 1].timestamp);
    
    return lastMessage - firstMessage;
  }

  formatDuration(milliseconds) {
    const minutes = Math.floor(milliseconds / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    return `${minutes}m`;
  }

  // Voice message helpers (for future implementation)
  async processVoiceMessage(conversationId, audioUri) {
    try {
      // This would handle voice-to-text conversion
      // For now, return a placeholder
      return {
        success: false,
        message: 'Voice messages not yet implemented'
      };
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  // Conversation suggestions based on context
  getConversationSuggestions(userContext) {
    const suggestions = [
      "How are you feeling today?",
      "Tell me about your medications",
      "I'm feeling worried about something",
      "Can you help me with my health?",
      "I'd like to talk about my day"
    ];

    // Add context-specific suggestions
    if (userContext?.recentSymptoms?.length > 0) {
      suggestions.unshift("I'm still experiencing symptoms");
    }

    if (userContext?.upcomingMedications?.length > 0) {
      suggestions.unshift("Remind me about my medications");
    }

    return suggestions.slice(0, 5); // Return top 5 suggestions
  }
}

export const conversationService = new ConversationService();