const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const emergencyContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  relationship: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  isPrimary: { type: Boolean, default: false }
});

const medicalInfoSchema = new mongoose.Schema({
  conditions: [String],
  allergies: [String],
  bloodType: String,
  doctorName: String,
  doctorPhone: String,
  insurance: String,
  emergencyMedicalInfo: String
});

const preferencesSchema = new mongoose.Schema({
  voiceEnabled: { type: Boolean, default: true },
  fontSize: { type: String, enum: ['small', 'medium', 'large', 'extra-large'], default: 'large' },
  theme: { type: String, enum: ['light', 'dark', 'high-contrast'], default: 'light' },
  language: { type: String, default: 'en' },
  reminderSound: { type: String, default: 'gentle' },
  emergencyAutoCall: { type: Boolean, default: true },
  locationSharing: { type: Boolean, default: true }
});

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    trim: true
  },
  email: { 
    type: String, 
    required: true, 
    unique: true,
    lowercase: true,
    trim: true
  },
  password: { 
    type: String, 
    required: true,
    minlength: 6
  },
  dateOfBirth: { 
    type: Date, 
    required: true 
  },
  phone: { 
    type: String, 
    required: true 
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: { type: String, default: 'US' }
  },
  emergencyContacts: [emergencyContactSchema],
  medicalInfo: medicalInfoSchema,
  preferences: { 
    type: preferencesSchema, 
    default: () => ({}) 
  },
  profilePicture: String,
  isActive: { 
    type: Boolean, 
    default: true 
  },
  lastActive: { 
    type: Date, 
    default: Date.now 
  },
  deviceTokens: [String], // For push notifications
  biometricEnabled: { 
    type: Boolean, 
    default: false 
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Update last active
userSchema.methods.updateLastActive = function() {
  this.lastActive = new Date();
  return this.save();
};

// Get age
userSchema.virtual('age').get(function() {
  const today = new Date();
  const birthDate = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
});

// Ensure virtual fields are serialized
userSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.password;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('User', userSchema);