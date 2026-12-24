import { authService } from './authService';

class EmergencyService {
  constructor() {
    this.api = authService.api;
  }

  async triggerEmergency(emergencyData) {
    try {
      const response = await this.api.post('/emergency/alert', emergencyData);
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async getEmergencyHistory(limit = 20, page = 1) {
    try {
      const response = await this.api.get('/emergency/history', {
        params: { limit, page }
      });
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async updateEmergencyStatus(emergencyId, status, responderName = '', notes = '') {
    try {
      const response = await this.api.put(`/emergency/${emergencyId}/status`, {
        status,
        responderName,
        notes
      });
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async testEmergencySystem() {
    try {
      const response = await this.api.post('/emergency/test');
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async getEmergencyContacts() {
    try {
      const response = await this.api.get('/emergency/contacts');
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async addEmergencyContact(contactData) {
    try {
      const response = await this.api.post('/emergency/contacts', contactData);
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  // Helper methods for emergency management
  getEmergencyTypeIcon(type) {
    const icons = {
      medical: 'local-hospital',
      fall: 'warning',
      panic: 'psychology',
      fire: 'local-fire-department',
      other: 'emergency'
    };
    return icons[type] || icons.other;
  }

  getEmergencyTypeColor(type) {
    const colors = {
      medical: '#F44336',
      fall: '#FF9800',
      panic: '#9C27B0',
      fire: '#FF5722',
      other: '#607D8B'
    };
    return colors[type] || colors.other;
  }

  getSeverityColor(severity) {
    const colors = {
      low: '#4CAF50',
      medium: '#FF9800',
      high: '#F44336',
      critical: '#9C27B0'
    };
    return colors[severity] || colors.medium;
  }

  getSeverityText(severity) {
    const texts = {
      low: 'Low Priority',
      medium: 'Medium Priority',
      high: 'High Priority',
      critical: 'Critical'
    };
    return texts[severity] || texts.medium;
  }

  formatEmergencyTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = (now - date) / (1000 * 60);

    if (diffInMinutes < 1) {
      return 'Just now';
    } else if (diffInMinutes < 60) {
      return `${Math.floor(diffInMinutes)} minutes ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)} hours ago`;
    } else {
      return date.toLocaleDateString();
    }
  }

  // Emergency validation
  validateEmergencyData(emergencyData) {
    const errors = {};

    if (!emergencyData.type) {
      errors.type = 'Emergency type is required';
    }

    if (!emergencyData.severity) {
      errors.severity = 'Emergency severity is required';
    }

    const validTypes = ['medical', 'fall', 'panic', 'fire', 'other'];
    if (emergencyData.type && !validTypes.includes(emergencyData.type)) {
      errors.type = 'Invalid emergency type';
    }

    const validSeverities = ['low', 'medium', 'high', 'critical'];
    if (emergencyData.severity && !validSeverities.includes(emergencyData.severity)) {
      errors.severity = 'Invalid emergency severity';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  // Location helpers
  async getCurrentLocation() {
    try {
      // This would use Expo Location in a real implementation
      return {
        latitude: 0,
        longitude: 0,
        address: 'Location not available'
      };
    } catch (error) {
      console.error('Error getting location:', error);
      return null;
    }
  }

  // Emergency contact validation
  validateEmergencyContact(contact) {
    const errors = {};

    if (!contact.name || !contact.name.trim()) {
      errors.name = 'Contact name is required';
    }

    if (!contact.phone || !contact.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!/^\+?[\d\s\-\(\)]+$/.test(contact.phone)) {
      errors.phone = 'Invalid phone number format';
    }

    if (!contact.relationship || !contact.relationship.trim()) {
      errors.relationship = 'Relationship is required';
    }

    if (contact.email && !/\S+@\S+\.\S+/.test(contact.email)) {
      errors.email = 'Invalid email format';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  // Emergency response helpers
  getRecommendedActions(emergencyType, severity) {
    const actions = {
      medical: {
        critical: [
          'Call 911 immediately',
          'Stay calm and follow dispatcher instructions',
          'Prepare medical information',
          'Unlock door for emergency responders'
        ],
        high: [
          'Contact your doctor',
          'Call emergency contact',
          'Monitor symptoms closely',
          'Prepare to call 911 if worsening'
        ],
        medium: [
          'Contact your doctor',
          'Rest and monitor symptoms',
          'Call emergency contact if needed'
        ],
        low: [
          'Monitor symptoms',
          'Contact doctor if symptoms persist',
          'Rest and stay hydrated'
        ]
      },
      fall: {
        critical: [
          'Do not move if injured',
          'Call 911 immediately',
          'Stay still until help arrives'
        ],
        high: [
          'Assess for injuries',
          'Call for help if unable to get up',
          'Move slowly if able'
        ],
        medium: [
          'Check for injuries',
          'Get up slowly if able',
          'Rest and monitor'
        ],
        low: [
          'Take your time getting up',
          'Check for any pain or discomfort',
          'Be more careful moving around'
        ]
      },
      panic: {
        critical: [
          'Focus on breathing slowly',
          'Call emergency contact',
          'Find a safe, quiet place',
          'Consider calling crisis hotline'
        ],
        high: [
          'Practice deep breathing',
          'Call someone you trust',
          'Use coping techniques',
          'Consider professional help'
        ],
        medium: [
          'Take slow, deep breaths',
          'Try relaxation techniques',
          'Call a friend or family member'
        ],
        low: [
          'Practice breathing exercises',
          'Try to relax',
          'Engage in calming activities'
        ]
      }
    };

    return actions[emergencyType]?.[severity] || [
      'Stay calm',
      'Call for help if needed',
      'Follow safety procedures'
    ];
  }
}

export const emergencyService = new EmergencyService();