import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Card, Button, Avatar, Badge } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useSocket } from '../contexts/SocketContext';
import { medicationService } from '../services/medicationService';
import { healthService } from '../services/healthService';
import { conversationService } from '../services/conversationService';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { socket } = useSocket();
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    todaysMedications: [],
    upcomingReminders: [],
    recentHealth: null,
    emergencyAlerts: 0,
    conversationCount: 0,
  });

  useEffect(() => {
    loadDashboardData();
    setupSocketListeners();
  }, []);

  const setupSocketListeners = () => {
    if (socket) {
      socket.on('medication_alert', handleMedicationAlert);
      socket.on('emergency_detected', handleEmergencyDetected);
      socket.on('health_emergency', handleHealthEmergency);
    }
  };

  const handleMedicationAlert = (data) => {
    Alert.alert(
      'Medication Reminder',
      `Time to take your ${data.medicationName}`,
      [
        { text: 'Remind Later', style: 'cancel' },
        { text: 'Mark as Taken', onPress: () => markMedicationTaken(data.medicationId) },
      ]
    );
  };

  const handleEmergencyDetected = (data) => {
    Alert.alert(
      'Emergency Detected',
      'The AI detected you might need help. Are you okay?',
      [
        { text: 'I\'m Fine', style: 'cancel' },
        { text: 'Get Help', onPress: () => navigation.navigate('Emergency') },
      ]
    );
  };

  const handleHealthEmergency = (data) => {
    Alert.alert(
      'Health Alert',
      'Your vital signs show concerning values. Please check with your doctor.',
      [
        { text: 'OK', onPress: () => navigation.navigate('Health') },
      ]
    );
  };

  const loadDashboardData = async () => {
    try {
      setRefreshing(true);
      
      // Load today's medications
      const medicationsResponse = await medicationService.getTodaySchedule();
      
      // Load recent health data
      const healthResponse = await healthService.getHealthSummary(7);
      
      // Load conversation count
      const conversationsResponse = await conversationService.getConversations(1, 1);
      
      setDashboardData({
        todaysMedications: medicationsResponse.schedule || [],
        upcomingReminders: getUpcomingReminders(medicationsResponse.schedule || []),
        recentHealth: healthResponse,
        emergencyAlerts: healthResponse?.emergencyAlerts || 0,
        conversationCount: conversationsResponse?.pagination?.totalRecords || 0,
      });
    } catch (error) {
      console.error('Dashboard load error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const getUpcomingReminders = (medications) => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    return medications
      .filter(med => {
        const [hours, minutes] = med.time.split(':').map(Number);
        const medTime = hours * 60 + minutes;
        return medTime > currentTime;
      })
      .slice(0, 3)
      .sort((a, b) => a.time.localeCompare(b.time));
  };

  const markMedicationTaken = async (medicationId) => {
    try {
      await medicationService.markAsTaken(medicationId);
      loadDashboardData(); // Refresh data
    } catch (error) {
      Alert.alert('Error', 'Failed to mark medication as taken');
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    const name = user?.name || 'Friend';
    
    if (hour < 12) return `Good morning, ${name}!`;
    if (hour < 17) return `Good afternoon, ${name}!`;
    return `Good evening, ${name}!`;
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
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 24,
      padding: 16,
      backgroundColor: theme.colors.primary,
      borderRadius: 12,
    },
    avatar: {
      marginRight: 16,
    },
    greeting: {
      flex: 1,
    },
    greetingText: {
      fontSize: 24,
      fontWeight: 'bold',
      color: 'white',
      marginBottom: 4,
    },
    dateText: {
      fontSize: 16,
      color: 'rgba(255, 255, 255, 0.8)',
    },
    settingsButton: {
      padding: 8,
    },
    quickActions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 24,
    },
    quickActionButton: {
      flex: 1,
      marginHorizontal: 4,
      paddingVertical: 20,
      backgroundColor: theme.colors.surface,
      borderRadius: 12,
      alignItems: 'center',
      elevation: 2,
    },
    quickActionIcon: {
      marginBottom: 8,
    },
    quickActionText: {
      fontSize: 14,
      fontWeight: 'bold',
      color: theme.colors.text,
      textAlign: 'center',
    },
    emergencyButton: {
      backgroundColor: '#F44336',
    },
    emergencyText: {
      color: 'white',
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: 12,
      marginTop: 8,
    },
    card: {
      marginBottom: 16,
      elevation: 2,
    },
    medicationItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.disabled,
    },
    medicationTime: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.primary,
      marginRight: 16,
      minWidth: 60,
    },
    medicationInfo: {
      flex: 1,
    },
    medicationName: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    medicationDose: {
      fontSize: 14,
      color: theme.colors.placeholder,
    },
    medicationButton: {
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    healthSummary: {
      padding: 16,
    },
    healthItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 8,
    },
    healthLabel: {
      fontSize: 16,
      color: theme.colors.text,
    },
    healthValue: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.colors.primary,
    },
    emptyState: {
      padding: 32,
      alignItems: 'center',
    },
    emptyText: {
      fontSize: 16,
      color: theme.colors.placeholder,
      textAlign: 'center',
      marginTop: 16,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={loadDashboardData} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Avatar.Text
            size={60}
            label={user?.name?.charAt(0) || 'U'}
            style={styles.avatar}
          />
          <View style={styles.greeting}>
            <Text style={styles.greetingText}>{getGreeting()}</Text>
            <Text style={styles.dateText}>
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => navigation.navigate('Settings')}
          >
            <Icon name="settings" size={28} color="white" />
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('Chat')}
          >
            <Icon name="chat" size={32} color={theme.colors.primary} style={styles.quickActionIcon} />
            <Text style={styles.quickActionText}>Talk to AI</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('Medications')}
          >
            <Icon name="medication" size={32} color={theme.colors.primary} style={styles.quickActionIcon} />
            <Text style={styles.quickActionText}>Medications</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('Health')}
          >
            <Icon name="favorite" size={32} color={theme.colors.primary} style={styles.quickActionIcon} />
            <Text style={styles.quickActionText}>Health</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickActionButton, styles.emergencyButton]}
            onPress={() => navigation.navigate('Emergency')}
          >
            <Icon name="emergency" size={32} color="white" style={styles.quickActionIcon} />
            <Text style={[styles.quickActionText, styles.emergencyText]}>Emergency</Text>
          </TouchableOpacity>
        </View>

        {/* Today's Medications */}
        <Text style={styles.sectionTitle}>Today's Medications</Text>
        <Card style={styles.card}>
          {dashboardData.todaysMedications.length > 0 ? (
            dashboardData.todaysMedications.map((med, index) => (
              <View key={index} style={styles.medicationItem}>
                <Text style={styles.medicationTime}>{med.time}</Text>
                <View style={styles.medicationInfo}>
                  <Text style={styles.medicationName}>{med.medicationName}</Text>
                  <Text style={styles.medicationDose}>{med.amount}</Text>
                </View>
                <Button
                  mode="contained"
                  compact
                  style={styles.medicationButton}
                  onPress={() => markMedicationTaken(med.medicationId)}
                >
                  Taken
                </Button>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Icon name="medication" size={48} color={theme.colors.disabled} />
              <Text style={styles.emptyText}>No medications scheduled for today</Text>
            </View>
          )}
        </Card>

        {/* Health Summary */}
        <Text style={styles.sectionTitle}>Health Summary</Text>
        <Card style={styles.card}>
          <View style={styles.healthSummary}>
            {dashboardData.recentHealth ? (
              <>
                <View style={styles.healthItem}>
                  <Text style={styles.healthLabel}>Health Records</Text>
                  <Text style={styles.healthValue}>{dashboardData.recentHealth.totalRecords}</Text>
                </View>
                <View style={styles.healthItem}>
                  <Text style={styles.healthLabel}>Average Mood</Text>
                  <Text style={styles.healthValue}>
                    {dashboardData.recentHealth.averageMood ? 
                      `${dashboardData.recentHealth.averageMood}/10` : 'N/A'}
                  </Text>
                </View>
                <View style={styles.healthItem}>
                  <Text style={styles.healthLabel}>Emergency Alerts</Text>
                  <Text style={[styles.healthValue, { color: dashboardData.emergencyAlerts > 0 ? '#F44336' : theme.colors.success }]}>
                    {dashboardData.emergencyAlerts}
                  </Text>
                </View>
              </>
            ) : (
              <View style={styles.emptyState}>
                <Icon name="favorite" size={48} color={theme.colors.disabled} />
                <Text style={styles.emptyText}>No recent health data</Text>
              </View>
            )}
          </View>
        </Card>

        {/* Upcoming Reminders */}
        {dashboardData.upcomingReminders.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Upcoming Reminders</Text>
            <Card style={styles.card}>
              {dashboardData.upcomingReminders.map((reminder, index) => (
                <View key={index} style={styles.medicationItem}>
                  <Text style={styles.medicationTime}>{reminder.time}</Text>
                  <View style={styles.medicationInfo}>
                    <Text style={styles.medicationName}>{reminder.medicationName}</Text>
                    <Text style={styles.medicationDose}>{reminder.amount}</Text>
                  </View>
                  <Icon name="schedule" size={24} color={theme.colors.primary} />
                </View>
              ))}
            </Card>
          </>
        )}
      </ScrollView>
    </View>
  );
}