const mongoose = require('mongoose');

const dosageSchema = new mongoose.Schema({
  amount: { type: String, required: true }, // e.g., "1 tablet", "5ml"
  unit: { type: String, required: true }, // e.g., "tablet", "ml", "mg"
  frequency: { type: String, required: true }, // e.g., "twice daily", "every 8 hours"
  times: [String], // e.g., ["08:00", "20:00"]
  withFood: { type: Boolean, default: false },
  instructions: String
});

const medicationSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  name: { 
    type: String, 
    required: true,
    trim: true
  },
  genericName: String,
  type: { 
    type: String, 
    enum: ['tablet', 'capsule', 'liquid', 'injection', 'cream', 'inhaler', 'drops', 'other'],
    required: true
  },
  dosage: dosageSchema,
  prescribedBy: {
    doctorName: String,
    doctorPhone: String,
    prescriptionDate: Date
  },
  startDate: { 
    type: Date, 
    required: true 
  },
  endDate: Date, // null for ongoing medications
  isActive: { 
    type: Boolean, 
    default: true 
  },
  color: String, // for pill identification
  shape: String, // for pill identification
  sideEffects: [String],
  interactions: [String],
  purpose: String, // what condition it treats
  reminderEnabled: { 
    type: Boolean, 
    default: true 
  },
  stockQuantity: { 
    type: Number, 
    default: 0 
  },
  lowStockThreshold: { 
    type: Number, 
    default: 7 
  },
  refillReminder: { 
    type: Boolean, 
    default: true 
  },
  notes: String
}, {
  timestamps: true
});

// Index for efficient queries
medicationSchema.index({ userId: 1, isActive: 1 });
medicationSchema.index({ userId: 1, 'dosage.times': 1 });

// Virtual for next dose time
medicationSchema.virtual('nextDose').get(function() {
  if (!this.dosage.times || this.dosage.times.length === 0) return null;
  
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();
  
  for (const timeStr of this.dosage.times) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const doseTime = hours * 60 + minutes;
    
    if (doseTime > currentTime) {
      const nextDose = new Date(now);
      nextDose.setHours(hours, minutes, 0, 0);
      return nextDose;
    }
  }
  
  // If no dose today, return first dose tomorrow
  const [hours, minutes] = this.dosage.times[0].split(':').map(Number);
  const nextDose = new Date(now);
  nextDose.setDate(nextDose.getDate() + 1);
  nextDose.setHours(hours, minutes, 0, 0);
  return nextDose;
});

// Check if medication needs refill
medicationSchema.virtual('needsRefill').get(function() {
  return this.stockQuantity <= this.lowStockThreshold;
});

// Get today's doses
medicationSchema.methods.getTodaysDoses = function() {
  return this.dosage.times.map(time => ({
    medicationId: this._id,
    medicationName: this.name,
    time: time,
    amount: this.dosage.amount,
    withFood: this.dosage.withFood,
    instructions: this.dosage.instructions
  }));
};

medicationSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Medication', medicationSchema);