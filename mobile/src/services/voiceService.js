import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';

class VoiceService {
  constructor() {
    this.isListening = false;
    this.recording = null;
    this.sound = null;
  }

  // Text-to-Speech for AI responses
  async speak(text, options = {}) {
    try {
      const speechOptions = {
        language: 'en-US',
        pitch: 1.0,
        rate: 0.8, // Slower rate for elderly users
        voice: 'com.apple.ttsbundle.Samantha-compact', // Friendly voice
        ...options
      };

      await Speech.speak(text, speechOptions);
      return true;
    } catch (error) {
      console.error('Text-to-speech error:', error);
      return false;
    }
  }

  // Stop current speech
  async stopSpeaking() {
    try {
      await Speech.stop();
      return true;
    } catch (error) {
      console.error('Stop speech error:', error);
      return false;
    }
  }

  // Check if currently speaking
  isSpeaking() {
    return Speech.isSpeakingAsync();
  }

  // Voice commands for elderly users
  async startListening() {
    try {
      if (this.isListening) {
        return false;
      }

      // Request permissions
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Audio permission not granted');
      }

      // Configure audio session
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // Start recording
      const recordingOptions = {
        android: {
          extension: '.m4a',
          outputFormat: Audio.RECORDING_OPTION_ANDROID_OUTPUT_FORMAT_MPEG_4,
          audioEncoder: Audio.RECORDING_OPTION_ANDROID_AUDIO_ENCODER_AAC,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
        },
        ios: {
          extension: '.m4a',
          outputFormat: Audio.RECORDING_OPTION_IOS_OUTPUT_FORMAT_MPEG4AAC,
          audioQuality: Audio.RECORDING_OPTION_IOS_AUDIO_QUALITY_HIGH,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
      };

      this.recording = new Audio.Recording();
      await this.recording.prepareToRecordAsync(recordingOptions);
      await this.recording.startAsync();
      
      this.isListening = true;
      return true;
    } catch (error) {
      console.error('Start listening error:', error);
      return false;
    }
  }

  // Stop listening and process voice command
  async stopListening() {
    try {
      if (!this.isListening || !this.recording) {
        return null;
      }

      await this.recording.stopAndUnloadAsync();
      const uri = this.recording.getURI();
      
      this.isListening = false;
      this.recording = null;

      // Here you would typically send the audio to a speech-to-text service
      // For now, we'll return a mock result
      return {
        uri,
        transcript: 'Mock voice command transcript',
        confidence: 0.95
      };
    } catch (error) {
      console.error('Stop listening error:', error);
      return null;
    }
  }

  // Process voice commands specific to elderly care
  processVoiceCommand(transcript) {
    const command = transcript.toLowerCase().trim();
    
    // Emergency commands
    if (command.includes('help') || command.includes('emergency') || command.includes('call')) {
      return {
        type: 'emergency',
        action: 'trigger_emergency',
        message: 'Emergency detected in voice command'
      };
    }

    // Medication commands
    if (command.includes('medication') || command.includes('pills') || command.includes('medicine')) {
      return {
        type: 'medication',
        action: 'show_medications',
        message: 'Opening medication management'
      };
    }

    // Health commands
    if (command.includes('health') || command.includes('blood pressure') || command.includes('symptoms')) {
      return {
        type: 'health',
        action: 'show_health',
        message: 'Opening health monitoring'
      };
    }

    // Chat commands
    if (command.includes('talk') || command.includes('chat') || command.includes('conversation')) {
      return {
        type: 'chat',
        action: 'open_chat',
        message: 'Opening AI companion chat'
      };
    }

    // Default - treat as chat message
    return {
      type: 'chat',
      action: 'send_message',
      message: transcript
    };
  }

  // Play notification sounds
  async playNotificationSound(type = 'default') {
    try {
      let soundFile;
      
      switch (type) {
        case 'medication':
          soundFile = require('../../assets/sounds/medication-reminder.wav');
          break;
        case 'emergency':
          soundFile = require('../../assets/sounds/emergency-alert.wav');
          break;
        case 'health':
          soundFile = require('../../assets/sounds/health-notification.wav');
          break;
        default:
          soundFile = require('../../assets/sounds/default-notification.wav');
      }

      const { sound } = await Audio.Sound.createAsync(soundFile);
      this.sound = sound;
      
      await sound.playAsync();
      
      // Clean up after playing
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          sound.unloadAsync();
        }
      });

      return true;
    } catch (error) {
      console.error('Play notification sound error:', error);
      return false;
    }
  }

  // Cleanup resources
  async cleanup() {
    try {
      if (this.recording) {
        await this.recording.stopAndUnloadAsync();
        this.recording = null;
      }
      
      if (this.sound) {
        await this.sound.unloadAsync();
        this.sound = null;
      }
      
      await Speech.stop();
      this.isListening = false;
    } catch (error) {
      console.error('Voice service cleanup error:', error);
    }
  }
}

export default new VoiceService();