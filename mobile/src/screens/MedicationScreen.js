import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  RefreshControl,
} from 'react-native';
import {
  Card,
  Button,
  FAB,
  Chip,
  IconButton,
  Badge,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../contexts/ThemeContext';
import { medicationService } from '../services/medicationService';

export default function MedicationScreen({ navigation }) {
  const { theme } = useTheme();
  const [medications, setMedications] = useState([]);
  const [todaySchedule, setTodaySchedule] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('today'); // 'today', 'all', 'schedule'

  useEffect(() => {
    loadMedications();
    loadTodaySchedule();
  }, []);

  const loadMedications = async () => {
    try {
      setLoading(true);
      const response = await medicationService.getMedications(true);
      setMedications(response.medications || []);
    } catch (error) {
      console.error('Error loading medications:', error);
      Alert.alert('Error', 'Failed to load medications');
    } finally {
      setLoading(false);
    }
  };

  const loadTodaySchedule = async () => {
    try {
      const response = await medicationService.getTodaySchedule();
      setTodaySchedule(response.schedule || []);
    } catch (error) {
      console.error('Error loading schedule:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadMedications(), loadTodaySchedule()]);
    setRefreshing(false);
  };

  const markAsTaken = async (medicationId, scheduledTime) => {
    try {
      await medicationService.markAsTaken(medicationId, {
        timeTaken: new Date().toISOString(),
        scheduledTime
      });
      
      Alert.alert('Success', 'Medication marked as taken');
      onRefresh();
    } catch (error) {
      Alert.alert('Error', 'Failed to mark medication as taken');
    }
  };

  const markAsMissed = async (medicationId, scheduledTime) => {
    Alert.alert(
      'Missed Medication',
      'Why did you miss this medication?',
      [
        { text: 'Forgot', onPress: () => recordMissed(medicationId, scheduledTime, 'Forgot to take') },
        { text: 'Side Effects', onPress: () => recordMissed(medicationId, scheduledTime, 'Experienced side effects') },
        { text: 'Other', onPress: () => recordMissed(medicationId, scheduledTime, 'Other reason') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const recordMissed = async (medicationId, scheduledTime, reason) => {
    try {
      await medicationService.markAsMissed(medicationId, reason);
      Alert.alert('Recorded', 'Missed medication has been recorded');
      onRefresh();
    } catch (error) {
      Alert.alert('Error', 'Failed to record missed medication');
    }
  };

  const renderTodayScheduleItem = ({ item }) => {
    const isPastDue = new Date() > new Date(`${new Date().toDateString()} ${item.time}`);
    
    return (
      <Card style={[styles.scheduleCard, isPastDue && styles.pastDueCard]}>
        <View style={styles.scheduleItem}>
          <View style={styles.timeContainer}>
            <Text style={[styles.timeText, { color: theme.colors.primary }]}>
              {medicationService.formatMedicationTime(item.time)}
            </Text>
            {isPastDue && (
              <Badge style={styles.pastDueBadge}>Past Due</Badge>
            )}
          </View>
          
          <View style={styles.medicationInfo}>
            <Text style={styles.medicationName}>{item.medicationName}</Text>
            <Text style={styles.dosageText}>{item.amount}</Text>
            {item.withFood && (
              <Chip icon="food" compact style={styles.foodChip}>
                With Food
              </Chip>
            )}
          </View>
          
          <View style={styles.actionButtons}>
            <Button
              mode="contained"
              compact
              onPress={() => markAsTaken(item.medicationId, item.time)}
              style={styles.takenButton}
            >
              Taken
            </Button>
            <Button
              mode="outlined"
              compact
              onPress={() => markAsMissed(item.medicationId, item.time)}
              style={styles.missedButton}
            >
              Missed
            </Button>
          </View>
        </View>
      </Card>
    );
  };

  const renderMedicationItem = ({ item }) => {
    const nextDose = medicationService.getNextDoseTime(item);
    const needsRefill = medicationService.shouldShowLowStockWarning(item);
    const medicationColor = medicationService.getMedicationColor(item);

    return (
      <Card style={styles.medicationCard}>
        <View style={styles.medicationHeader}>
          <View style={[styles.medicationIcon, { backgroundColor: medicationColor }]}>
            <Icon name="medication" size={24} color="white" />
          </View>
          
          <View style={styles.medicationDetails}>
            <Text style={styles.medicationName}>{item.name}</Text>
            <Text style={styles.medicationType}>{item.type}</Text>
            <Text style={styles.dosageInfo}>
              {medicationService.getDosageInstructions(item)}
            </Text>
          </View>
          
          <IconButton
            icon="more-vert"
            onPress={() => showMedicationOptions(item)}
          />
        </View>

        {nextDose && (
          <View style={styles.nextDoseContainer}>
            <Icon name="schedule" size={16} color={theme.colors.primary} />
            <Text style={styles.nextDoseText}>
              Next dose: {nextDose.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
              })}
            </Text>
          </View>
        )}

        {needsRefill && (
          <View style={styles.warningContainer}>
            <Icon name="warning" size={16} color="#FF9800" />
            <Text style={styles.warningText}>
              Low stock: {item.stockQuantity} remaining
            </Text>
          </View>
        )}

        <View style={styles.medicationTimes}>
          {item.dosage.times.map((time, index) => (
            <Chip key={index} compact style={styles.timeChip}>
              {medicationService.formatMedicationTime(time)}
            </Chip>
          ))}
        </View>
      </Card>
    );
  };

  const showMedicationOptions = (medication) => {
    Alert.alert(
      medication.name,
      'What would you like to do?',
      [
        { text: 'Edit', onPress: () => editMedication(medication) },
        { text: 'View Details', onPress: () => viewMedicationDetails(medication) },
        { text: 'Delete', onPress: () => deleteMedication(medication), style: 'destructive' },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const editMedication = (medication) => {
    // Navigate to edit screen (to be implemented)
    Alert.alert('Edit Medication', 'Edit functionality coming soon!');
  };

  const viewMedicationDetails = (medication) => {
    // Navigate to details screen (to be implemented)
    Alert.alert('Medication Details', `
Name: ${medication.name}
Type: ${medication.type}
Dosage: ${medication.dosage.amount}
Frequency: ${medication.dosage.frequency}
Times: ${medication.dosage.times.join(', ')}
${medication.dosage.withFood ? 'Take with food' : ''}
${medication.notes ? `Notes: ${medication.notes}` : ''}
    `);
  };

  const deleteMedication = (medication) => {
    Alert.alert(
      'Delete Medication',
      `Are you sure you want to delete ${medication.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await medicationService.deleteMedication(medication._id);
              Alert.alert('Success', 'Medication deleted');
              onRefresh();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete medication');
            }
          }
        }
      ]
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'today':
        return (
          <FlatList
            data={todaySchedule}
            renderItem={renderTodayScheduleItem}
            keyExtractor={(item, index) => `schedule-${index}`}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Icon name="medication" size={64} color={theme.colors.disabled} />
                <Text style={styles.emptyText}>No medications scheduled for today</Text>
              </View>
            }
          />
        );
      
      case 'all':
        return (
          <FlatList
            data={medications}
            renderItem={renderMedicationItem}
            keyExtractor={(item) => item._id}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Icon name="medication" size={64} color={theme.colors.disabled} />
                <Text style={styles.emptyText}>No medications added yet</Text>
                <Button
                  mode="contained"
                  onPress={() => Alert.alert('Add Medication', 'Add medication functionality coming soon!')}
                  style={styles.addButton}
                >
                  Add Your First Medication
                </Button>
              </View>
            }
          />
        );
      
      default:
        return null;
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    tabContainer: {
      flexDirection: 'row',
      backgroundColor: theme.colors.surface,
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    tab: {
      flex: 1,
      paddingVertical: 12,
      alignItems: 'center',
      borderRadius: 8,
      marginHorizontal: 4,
    },
    activeTab: {
      backgroundColor: theme.colors.primary,
    },
    tabText: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    activeTabText: {
      color: 'white',
    },
    content: {
      flex: 1,
      padding: 16,
    },
    scheduleCard: {
      marginBottom: 12,
      elevation: 2,
    },
    pastDueCard: {
      borderLeftWidth: 4,
      borderLeftColor: '#F44336',
    },
    scheduleItem: {
      padding: 16,
    },
    timeContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    timeText: {
      fontSize: 20,
      fontWeight: 'bold',
      marginRight: 12,
    },
    pastDueBadge: {
      backgroundColor: '#F44336',
    },
    medicationInfo: {
      marginBottom: 12,
    },
    medicationName: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: 4,
    },
    dosageText: {
      fontSize: 14,
      color: theme.colors.placeholder,
      marginBottom: 8,
    },
    foodChip: {
      alignSelf: 'flex-start',
    },
    actionButtons: {
      flexDirection: 'row',
      justifyContent: 'space-around',
    },
    takenButton: {
      flex: 0.4,
    },
    missedButton: {
      flex: 0.4,
    },
    medicationCard: {
      marginBottom: 16,
      elevation: 2,
    },
    medicationHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
    },
    medicationIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
    },
    medicationDetails: {
      flex: 1,
    },
    medicationType: {
      fontSize: 14,
      color: theme.colors.placeholder,
      textTransform: 'capitalize',
    },
    dosageInfo: {
      fontSize: 14,
      color: theme.colors.text,
      marginTop: 4,
    },
    nextDoseContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingBottom: 8,
    },
    nextDoseText: {
      fontSize: 14,
      color: theme.colors.primary,
      marginLeft: 8,
    },
    warningContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingBottom: 8,
    },
    warningText: {
      fontSize: 14,
      color: '#FF9800',
      marginLeft: 8,
    },
    medicationTimes: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: 16,
      paddingBottom: 16,
    },
    timeChip: {
      marginRight: 8,
      marginBottom: 4,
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
      marginBottom: 24,
    },
    addButton: {
      paddingHorizontal: 20,
    },
  });

  return (
    <View style={styles.container}>
      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <View
          style={[styles.tab, activeTab === 'today' && styles.activeTab]}
          onTouchEnd={() => setActiveTab('today')}
        >
          <Text style={[styles.tabText, activeTab === 'today' && styles.activeTabText]}>
            Today
          </Text>
        </View>
        <View
          style={[styles.tab, activeTab === 'all' && styles.activeTab]}
          onTouchEnd={() => setActiveTab('all')}
        >
          <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>
            All Medications
          </Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {renderTabContent()}
      </View>

      {/* Add Medication FAB */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => Alert.alert('Add Medication', 'Add medication functionality coming soon!')}
      />
    </View>
  );
}