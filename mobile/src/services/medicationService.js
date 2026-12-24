import { authService } from './authService';

class MedicationService {
  constructor() {
    this.api = authService.api;
  }

  async getMedications(active = true) {
    try {
      const response = await this.api.get('/medications', {
        params: { active: active ? 'true' : 'all' }
      });
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async getMedication(id) {
    try {
      const response = await this.api.get(`/medications/${id}`);
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async addMedication(medicationData) {
    try {
      const response = await this.api.post('/medications', medicationData);
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async updateMedication(id, medicationData) {
    try {
      const response = await this.api.put(`/medications/${id}`, medicationData);
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async deleteMedication(id) {
    try {
      const response = await this.api.delete(`/medications/${id}`);
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async getTodaySchedule() {
    try {
      const response = await this.api.get('/medications/schedule/today');
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async markAsTaken(medicationId, data = {}) {
    try {
      const response = await this.api.post(`/medications/${medicationId}/taken`, {
        timeTaken: new Date().toISOString(),
        ...data
      });
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async markAsMissed(medicationId, reason = '') {
    try {
      const response = await this.api.post(`/medications/${medicationId}/missed`, {
        scheduledTime: new Date().toISOString(),
        reason
      });
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  async getAdherenceStats(days = 30) {
    try {
      const response = await this.api.get('/medications/stats/adherence', {
        params: { days }
      });
      return response.data;
    } catch (error) {
      throw authService.handleError(error);
    }
  }

  // Helper methods for medication management
  formatMedicationTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  }

  getNextDoseTime(medication) {
    if (!medication.dosage?.times || medication.dosage.times.length === 0) {
      return null;
    }

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    for (const timeStr of medication.dosage.times) {
      const [hours, minutes] = timeStr.split(':').map(Number);
      const doseTime = hours * 60 + minutes;
      
      if (doseTime > currentTime) {
        const nextDose = new Date(now);
        nextDose.setHours(hours, minutes, 0, 0);
        return nextDose;
      }
    }
    
    // If no dose today, return first dose tomorrow
    const [hours, minutes] = medication.dosage.times[0].split(':').map(Number);
    const nextDose = new Date(now);
    nextDose.setDate(nextDose.getDate() + 1);
    nextDose.setHours(hours, minutes, 0, 0);
    return nextDose;
  }

  getMedicationColor(medication) {
    // Return color based on medication type or custom color
    const colors = {
      tablet: '#2196F3',
      capsule: '#4CAF50',
      liquid: '#FF9800',
      injection: '#F44336',
      cream: '#9C27B0',
      inhaler: '#00BCD4',
      drops: '#3F51B5',
      other: '#795548'
    };
    
    return medication.color || colors[medication.type] || colors.other;
  }

  shouldShowLowStockWarning(medication) {
    return medication.stockQuantity <= medication.lowStockThreshold;
  }

  getDosageInstructions(medication) {
    const { dosage } = medication;
    let instructions = `Take ${dosage.amount} ${dosage.frequency}`;
    
    if (dosage.withFood) {
      instructions += ' with food';
    }
    
    if (dosage.instructions) {
      instructions += `. ${dosage.instructions}`;
    }
    
    return instructions;
  }
}

export const medicationService = new MedicationService();