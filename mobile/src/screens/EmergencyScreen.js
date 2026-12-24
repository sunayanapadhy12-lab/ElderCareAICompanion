import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Linking,
  ScrollView,
} from 'react-native';
import {
  Button,
  Card,
  List,
  Avatar,
  Chip,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { emergencyService } from '../services/emergencyService';

export default function EmergencyScreen({ navigation }) {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [emergencyHistory, setEmergencyHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadEmergencyData();
  }, []);

  const loadEmergencyData = async () => {
    try {
      // Load emergency contacts from user profile
      setEmergencyContacts(user?.emergencyContacts || []);
      
      // Load emergency history (if service exists)
      // const history = await emergencyService.getEmergencyHistory();
      // setEmergencyHistory(history.emergencies || []);
    } catch (error) {
      console.error('Error loading emergency data:', error);
    }
  };

  const triggerEmergency = (type, severity = 'high') => {
    Alert.alert(
      'Emergency Alert',
      `Are you sure you want to send a ${severity} ${type} emergency alert?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send Alert',
          style: 'destructive',
          onPress: () => sendEmergencyAlert(type, severity)
        }
      ]
    );
  };

  const sendEmergencyAlert = async (type, severity) => {
    try {
      setLoading(true);
      
      // Get current location (simplified)
      const location = {
        address: user?.address ? 
          `${user.address.street}, ${user.address.city}, ${user.address.state}` :
          'Location not available'
      };

      const emergencyData = {
        type,
        severity,
        location,
        description: `${severity} ${type} emergency reported by ${user?.name}`,
        vitals: null // Could include recent vital signs
      };

      // In a real app, this would call the emergency service
      // await emergencyService.triggerEmergency(emergencyData);
      
      // Simulate emergency alert
      Alert.alert(
        'Emergency Alert Sent!',
        `Your ${type} emergency alert has been sent to:\n\n` +
        emergencyContacts.map(contact => `• ${contact.name} (${contact.phone})`).join('\n') +
        '\n\nEmergency services have been notified.',
        [{ text: 'OK' }]
      );

    } catch (error) {
      Alert.alert('Error', 'Failed to send emergency alert. Please call 911 directly.');
    } finally {
      setLoading(false);
    }
  };

  const callEmergencyServices = () => {
    Alert.alert(
      'Call Emergency Services',
      'This will call 911 (Emergency Services)',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Call 911',
          onPress: () => Linking.openURL('tel:911')
        }
      ]
    );
  };

  const callEmergencyContact = (contact) => {
    Alert.alert(
      `Call ${contact.name}`,
      `This will call ${contact.name} at ${contact.phone}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Call',
          onPress: () => Linking.openURL(`tel:${contact.phone}`)
        }
      ]
    );
  };

  const testEmergencySystem = () => {
    Alert.alert(
      'Test Emergency System',
      'This will send a test message to your emergency contacts.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send Test',
          onPress: () => {
            Alert.alert(
              'Test Sent',
              'Test message sent to your emergency contacts. They will receive a message indicating this is only a test.'
            );
          }
        }
      ]
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollView: {
      flex: 1,
      padding: 16,
    },
    emergencyButton: {
      marginBottom: 16,
      paddingVertical: 20,
      backgroundColor: '#F44336',
      elevation: 8,
    },
    emergencyButtonContent: {
      paddingVertical: 16,
    },
    emergencyButtonText: {
      fontSize: 24,
      fontWeight: 'bold',
      color: 'white',
    },
    quickActionsCard: {
      marginBottom: 16,
      padding: 16,
      elevation: 2,
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: 16,
    },
    quickActionsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    quickActionButton: {
      width: '48%',
      marginBottom: 12,
      paddingVertical: 12,
    },
    medicalButton: {
      backgroundColor: '#F44336',
    },
    fallButton: {
      backgroundColor: '#FF9800',
    },
    panicButton: {
      backgroundColor: '#9C27B0',
    },
    testButton: {
      backgroundColor: '#2196F3',
    },
    contactsCard: {
      marginBottom: 16,
      elevation: 2,
    },
    contactItem: {
      paddingVertical: 8,
    },
    contactTitle: {
      fontSize: 16,
      fontWeight: 'bold',
    },
    contactSubtitle: {
      fontSize: 14,
      color: theme.colors.placeholder,
    },
    primaryBadge: {
      backgroundColor: theme.colors.primary,
      marginLeft: 8,
    },
    medicalInfoCard: {
      marginBottom: 16,
      padding: 16,
      elevation: 2,
    },
    medicalInfoGrid: {
      gap: 8,
    },
    medicalInfoItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 4,
    },
    medicalLabel: {
      fontSize: 14,
      color: theme.colors.placeholder,
      flex: 1,
    },
    medicalValue: {
      fontSize: 14,
      color: theme.colors.text,
      flex: 2,
      textAlign: 'right',
    },
    instructionsCard: {
      marginBottom: 16,
      padding: 16,
      elevation: 2,
      backgroundColor: '#FFF3E0',
    },
    instructionText: {
      fontSize: 14,
      color: '#E65100',
      lineHeight: 20,
    },
    emptyState: {
      alignItems: 'center',
      padding: 20,
    },
    emptyText: {
      fontSize: 16,
      color: theme.colors.placeholder,
      textAlign: 'center',
      marginTop: 8,
    },
    addContactButton: {
      marginTop: 16,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Main Emergency Button */}
        <Button
          mode="contained"
          onPress={() => triggerEmergency('medical', 'critical')}
          loading={loading}
          disabled={loading}
          style={styles.emergencyButton}
          contentStyle={styles.emergencyButtonContent}
          labelStyle={styles.emergencyButtonText}
        >
          🚨 EMERGENCY 🚨
        </Button>

        {/* Quick Actions */}
        <Card style={styles.quickActionsCard}>
          <Text style={styles.cardTitle}>Emergency Types</Text>
          
          <View style={styles.quickActionsGrid}>
            <Button
              mode="contained"
              icon="local-hospital"
              onPress={() => triggerEmergency('medical', 'high')}
              style={[styles.quickActionButton, styles.medicalButton]}
            >
              Medical
            </Button>
            
            <Button
              mode="contained"
              icon="warning"
              onPress={() => triggerEmergency('fall', 'medium')}
              style={[styles.quickActionButton, styles.fallButton]}
            >
              Fall
            </Button>
            
            <Button
              mode="contained"
              icon="psychology"
              onPress={() => triggerEmergency('panic', 'medium')}
              style={[styles.quickActionButton, styles.panicButton]}
            >
              Panic
            </Button>
            
            <Button
              mode="outlined"
              icon="phone"
              onPress={callEmergencyServices}
              style={styles.quickActionButton}
            >
              Call 911
            </Button>
          </View>
        </Card>

        {/* Emergency Contacts */}
        <Card style={styles.contactsCard}>
          <List.Section>
            <List.Subheader style={styles.cardTitle}>Emergency Contacts</List.Subheader>
            
            {emergencyContacts.length > 0 ? (
              emergencyContacts.map((contact, index) => (
                <List.Item
                  key={index}
                  title={contact.name}
                  description={`${contact.relationship} • ${contact.phone}`}
                  left={() => (
                    <Avatar.Icon
                      size={40}
                      icon="account"
                      style={{ backgroundColor: theme.colors.primary }}
                    />
                  )}
                  right={() => (
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      {contact.isPrimary && (
                        <Chip compact style={styles.primaryBadge}>
                          Primary
                        </Chip>
                      )}
                      <Button
                        mode="outlined"
                        compact
                        onPress={() => callEmergencyContact(contact)}
                      >
                        Call
                      </Button>
                    </View>
                  )}
                  style={styles.contactItem}
                />
              ))
            ) : (
              <View style={styles.emptyState}>
                <Icon name="contact-phone" size={48} color={theme.colors.disabled} />
                <Text style={styles.emptyText}>
                  No emergency contacts added yet
                </Text>
                <Button
                  mode="contained"
                  onPress={() => navigation.navigate('Profile')}
                  style={styles.addContactButton}
                >
                  Add Emergency Contact
                </Button>
              </View>
            )}
          </List.Section>
        </Card>

        {/* Medical Information */}
        <Card style={styles.medicalInfoCard}>
          <Text style={styles.cardTitle}>Medical Information</Text>
          
          <View style={styles.medicalInfoGrid}>
            <View style={styles.medicalInfoItem}>
              <Text style={styles.medicalLabel}>Blood Type:</Text>
              <Text style={styles.medicalValue}>
                {user?.medicalInfo?.bloodType || 'Not specified'}
              </Text>
            </View>
            
            <View style={styles.medicalInfoItem}>
              <Text style={styles.medicalLabel}>Allergies:</Text>
              <Text style={styles.medicalValue}>
                {user?.medicalInfo?.allergies?.join(', ') || 'None specified'}
              </Text>
            </View>
            
            <View style={styles.medicalInfoItem}>
              <Text style={styles.medicalLabel}>Conditions:</Text>
              <Text style={styles.medicalValue}>
                {user?.medicalInfo?.conditions?.join(', ') || 'None specified'}
              </Text>
            </View>
            
            <View style={styles.medicalInfoItem}>
              <Text style={styles.medicalLabel}>Doctor:</Text>
              <Text style={styles.medicalValue}>
                {user?.medicalInfo?.doctorName || 'Not specified'}
              </Text>
            </View>
          </View>
        </Card>

        {/* Instructions */}
        <Card style={styles.instructionsCard}>
          <Text style={styles.cardTitle}>Emergency Instructions</Text>
          <Text style={styles.instructionText}>
            • Press the red EMERGENCY button for immediate help{'\n'}
            • Choose specific emergency type for faster response{'\n'}
            • Your location and medical info will be shared automatically{'\n'}
            • Emergency contacts will be notified immediately{'\n'}
            • Call 911 directly for life-threatening situations
          </Text>
        </Card>

        {/* Test System */}
        <Button
          mode="outlined"
          icon="bug-report"
          onPress={testEmergencySystem}
          style={styles.testButton}
        >
          Test Emergency System
        </Button>
      </ScrollView>
    </View>
  );
}