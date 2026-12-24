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
  Avatar,
  Button,
  Switch,
  Divider,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', onPress: logout, style: 'destructive' }
      ]
    );
  };

  const editProfile = () => {
    Alert.alert('Edit Profile', 'Profile editing coming soon!');
  };

  const manageEmergencyContacts = () => {
    Alert.alert('Emergency Contacts', 'Emergency contact management coming soon!');
  };

  const manageMedicalInfo = () => {
    Alert.alert('Medical Information', 'Medical info management coming soon!');
  };

  const viewPrivacySettings = () => {
    Alert.alert('Privacy Settings', 'Privacy settings coming soon!');
  };

  const contactSupport = () => {
    Alert.alert(
      'Contact Support',
      'How would you like to contact support?',
      [
        { text: 'Email', onPress: () => Alert.alert('Email', 'support@eldercare-ai.com') },
        { text: 'Phone', onPress: () => Alert.alert('Phone', '1-800-ELDERCARE') },
        { text: 'Cancel', style: 'cancel' }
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
    header: {
      alignItems: 'center',
      padding: 24,
      backgroundColor: theme.colors.primary,
    },
    avatar: {
      marginBottom: 16,
    },
    userName: {
      fontSize: 24,
      fontWeight: 'bold',
      color: 'white',
      marginBottom: 4,
    },
    userEmail: {
      fontSize: 16,
      color: 'rgba(255, 255, 255, 0.8)',
      marginBottom: 8,
    },
    userAge: {
      fontSize: 14,
      color: 'rgba(255, 255, 255, 0.7)',
    },
    editButton: {
      marginTop: 16,
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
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
    emergencyContactItem: {
      paddingVertical: 8,
    },
    contactName: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    contactDetails: {
      fontSize: 14,
      color: theme.colors.placeholder,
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
    logoutButton: {
      margin: 16,
      backgroundColor: '#F44336',
    },
    emptyState: {
      alignItems: 'center',
      padding: 20,
    },
    emptyText: {
      fontSize: 14,
      color: theme.colors.placeholder,
      textAlign: 'center',
      marginTop: 8,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Profile Header */}
        <View style={styles.header}>
          <Avatar.Text
            size={80}
            label={user?.name?.charAt(0) || 'U'}
            style={styles.avatar}
          />
          <Text style={styles.userName}>{user?.name || 'User'}</Text>
          <Text style={styles.userEmail}>{user?.email || 'No email'}</Text>
          <Text style={styles.userAge}>Age: {user?.age || 'Not specified'}</Text>
          
          <Button
            mode="contained"
            onPress={editProfile}
            style={styles.editButton}
          >
            Edit Profile
          </Button>
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <Card style={styles.card}>
            <List.Item
              title="Phone Number"
              description={user?.phone || 'Not provided'}
              left={() => <List.Icon icon="phone" />}
              style={styles.listItem}
            />
            <Divider />
            <List.Item
              title="Address"
              description={
                user?.address ? 
                `${user.address.street}, ${user.address.city}, ${user.address.state}` :
                'Not provided'
              }
              left={() => <List.Icon icon="home" />}
              style={styles.listItem}
            />
          </Card>
        </View>

        {/* Emergency Contacts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Emergency Contacts</Text>
          <Card style={styles.card}>
            {user?.emergencyContacts && user.emergencyContacts.length > 0 ? (
              user.emergencyContacts.map((contact, index) => (
                <View key={index}>
                  <List.Item
                    title={contact.name}
                    description={`${contact.relationship} • ${contact.phone}`}
                    left={() => <List.Icon icon="contact-phone" />}
                    right={() => contact.isPrimary ? <List.Icon icon="star" /> : null}
                    style={styles.emergencyContactItem}
                  />
                  {index < user.emergencyContacts.length - 1 && <Divider />}
                </View>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Icon name="contact-phone" size={48} color={theme.colors.disabled} />
                <Text style={styles.emptyText}>No emergency contacts added</Text>
              </View>
            )}
            
            <Divider />
            <List.Item
              title="Manage Emergency Contacts"
              left={() => <List.Icon icon="edit" />}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={manageEmergencyContacts}
              style={styles.listItem}
            />
          </Card>
        </View>

        {/* Medical Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Medical Information</Text>
          <Card style={styles.card}>
            <List.Item
              title="Blood Type"
              description={user?.medicalInfo?.bloodType || 'Not specified'}
              left={() => <List.Icon icon="water-drop" />}
              style={styles.listItem}
            />
            <Divider />
            <List.Item
              title="Allergies"
              description={
                user?.medicalInfo?.allergies?.length > 0 ?
                user.medicalInfo.allergies.join(', ') :
                'None specified'
              }
              left={() => <List.Icon icon="warning" />}
              style={styles.listItem}
            />
            <Divider />
            <List.Item
              title="Medical Conditions"
              description={
                user?.medicalInfo?.conditions?.length > 0 ?
                user.medicalInfo.conditions.join(', ') :
                'None specified'
              }
              left={() => <List.Icon icon="medical-bag" />}
              style={styles.listItem}
            />
            <Divider />
            <List.Item
              title="Manage Medical Information"
              left={() => <List.Icon icon="edit" />}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={manageMedicalInfo}
              style={styles.listItem}
            />
          </Card>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <Card style={styles.card}>
            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Medication Reminders</Text>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
              />
            </View>
            <Divider />
            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Location Sharing</Text>
              <Switch
                value={locationEnabled}
                onValueChange={setLocationEnabled}
              />
            </View>
            <Divider />
            <List.Item
              title="App Settings"
              left={() => <List.Icon icon="settings" />}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={() => navigation.navigate('Settings')}
              style={styles.listItem}
            />
            <Divider />
            <List.Item
              title="Privacy Settings"
              left={() => <List.Icon icon="security" />}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={viewPrivacySettings}
              style={styles.listItem}
            />
          </Card>
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <Card style={styles.card}>
            <List.Item
              title="Contact Support"
              description="Get help with the app"
              left={() => <List.Icon icon="help" />}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={contactSupport}
              style={styles.listItem}
            />
            <Divider />
            <List.Item
              title="App Version"
              description="1.0.0"
              left={() => <List.Icon icon="info" />}
              style={styles.listItem}
            />
          </Card>
        </View>

        {/* Logout Button */}
        <Button
          mode="contained"
          onPress={handleLogout}
          style={styles.logoutButton}
          icon="logout"
        >
          Sign Out
        </Button>
      </ScrollView>
    </View>
  );
}