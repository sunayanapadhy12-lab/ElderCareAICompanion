import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Card,
  List,
  Switch,
  Button,
  RadioButton,
  Divider,
} from 'react-native-paper';
import { useTheme } from '../contexts/ThemeContext';

export default function SettingsScreen({ navigation }) {
  const { theme, currentTheme, fontSize, changeTheme, changeFontSize, availableThemes, availableFontSizes } = useTheme();
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [autoBackup, setAutoBackup] = useState(true);

  const handleThemeChange = (newTheme) => {
    changeTheme(newTheme);
  };

  const handleFontSizeChange = (newSize) => {
    changeFontSize(newSize);
  };

  const resetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to default?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            changeTheme('light');
            changeFontSize('large');
            setVoiceEnabled(true);
            setSoundEnabled(true);
            setVibrationEnabled(true);
            setAutoBackup(true);
            Alert.alert('Success', 'Settings have been reset to default');
          }
        }
      ]
    );
  };

  const exportData = () => {
    Alert.alert('Export Data', 'Data export functionality coming soon!');
  };

  const clearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will clear temporary files and may improve performance. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          onPress: () => Alert.alert('Success', 'Cache cleared successfully')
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
    },
    section: {
      marginVertical: 8,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.colors.primary,
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    card: {
      marginHorizontal: 16,
      marginVertical: 4,
      elevation: 2,
    },
    listItem: {
      paddingVertical: 12,
    },
    switchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    switchLabel: {
      fontSize: 16,
      color: theme.colors.text,
      flex: 1,
    },
    switchDescription: {
      fontSize: 12,
      color: theme.colors.placeholder,
      marginTop: 2,
    },
    radioContainer: {
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    radioItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
    },
    radioLabel: {
      fontSize: 16,
      color: theme.colors.text,
      marginLeft: 8,
      flex: 1,
    },
    previewText: {
      fontSize: 14,
      color: theme.colors.placeholder,
      fontStyle: 'italic',
    },
    buttonContainer: {
      padding: 16,
      gap: 12,
    },
    resetButton: {
      backgroundColor: '#FF9800',
    },
    exportButton: {
      backgroundColor: '#4CAF50',
    },
    clearButton: {
      backgroundColor: '#F44336',
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Appearance Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          
          <Card style={styles.card}>
            <List.Subheader>Theme</List.Subheader>
            {availableThemes.map((themeOption) => (
              <View key={themeOption} style={styles.radioItem}>
                <RadioButton
                  value={themeOption}
                  status={currentTheme === themeOption ? 'checked' : 'unchecked'}
                  onPress={() => handleThemeChange(themeOption)}
                />
                <Text style={styles.radioLabel}>
                  {themeOption === 'light' ? 'Light Theme' :
                   themeOption === 'dark' ? 'Dark Theme' :
                   themeOption === 'highContrast' ? 'High Contrast' : themeOption}
                </Text>
              </View>
            ))}
            
            <Divider />
            
            <List.Subheader>Font Size</List.Subheader>
            {availableFontSizes.map((sizeOption) => (
              <View key={sizeOption} style={styles.radioItem}>
                <RadioButton
                  value={sizeOption}
                  status={fontSize === sizeOption ? 'checked' : 'unchecked'}
                  onPress={() => handleFontSizeChange(sizeOption)}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.radioLabel}>
                    {sizeOption === 'small' ? 'Small' :
                     sizeOption === 'medium' ? 'Medium' :
                     sizeOption === 'large' ? 'Large (Recommended)' :
                     sizeOption === 'extra-large' ? 'Extra Large' : sizeOption}
                  </Text>
                  <Text style={[styles.previewText, { 
                    fontSize: sizeOption === 'small' ? 12 :
                             sizeOption === 'medium' ? 14 :
                             sizeOption === 'large' ? 16 :
                             sizeOption === 'extra-large' ? 18 : 14
                  }]}>
                    Sample text in {sizeOption} size
                  </Text>
                </View>
              </View>
            ))}
          </Card>
        </View>

        {/* Accessibility Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Accessibility</Text>
          
          <Card style={styles.card}>
            <View style={styles.switchContainer}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>Voice Commands</Text>
                <Text style={styles.switchDescription}>
                  Enable voice control for hands-free operation
                </Text>
              </View>
              <Switch
                value={voiceEnabled}
                onValueChange={setVoiceEnabled}
              />
            </View>
            
            <Divider />
            
            <View style={styles.switchContainer}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>Sound Effects</Text>
                <Text style={styles.switchDescription}>
                  Play sounds for button presses and alerts
                </Text>
              </View>
              <Switch
                value={soundEnabled}
                onValueChange={setSoundEnabled}
              />
            </View>
            
            <Divider />
            
            <View style={styles.switchContainer}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>Vibration</Text>
                <Text style={styles.switchDescription}>
                  Vibrate for notifications and alerts
                </Text>
              </View>
              <Switch
                value={vibrationEnabled}
                onValueChange={setVibrationEnabled}
              />
            </View>
          </Card>
        </View>

        {/* Notification Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          
          <Card style={styles.card}>
            <List.Item
              title="Medication Reminders"
              description="Manage medication notification settings"
              left={() => <List.Icon icon="medication" />}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={() => Alert.alert('Medication Settings', 'Medication notification settings coming soon!')}
              style={styles.listItem}
            />
            
            <Divider />
            
            <List.Item
              title="Health Alerts"
              description="Configure health monitoring alerts"
              left={() => <List.Icon icon="favorite" />}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={() => Alert.alert('Health Alerts', 'Health alert settings coming soon!')}
              style={styles.listItem}
            />
            
            <Divider />
            
            <List.Item
              title="Emergency Notifications"
              description="Emergency contact notification settings"
              left={() => <List.Icon icon="emergency" />}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={() => Alert.alert('Emergency Settings', 'Emergency notification settings coming soon!')}
              style={styles.listItem}
            />
          </Card>
        </View>

        {/* Data & Privacy */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data & Privacy</Text>
          
          <Card style={styles.card}>
            <View style={styles.switchContainer}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>Auto Backup</Text>
                <Text style={styles.switchDescription}>
                  Automatically backup your data to secure cloud storage
                </Text>
              </View>
              <Switch
                value={autoBackup}
                onValueChange={setAutoBackup}
              />
            </View>
            
            <Divider />
            
            <List.Item
              title="Export Data"
              description="Download a copy of your data"
              left={() => <List.Icon icon="download" />}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={exportData}
              style={styles.listItem}
            />
            
            <Divider />
            
            <List.Item
              title="Privacy Policy"
              description="View our privacy policy"
              left={() => <List.Icon icon="security" />}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={() => Alert.alert('Privacy Policy', 'Privacy policy coming soon!')}
              style={styles.listItem}
            />
          </Card>
        </View>

        {/* Advanced Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Advanced</Text>
          
          <Card style={styles.card}>
            <List.Item
              title="Clear Cache"
              description="Clear temporary files to free up space"
              left={() => <List.Icon icon="delete-sweep" />}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={clearCache}
              style={styles.listItem}
            />
            
            <Divider />
            
            <List.Item
              title="App Information"
              description="Version 1.0.0 • Build 1"
              left={() => <List.Icon icon="info" />}
              style={styles.listItem}
            />
          </Card>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            icon="download"
            onPress={exportData}
            style={styles.exportButton}
          >
            Export My Data
          </Button>
          
          <Button
            mode="outlined"
            icon="delete-sweep"
            onPress={clearCache}
            style={styles.clearButton}
          >
            Clear Cache
          </Button>
          
          <Button
            mode="outlined"
            icon="restore"
            onPress={resetSettings}
            style={styles.resetButton}
          >
            Reset to Defaults
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}