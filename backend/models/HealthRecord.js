const mongoose = require('mongoose');

const vitalSignsSchema = new mongoose.Schema({
  bloodPressure: {
    systolic: Number,
    diastolic: Number,
    unit: { type: String, default: 'mmHg' }
  },
  heartRate: {
    value: Number,
    unit: { type: String, default: 'bpm' }
  },
  temperature: {
    value: Number,
    unit: { type: String, enum: ['celsius', 'fahrenheit'], default: 'fahrenheit' }
  },
  weight: {
    value: Number,
    unit: { type: String, enum: ['kg', 'lbs'], default: 'lbs' }
  },
  bloodSugar: {
    value: Number,
    unit: { type: String, default: 'mg/dL' },
    testType: { type: String, enum: ['fasting', 'random', 'post-meal'], default: 'random' }
  },
  oxygenSaturation: {
    value: Number,
    unit: { type: String, default: '%' }
  }
});

const symptomSchema = new mongoose.Schema({
  name: { type: String, required: true },
  severity: { type: Number, min: 1, max: 10, required: true },
  description: String,
  duration: String, // e.g., "2 hours", "3 days"
  triggers: [String],
  relievingFactors: [String]
});

const healthRecordSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  date: { 
    type: Date, 
    required: true,
    default: Date.now
  },
  type: { 
    type: String, 
    enum: ['vitals', 'symptoms', 'medication-taken', 'doctor-visit', 'emergency', 'general'],
    required: true
  },
  vitalSigns: vitalSignsSchema,
  symptoms: [symptomSchema],
  medicationTaken: [{
    medicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Medication' },
    medicationName: String,
    dosageTaken: String,
    timeTaken: Date,
    missedDose: { type: Boolean, default: false },
    sideEffects: [String]
  }],
  mood: {
    level: { type: Number, min: 1, max: 10 },
    description: String,
    factors: [String] // what affected mood
  },
  sleepQuality: {
    hours: Number,
    quality: { type: Number, min: 1, max: 10 },
    disturbances: [String]
  },
  activityLevel: {
    steps: Number,
    exerciseMinutes: Number,
    activities: [String]
  },
  notes: String,
  attachments: [String], // URLs to images, documents
  recordedBy: { 
    type: String, 
    enum: ['user', 'caregiver', 'device', 'ai-assistant'], 
    default: 'user' 
  },
  isEmergency: { 
    type: Boolean, 
    default: false 
  },
  alertsTriggered: [String], // what alerts this record triggered
  reviewedBy: {
    caregiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewDate: Date,
    notes: String
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
healthRecordSchema.index({ userId: 1, date: -1 });
healthRecordSchema.index({ userId: 1, type: 1, date: -1 });
healthRecordSchema.index({ userId: 1, isEmergency: 1 });

// Check if vitals are within normal ranges
healthRecordSchema.methods.checkVitalAlerts = function() {
  const alerts = [];
  
  if (this.vitalSigns) {
    const { bloodPressure, heartRate, temperature, bloodSugar, oxygenSaturation } = this.vitalSigns;
    
    // Blood pressure alerts
    if (bloodPressure && bloodPressure.systolic && bloodPressure.diastolic) {
      if (bloodPressure.systolic > 140 || bloodPressure.diastolic > 90) {
        alerts.push('High blood pressure detected');
      }
      if (bloodPressure.systolic < 90 || bloodPressure.diastolic < 60) {
        alerts.push('Low blood pressure detected');
      }
    }
    
    // Heart rate alerts
    if (heartRate && heartRate.value) {
      if (heartRate.value > 100) {
        alerts.push('High heart rate detected');
      }
      if (heartRate.value < 60) {
        alerts.push('Low heart rate detected');
      }
    }
    
    // Temperature alerts
    if (temperature && temperature.value) {
      const tempF = temperature.unit === 'celsius' ? (temperature.value * 9/5) + 32 : temperature.value;
      if (tempF > 100.4) {
        alerts.push('Fever detected');
      }
      if (tempF < 95) {
        alerts.push('Low body temperature detected');
      }
    }
    
    // Blood sugar alerts
    if (bloodSugar && bloodSugar.value) {
      if (bloodSugar.testType === 'fasting' && bloodSugar.value > 126) {
        alerts.push('High fasting blood sugar');
      }
      if (bloodSugar.value > 200) {
        alerts.push('Very high blood sugar');
      }
      if (bloodSugar.value < 70) {
        alerts.push('Low blood sugar');
      }
    }
    
    // Oxygen saturation alerts
    if (oxygenSaturation && oxygenSaturation.value < 95) {
      alerts.push('Low oxygen saturation');
    }
  }
  
  return alerts;
};

// Get health trends
healthRecordSchema.statics.getHealthTrends = async function(userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const records = await this.find({
    userId,
    date: { $gte: startDate },
    type: 'vitals'
  }).sort({ date: 1 });
  
  return {
    bloodPressure: records.map(r => ({
      date: r.date,
      systolic: r.vitalSigns?.bloodPressure?.systolic,
      diastolic: r.vitalSigns?.bloodPressure?.diastolic
    })).filter(r => r.systolic && r.diastolic),
    
    heartRate: records.map(r => ({
      date: r.date,
      value: r.vitalSigns?.heartRate?.value
    })).filter(r => r.value),
    
    weight: records.map(r => ({
      date: r.date,
      value: r.vitalSigns?.weight?.value
    })).filter(r => r.value)
  };
};

module.exports = mongoose.model('HealthRecord', healthRecordSchema);