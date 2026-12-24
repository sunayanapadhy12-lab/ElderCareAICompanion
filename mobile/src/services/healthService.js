import { authService } from './authService';

class HealthService {
  constructor() {
    this.api = authService.api;
  }

  async getHealthRecords(type = 'all', limit = 20, page = 1, days = 30) {
    try {
      const response = await this.api.get('/health/records', {
        params: { type, limit, page, days }
      });
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async addVitalSigns(vitalSigns, date = null, notes = '') {
    try {
      const response = await this.api.post('/health/vitals', {
        vitalSigns,
        date: date || new Date().toISOString(),
        notes
      });
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async addSymptoms(symptoms, date = null, notes = '', mood = null) {
    try {
      const response = await this.api.post('/health/symptoms', {
        symptoms,
        date: date || new Date().toISOString(),
        notes,
        mood
      });
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async getHealthTrends(days = 30) {
    try {
      const response = await this.api.get('/health/trends', {
        params: { days }
      });
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async getHealthSummary(days = 7) {
    try {
      const response = await this.api.get('/health/summary', {
        params: { days }
      });
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async updateHealthRecord(recordId, updateData) {
    try {
      const response = await this.api.put(`/health/records/${recordId}`, updateData);
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async deleteHealthRecord(recordId) {
    try {
      const response = await this.api.delete(`/health/records/${recordId}`);
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  // Helper methods for health data validation and formatting
  validateVitalSigns(vitalSigns) {
    const errors = {};

    if (vitalSigns.bloodPressure) {
      const { systolic, diastolic } = vitalSigns.bloodPressure;
      if (systolic && (systolic < 70 || systolic > 250)) {
        errors.systolic = 'Systolic pressure should be between 70-250 mmHg';
      }
      if (diastolic && (diastolic < 40 || diastolic > 150)) {
        errors.diastolic = 'Diastolic pressure should be between 40-150 mmHg';
      }
    }

    if (vitalSigns.heartRate?.value) {
      const hr = vitalSigns.heartRate.value;
      if (hr < 30 || hr > 200) {
        errors.heartRate = 'Heart rate should be between 30-200 bpm';
      }
    }

    if (vitalSigns.temperature?.value) {
      const temp = vitalSigns.temperature.value;
      const unit = vitalSigns.temperature.unit;
      
      if (unit === 'fahrenheit' && (temp < 90 || temp > 110)) {
        errors.temperature = 'Temperature should be between 90-110°F';
      } else if (unit === 'celsius' && (temp < 32 || temp > 43)) {
        errors.temperature = 'Temperature should be between 32-43°C';
      }
    }

    if (vitalSigns.weight?.value) {
      const weight = vitalSigns.weight.value;
      if (weight < 50 || weight > 500) {
        errors.weight = 'Weight seems unusual. Please check the value.';
      }
    }

    if (vitalSigns.bloodSugar?.value) {
      const bs = vitalSigns.bloodSugar.value;
      if (bs < 30 || bs > 600) {
        errors.bloodSugar = 'Blood sugar should be between 30-600 mg/dL';
      }
    }

    if (vitalSigns.oxygenSaturation?.value) {
      const o2 = vitalSigns.oxygenSaturation.value;
      if (o2 < 70 || o2 > 100) {
        errors.oxygenSaturation = 'Oxygen saturation should be between 70-100%';
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  formatVitalSigns(vitalSigns) {
    const formatted = {};

    if (vitalSigns.bloodPressure?.systolic && vitalSigns.bloodPressure?.diastolic) {
      formatted.bloodPressure = `${vitalSigns.bloodPressure.systolic}/${vitalSigns.bloodPressure.diastolic} mmHg`;
    }

    if (vitalSigns.heartRate?.value) {
      formatted.heartRate = `${vitalSigns.heartRate.value} bpm`;
    }

    if (vitalSigns.temperature?.value) {
      const unit = vitalSigns.temperature.unit === 'celsius' ? '°C' : '°F';
      formatted.temperature = `${vitalSigns.temperature.value}${unit}`;
    }

    if (vitalSigns.weight?.value) {
      const unit = vitalSigns.weight.unit || 'lbs';
      formatted.weight = `${vitalSigns.weight.value} ${unit}`;
    }

    if (vitalSigns.bloodSugar?.value) {
      formatted.bloodSugar = `${vitalSigns.bloodSugar.value} mg/dL`;
    }

    if (vitalSigns.oxygenSaturation?.value) {
      formatted.oxygenSaturation = `${vitalSigns.oxygenSaturation.value}%`;
    }

    return formatted;
  }

  getHealthScoreColor(score) {
    if (score >= 80) return '#4CAF50'; // Green
    if (score >= 60) return '#FF9800'; // Orange
    return '#F44336'; // Red
  }

  getVitalSignStatus(type, value, unit = null) {
    switch (type) {
      case 'bloodPressure':
        const { systolic, diastolic } = value;
        if (systolic > 140 || diastolic > 90) return { status: 'high', color: '#F44336' };
        if (systolic < 90 || diastolic < 60) return { status: 'low', color: '#FF9800' };
        return { status: 'normal', color: '#4CAF50' };

      case 'heartRate':
        if (value > 100) return { status: 'high', color: '#F44336' };
        if (value < 60) return { status: 'low', color: '#FF9800' };
        return { status: 'normal', color: '#4CAF50' };

      case 'temperature':
        const tempF = unit === 'celsius' ? (value * 9/5) + 32 : value;
        if (tempF > 100.4) return { status: 'fever', color: '#F44336' };
        if (tempF < 95) return { status: 'low', color: '#FF9800' };
        return { status: 'normal', color: '#4CAF50' };

      case 'bloodSugar':
        if (value > 200) return { status: 'very high', color: '#F44336' };
        if (value > 140) return { status: 'high', color: '#FF9800' };
        if (value < 70) return { status: 'low', color: '#FF9800' };
        return { status: 'normal', color: '#4CAF50' };

      case 'oxygenSaturation':
        if (value < 95) return { status: 'low', color: '#F44336' };
        return { status: 'normal', color: '#4CAF50' };

      default:
        return { status: 'unknown', color: '#757575' };
    }
  }

  getSeverityColor(severity) {
    if (severity <= 3) return '#4CAF50'; // Green - mild
    if (severity <= 6) return '#FF9800'; // Orange - moderate
    if (severity <= 8) return '#F44336'; // Red - severe
    return '#9C27B0'; // Purple - very severe
  }

  getMoodColor(moodLevel) {
    if (moodLevel >= 8) return '#4CAF50'; // Green - great
    if (moodLevel >= 6) return '#8BC34A'; // Light green - good
    if (moodLevel >= 4) return '#FF9800'; // Orange - okay
    if (moodLevel >= 2) return '#F44336'; // Red - poor
    return '#9C27B0'; // Purple - very poor
  }
}

export const healthService = new HealthService();