import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {
  TextInput,
  Button,
  Card,
  Title,
  Paragraph,
  HelperText,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

export default function LoginScreen({ navigation }) {
  const { login, loading, error, clearError } = useAuth();
  const { theme } = useTheme();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    clearError();
    
    if (!validateForm()) {
      return;
    }

    const result = await login(formData.email.toLowerCase().trim(), formData.password);
    
    if (!result.success) {
      Alert.alert('Login Failed', result.error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollView: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: 20,
    },
    logoContainer: {
      alignItems: 'center',
      marginBottom: 40,
    },
    logo: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    logoText: {
      fontSize: 32,
      fontWeight: 'bold',
      color: 'white',
    },
    appName: {
      fontSize: 28,
      fontWeight: 'bold',
      color: theme.colors.primary,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: 16,
      color: theme.colors.placeholder,
      textAlign: 'center',
      marginTop: 8,
    },
    card: {
      padding: 20,
      marginBottom: 20,
      elevation: 4,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      textAlign: 'center',
      marginBottom: 20,
      color: theme.colors.text,
    },
    input: {
      marginBottom: 16,
      fontSize: 18,
    },
    passwordContainer: {
      position: 'relative',
    },
    passwordToggle: {
      position: 'absolute',
      right: 12,
      top: 20,
      zIndex: 1,
    },
    loginButton: {
      marginTop: 20,
      paddingVertical: 8,
    },
    loginButtonContent: {
      paddingVertical: 8,
    },
    forgotPassword: {
      textAlign: 'center',
      marginTop: 16,
      color: theme.colors.primary,
      fontSize: 16,
    },
    registerContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 20,
    },
    registerText: {
      fontSize: 16,
      color: theme.colors.text,
    },
    registerLink: {
      fontSize: 16,
      color: theme.colors.primary,
      fontWeight: 'bold',
      marginLeft: 4,
    },
    errorText: {
      color: theme.colors.error,
      fontSize: 14,
      textAlign: 'center',
      marginTop: 10,
    },
    features: {
      marginTop: 30,
    },
    featureItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    featureIcon: {
      marginRight: 12,
    },
    featureText: {
      fontSize: 16,
      color: theme.colors.text,
      flex: 1,
    },
  });

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollView}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo and App Name */}
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Icon name="favorite" size={50} color="white" />
          </View>
          <Text style={styles.appName}>ElderCare AI</Text>
          <Text style={styles.subtitle}>Your caring companion</Text>
        </View>

        {/* Login Form */}
        <Card style={styles.card}>
          <Title style={styles.title}>Welcome Back</Title>
          
          <TextInput
            label="Email Address"
            value={formData.email}
            onChangeText={(value) => handleInputChange('email', value)}
            mode="outlined"
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            error={!!errors.email}
            left={<TextInput.Icon icon="email" />}
          />
          <HelperText type="error" visible={!!errors.email}>
            {errors.email}
          </HelperText>

          <View style={styles.passwordContainer}>
            <TextInput
              label="Password"
              value={formData.password}
              onChangeText={(value) => handleInputChange('password', value)}
              mode="outlined"
              style={styles.input}
              secureTextEntry={!showPassword}
              error={!!errors.password}
              left={<TextInput.Icon icon="lock" />}
              right={
                <TextInput.Icon
                  icon={showPassword ? 'eye-off' : 'eye'}
                  onPress={() => setShowPassword(!showPassword)}
                />
              }
            />
          </View>
          <HelperText type="error" visible={!!errors.password}>
            {errors.password}
          </HelperText>

          <Button
            mode="contained"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
            style={styles.loginButton}
            contentStyle={styles.loginButtonContent}
          >
            Sign In
          </Button>

          <Text
            style={styles.forgotPassword}
            onPress={() => Alert.alert('Forgot Password', 'Please contact support for password reset.')}
          >
            Forgot Password?
          </Text>

          {error && <Text style={styles.errorText}>{error}</Text>}
        </Card>

        {/* Register Link */}
        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>Don't have an account?</Text>
          <Text
            style={styles.registerLink}
            onPress={() => navigation.navigate('Register')}
          >
            Sign Up
          </Text>
        </View>

        {/* Features */}
        <View style={styles.features}>
          <View style={styles.featureItem}>
            <Icon name="chat" size={24} color={theme.colors.primary} style={styles.featureIcon} />
            <Text style={styles.featureText}>Talk to your AI companion anytime</Text>
          </View>
          <View style={styles.featureItem}>
            <Icon name="medication" size={24} color={theme.colors.primary} style={styles.featureIcon} />
            <Text style={styles.featureText}>Never miss your medications</Text>
          </View>
          <View style={styles.featureItem}>
            <Icon name="emergency" size={24} color={theme.colors.primary} style={styles.featureIcon} />
            <Text style={styles.featureText}>Emergency help at your fingertips</Text>
          </View>
          <View style={styles.featureItem}>
            <Icon name="favorite" size={24} color={theme.colors.primary} style={styles.featureIcon} />
            <Text style={styles.featureText}>Track your health easily</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}