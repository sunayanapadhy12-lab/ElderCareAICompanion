import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  RefreshControl,
} from 'react-native';
import {
  Card,
  Button,
  FAB,
  Chip,
  ProgressBar,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../contexts/ThemeContext';
import { healthService } from '../services/healthService';

export default function HealthScreen({ navigation }) {
  const { theme } = useTheme();
  const [healthSummary, setHealthSummary] = useState(null);
  const [recentRecords, setRecentRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadHealthData();
  }, []);

  const loadHealthData = async () => {
    try {
      setLoading(true);
      
      // Load health summary
      const summaryResponse = await healthService.getHealthSummary(7);
      setHealthSummary(summaryResponse);
      
      // Load recent records
      const recordsResponse = await healthService.getHealthRecords('all', 5, 1, 7);
      setRecentRecords(recordsResponse.records || []);
      
    } catch (error) {
      console.error('Error loading health data:', error);
      Alert.alert('Error', 'Failed to load health data');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHealthData();
    setRefreshing(false);
  };

  const addVitalSigns = () => {
    Alert.alert(
      'Add Vital Signs',
      'What would you like to record?',
      [
        { text: 'Blood Pressure', onPress: () => showVitalSignsForm('bloodPressure') },
        { text: 'Heart Rate', onPress: () => showVitalSignsForm('heartRate') },
        { text: 'Temperature', onPress: () => showVitalSignsForm('temperature') },
        { text: 'Weight', onPress: () => showVitalSignsForm('weight') },
        { text: 'All Vitals', onPress: () => showVitalSignsForm('all') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const showVitalSignsForm = (type) => {
    // This would navigate to a form screen
    Alert.alert('Vital Signs Form', `${type} form coming soon!`);
  };

  const addSymptoms = () => {
    Alert.alert('Add Symptoms', 'Symptom tracking form coming soon!');
  };

  const viewHealthTrends = () => {
    Alert.alert('Health Trends', 'Health trends and charts coming soon!');
  };

  const renderHealthScore = () => {
    const score = healthSummary?.healthScore || 85;
    const scoreColor = healthService.getHealthScoreColor(score);
    
    return (
      <Card style={styles.scoreCard}>
        <View style={styles.scoreContainer}>
          <View style={styles.scoreCircle}>
            <Text style={[styles.scoreText, { color: scoreColor }]}>{score}</Text>
            <Text style={styles.scoreLabel}>Health Score</Text>
          </View>
          
          <View style={styles.scoreDetails}>
            <Text style={styles.scoreDescription}>
              {score >= 80 ? 'Excellent health status' :
               score >= 60 ? 'Good health status' :
               'Needs attention'}
            </Text>
            
            <ProgressBar
              progress={score / 100}
              color={scoreColor}
              style={styles.progressBar}
            />
          </View>
        </View>
      </Card>
    );
  };

  const renderQuickStats = () => {
    if (!healthSummary) return null;

    return (
      <Card style={styles.statsCard}>
        <Text style={styles.cardTitle}>This Week</Text>
        
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Icon name="favorite" size={24} color="#F44336" />
            <Text style={styles.statNumber}>{healthSummary.totalRecords}</Text>
            <Text style={styles.statLabel}>Records</Text>
          </View>
          
          <View style={styles.statItem}>
            <Icon name="sentiment-satisfied" size={24} color="#4CAF50" />
            <Text style={styles.statNumber}>
              {healthSummary.averageMood ? healthSummary.averageMood.toFixed(1) : 'N/A'}
            </Text>
            <Text style={styles.statLabel}>Avg Mood</Text>
          </View>
          
          <View style={styles.statItem}>
            <Icon name="warning" size={24} color="#FF9800" />
            <Text style={styles.statNumber}>{healthSummary.emergencyAlerts}</Text>
            <Text style={styles.statLabel}>Alerts</Text>
          </View>
        </View>
      </Card>
    );
  };

  const renderRecentVitals = () => {
    if (!healthSummary?.recentVitals) return null;

    const { recentVitals } = healthSummary;
    
    return (
      <Card style={styles.vitalsCard}>
        <Text style={styles.cardTitle}>Latest Vital Signs</Text>
        <Text style={styles.vitalsDate}>
          {new Date(recentVitals.date).toLocaleDateString()}
        </Text>
        
        <View style={styles.vitalsGrid}>
          {recentVitals.bloodPressure && (
            <View style={styles.vitalItem}>
              <Text style={styles.vitalLabel}>Blood Pressure</Text>
              <Text style={styles.vitalValue}>
                {recentVitals.bloodPressure.systolic}/{recentVitals.bloodPressure.diastolic}
              </Text>
              <Text style={styles.vitalUnit}>mmHg</Text>
            </View>
          )}
          
          {recentVitals.heartRate && (
            <View style={styles.vitalItem}>
              <Text style={styles.vitalLabel}>Heart Rate</Text>
              <Text style={styles.vitalValue}>{recentVitals.heartRate.value}</Text>
              <Text style={styles.vitalUnit}>bpm</Text>
            </View>
          )}
          
          {recentVitals.temperature && (
            <View style={styles.vitalItem}>
              <Text style={styles.vitalLabel}>Temperature</Text>
              <Text style={styles.vitalValue}>{recentVitals.temperature.value}</Text>
              <Text style={styles.vitalUnit}>°F</Text>
            </View>
          )}
        </View>
      </Card>
    );
  };

  const renderRecentSymptoms = () => {
    if (!healthSummary?.recentSymptoms || healthSummary.recentSymptoms.length === 0) {
      return null;
    }

    return (
      <Card style={styles.symptomsCard}>
        <Text style={styles.cardTitle}>Recent Symptoms</Text>
        
        <View style={styles.symptomsContainer}>
          {healthSummary.recentSymptoms.slice(0, 3).map((symptom, index) => {
            const severityColor = healthService.getSeverityColor(symptom.severity);
            
            return (
              <View key={index} style={styles.symptomItem}>
                <View style={styles.symptomHeader}>
                  <Text style={styles.symptomName}>{symptom.name}</Text>
                  <Chip
                    style={[styles.severityChip, { backgroundColor: severityColor }]}
                    textStyle={{ color: 'white' }}
                    compact
                  >
                    {symptom.severity}/10
                  </Chip>
                </View>
                <Text style={styles.symptomDate}>
                  {new Date(symptom.date).toLocaleDateString()}
                </Text>
              </View>
            );
          })}
        </View>
      </Card>
    );
  };

  const renderQuickActions = () => {
    return (
      <Card style={styles.actionsCard}>
        <Text style={styles.cardTitle}>Quick Actions</Text>
        
        <View style={styles.actionsGrid}>
          <Button
            mode="contained"
            icon="favorite"
            onPress={addVitalSigns}
            style={styles.actionButton}
            contentStyle={styles.actionButtonContent}
          >
            Add Vitals
          </Button>
          
          <Button
            mode="outlined"
            icon="sick"
            onPress={addSymptoms}
            style={styles.actionButton}
            contentStyle={styles.actionButtonContent}
          >
            Log Symptoms
          </Button>
          
          <Button
            mode="outlined"
            icon="trending-up"
            onPress={viewHealthTrends}
            style={styles.actionButton}
            contentStyle={styles.actionButtonContent}
          >
            View Trends
          </Button>
        </View>
      </Card>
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
    scoreCard: {
      marginBottom: 16,
      padding: 20,
      elevation: 2,
    },
    scoreContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    scoreCircle: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: theme.colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 20,
    },
    scoreText: {
      fontSize: 24,
      fontWeight: 'bold',
    },
    scoreLabel: {
      fontSize: 12,
      color: theme.colors.placeholder,
    },
    scoreDetails: {
      flex: 1,
    },
    scoreDescription: {
      fontSize: 16,
      color: theme.colors.text,
      marginBottom: 8,
    },
    progressBar: {
      height: 8,
      borderRadius: 4,
    },
    statsCard: {
      marginBottom: 16,
      padding: 20,
      elevation: 2,
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: 16,
    },
    statsGrid: {
      flexDirection: 'row',
      justifyContent: 'space-around',
    },
    statItem: {
      alignItems: 'center',
    },
    statNumber: {
      fontSize: 20,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginTop: 8,
    },
    statLabel: {
      fontSize: 12,
      color: theme.colors.placeholder,
      marginTop: 4,
    },
    vitalsCard: {
      marginBottom: 16,
      padding: 20,
      elevation: 2,
    },
    vitalsDate: {
      fontSize: 14,
      color: theme.colors.placeholder,
      marginBottom: 16,
    },
    vitalsGrid: {
      flexDirection: 'row',
      justifyContent: 'space-around',
    },
    vitalItem: {
      alignItems: 'center',
    },
    vitalLabel: {
      fontSize: 12,
      color: theme.colors.placeholder,
      textAlign: 'center',
    },
    vitalValue: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginTop: 4,
    },
    vitalUnit: {
      fontSize: 12,
      color: theme.colors.placeholder,
      marginTop: 2,
    },
    symptomsCard: {
      marginBottom: 16,
      padding: 20,
      elevation: 2,
    },
    symptomsContainer: {
      gap: 12,
    },
    symptomItem: {
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.disabled,
    },
    symptomHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    symptomName: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    severityChip: {
      height: 24,
    },
    symptomDate: {
      fontSize: 12,
      color: theme.colors.placeholder,
    },
    actionsCard: {
      marginBottom: 16,
      padding: 20,
      elevation: 2,
    },
    actionsGrid: {
      gap: 12,
    },
    actionButton: {
      marginBottom: 8,
    },
    actionButtonContent: {
      paddingVertical: 8,
    },
    fab: {
      position: 'absolute',
      margin: 16,
      right: 0,
      bottom: 0,
    },
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 40,
    },
    emptyText: {
      fontSize: 18,
      color: theme.colors.placeholder,
      textAlign: 'center',
      marginTop: 16,
    },
  });

  if (loading && !healthSummary) {
    return (
      <View style={styles.emptyState}>
        <Icon name="favorite" size={64} color={theme.colors.disabled} />
        <Text style={styles.emptyText}>Loading your health data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {renderHealthScore()}
        {renderQuickStats()}
        {renderRecentVitals()}
        {renderRecentSymptoms()}
        {renderQuickActions()}
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={addVitalSigns}
      />
    </View>
  );
}