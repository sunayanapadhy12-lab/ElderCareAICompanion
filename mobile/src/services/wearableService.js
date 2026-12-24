import { DeviceMotion } from 'expo-sensors';
import * as Location from 'expo-location';

class WearableService {
  constructor() {
    this.isMonitoring = false;
    this.motionSubscription = null;
    this.healthData = {
      steps: 0,
      heartRate: null,
      activity: 'unknown',
      location: null
    };
    this.fallDetectionEnabled = true;
    this.lastMotionData = null;
  }

  // Initialize wearable integration
  async initialize() {
    try {
      // Request permissions
      const { status: motionStatus } = await DeviceMotion.requestPermissionsAsync();
      const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();

      if (motionStatus !== 'granted') {
        console.warn('Motion permission not granted');
      }

      if (locationStatus !== 'granted') {
        console.warn('Location permission not granted');
      }

      return {
        motion: motionStatus === 'granted',
        location: locationStatus === 'granted'
      };
    } catch (error) {
      console.error('Wearable service initialization error:', error);
      return { motion: false, location: false };
    }
  }

  // Start monitoring device sensors
  async startMonitoring() {
    try {
      if (this.isMonitoring) {
        return false;
      }

      // Set update interval for elderly users (less frequent to save battery)
      DeviceMotion.setUpdateInterval(2000); // 2 seconds

      // Start motion monitoring
      this.motionSubscription = DeviceMotion.addListener((motionData) => {
        this.processMotionData(motionData);
      });

      this.isMonitoring = true;
      console.log('✅ Wearable monitoring started');
      return true;
    } catch (error) {
      console.error('Start monitoring error:', error);
      return false;
    }
  }

  // Stop monitoring
  async stopMonitoring() {
    try {
      if (this.motionSubscription) {
        this.motionSubscription.remove();
        this.motionSubscription = null;
      }

      this.isMonitoring = false;
      console.log('✅ Wearable monitoring stopped');
      return true;
    } catch (error) {
      console.error('Stop monitoring error:', error);
      return false;
    }
  }

  // Process motion data for health insights
  processMotionData(motionData) {
    try {
      const { acceleration, rotation } = motionData;
      
      if (!acceleration || !rotation) {
        return;
      }

      // Calculate movement intensity
      const intensity = Math.sqrt(
        Math.pow(acceleration.x, 2) +
        Math.pow(acceleration.y, 2) +
        Math.pow(acceleration.z, 2)
      );

      // Detect activity level
      let activity = 'sedentary';
      if (intensity > 1.5) {
        activity = 'active';
      } else if (intensity > 0.5) {
        activity = 'light';
      }

      // Fall detection for elderly safety
      if (this.fallDetectionEnabled) {
        this.detectFall(acceleration, rotation);
      }

      // Update health data
      this.healthData.activity = activity;
      this.lastMotionData = {
        timestamp: new Date(),
        intensity,
        acceleration,
        rotation
      };

      // Estimate steps (simple algorithm)
      if (intensity > 1.2 && this.lastMotionData) {
        const timeDiff = new Date() - new Date(this.lastMotionData.timestamp);
        if (timeDiff > 500) { // Minimum time between steps
          this.healthData.steps += 1;
        }
      }

    } catch (error) {
      console.error('Motion data processing error:', error);
    }
  }

  // Fall detection algorithm for elderly safety
  detectFall(acceleration, rotation) {
    try {
      const totalAcceleration = Math.sqrt(
        Math.pow(acceleration.x, 2) +
        Math.pow(acceleration.y, 2) +
        Math.pow(acceleration.z, 2)
      );

      const totalRotation = Math.sqrt(
        Math.pow(rotation.alpha, 2) +
        Math.pow(rotation.beta, 2) +
        Math.pow(rotation.gamma, 2)
      );

      // Fall detection thresholds (tuned for elderly users)
      const FALL_ACCELERATION_THRESHOLD = 2.5;
      const FALL_ROTATION_THRESHOLD = 3.0;

      if (totalAcceleration > FALL_ACCELERATION_THRESHOLD && 
          totalRotation > FALL_ROTATION_THRESHOLD) {
        
        // Potential fall detected
        this.handleFallDetection();
      }
    } catch (error) {
      console.error('Fall detection error:', error);
    }
  }

  // Handle fall detection event
  async handleFallDetection() {
    try {
      console.warn('⚠️ Potential fall detected');
      
      // Get current location
      const location = await this.getCurrentLocation();
      
      // Trigger fall detection alert
      const fallEvent = {
        type: 'fall_detected',
        timestamp: new Date().toISOString(),
        location,
        severity: 'high',
        autoDetected: true
      };

      // Here you would typically:
      // 1. Show immediate alert to user
      // 2. Start countdown for emergency call
      // 3. Send alert to emergency contacts
      // 4. Log the event for health monitoring

      return fallEvent;
    } catch (error) {
      console.error('Fall detection handling error:', error);
      return null;
    }
  }

  // Get current location for emergency services
  async getCurrentLocation() {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 10000,
      });

      this.healthData.location = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        timestamp: new Date(location.timestamp)
      };

      return this.healthData.location;
    } catch (error) {
      console.error('Get location error:', error);
      return null;
    }
  }

  // Simulate heart rate data (would integrate with actual wearable)
  async getHeartRate() {
    try {
      // In a real implementation, this would connect to:
      // - Apple HealthKit
      // - Google Fit
      // - Fitbit API
      // - Samsung Health
      // - Garmin Connect

      // Simulated heart rate for elderly user
      const baseHeartRate = 70;
      const variation = Math.random() * 20 - 10; // ±10 bpm variation
      const heartRate = Math.round(baseHeartRate + variation);

      this.healthData.heartRate = {
        value: heartRate,
        timestamp: new Date(),
        source: 'simulated'
      };

      return this.healthData.heartRate;
    } catch (error) {
      console.error('Get heart rate error:', error);
      return null;
    }
  }

  // Get comprehensive health summary
  getHealthSummary() {
    return {
      ...this.healthData,
      isMonitoring: this.isMonitoring,
      fallDetectionEnabled: this.fallDetectionEnabled,
      lastUpdate: this.lastMotionData?.timestamp || null
    };
  }

  // Configure fall detection sensitivity
  configureFallDetection(enabled, sensitivity = 'normal') {
    this.fallDetectionEnabled = enabled;
    
    // Adjust thresholds based on sensitivity
    switch (sensitivity) {
      case 'high':
        this.fallThresholds = { acceleration: 2.0, rotation: 2.5 };
        break;
      case 'low':
        this.fallThresholds = { acceleration: 3.0, rotation: 3.5 };
        break;
      default:
        this.fallThresholds = { acceleration: 2.5, rotation: 3.0 };
    }

    return {
      enabled: this.fallDetectionEnabled,
      sensitivity,
      thresholds: this.fallThresholds
    };
  }

  // Reset daily counters (call at midnight)
  resetDailyCounters() {
    this.healthData.steps = 0;
    console.log('✅ Daily health counters reset');
  }

  // Cleanup resources
  async cleanup() {
    try {
      await this.stopMonitoring();
      this.healthData = {
        steps: 0,
        heartRate: null,
        activity: 'unknown',
        location: null
      };
      console.log('✅ Wearable service cleaned up');
    } catch (error) {
      console.error('Wearable service cleanup error:', error);
    }
  }
}

export default new WearableService();