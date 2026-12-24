import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DefaultTheme } from 'react-native-paper';

const ThemeContext = createContext();

// Define themes optimized for elderly users
const themes = {
  light: {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: '#2196F3',
      accent: '#FF9800',
      background: '#FFFFFF',
      surface: '#F5F5F5',
      text: '#000000',
      disabled: '#BDBDBD',
      placeholder: '#757575',
      backdrop: 'rgba(0, 0, 0, 0.5)',
      error: '#F44336',
      success: '#4CAF50',
      warning: '#FF9800',
    },
    fonts: {
      ...DefaultTheme.fonts,
      regular: {
        fontFamily: 'System',
        fontWeight: '400',
        fontSize: 18, // Larger default font size
      },
      medium: {
        fontFamily: 'System',
        fontWeight: '500',
        fontSize: 20,
      },
      light: {
        fontFamily: 'System',
        fontWeight: '300',
        fontSize: 16,
      },
      thin: {
        fontFamily: 'System',
        fontWeight: '100',
        fontSize: 16,
      },
    },
  },
  dark: {
    ...DefaultTheme,
    dark: true,
    colors: {
      ...DefaultTheme.colors,
      primary: '#2196F3',
      accent: '#FF9800',
      background: '#121212',
      surface: '#1E1E1E',
      text: '#FFFFFF',
      disabled: '#666666',
      placeholder: '#AAAAAA',
      backdrop: 'rgba(0, 0, 0, 0.7)',
      error: '#F44336',
      success: '#4CAF50',
      warning: '#FF9800',
    },
    fonts: {
      regular: {
        fontFamily: 'System',
        fontWeight: '400',
        fontSize: 18,
      },
      medium: {
        fontFamily: 'System',
        fontWeight: '500',
        fontSize: 20,
      },
      light: {
        fontFamily: 'System',
        fontWeight: '300',
        fontSize: 16,
      },
      thin: {
        fontFamily: 'System',
        fontWeight: '100',
        fontSize: 16,
      },
    },
  },
  highContrast: {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: '#000000',
      accent: '#FFFF00',
      background: '#FFFFFF',
      surface: '#F0F0F0',
      text: '#000000',
      disabled: '#808080',
      placeholder: '#404040',
      backdrop: 'rgba(0, 0, 0, 0.8)',
      error: '#FF0000',
      success: '#008000',
      warning: '#FFA500',
    },
    fonts: {
      regular: {
        fontFamily: 'System',
        fontWeight: '600', // Bolder text for better visibility
        fontSize: 20,
      },
      medium: {
        fontFamily: 'System',
        fontWeight: '700',
        fontSize: 22,
      },
      light: {
        fontFamily: 'System',
        fontWeight: '500',
        fontSize: 18,
      },
      thin: {
        fontFamily: 'System',
        fontWeight: '400',
        fontSize: 18,
      },
    },
  },
};

// Font size multipliers
const fontSizeMultipliers = {
  small: 0.8,
  medium: 1.0,
  large: 1.2,
  'extra-large': 1.5,
};

export function ThemeProvider({ children }) {
  const [currentTheme, setCurrentTheme] = useState('light');
  const [fontSize, setFontSize] = useState('large');
  const [theme, setTheme] = useState(themes.light);

  useEffect(() => {
    loadThemePreferences();
  }, []);

  useEffect(() => {
    updateTheme();
  }, [currentTheme, fontSize]);

  const loadThemePreferences = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('theme');
      const savedFontSize = await AsyncStorage.getItem('fontSize');
      
      if (savedTheme && themes[savedTheme]) {
        setCurrentTheme(savedTheme);
      }
      
      if (savedFontSize && fontSizeMultipliers[savedFontSize]) {
        setFontSize(savedFontSize);
      }
    } catch (error) {
      console.error('Error loading theme preferences:', error);
    }
  };

  const updateTheme = () => {
    const baseTheme = themes[currentTheme];
    const multiplier = fontSizeMultipliers[fontSize];
    
    const updatedTheme = {
      ...baseTheme,
      fonts: {
        ...baseTheme.fonts,
        regular: {
          ...baseTheme.fonts.regular,
          fontSize: Math.round(baseTheme.fonts.regular.fontSize * multiplier),
        },
        medium: {
          ...baseTheme.fonts.medium,
          fontSize: Math.round(baseTheme.fonts.medium.fontSize * multiplier),
        },
        light: {
          ...baseTheme.fonts.light,
          fontSize: Math.round(baseTheme.fonts.light.fontSize * multiplier),
        },
        thin: {
          ...baseTheme.fonts.thin,
          fontSize: Math.round(baseTheme.fonts.thin.fontSize * multiplier),
        },
      },
    };
    
    setTheme(updatedTheme);
  };

  const changeTheme = async (themeName) => {
    if (themes[themeName]) {
      setCurrentTheme(themeName);
      try {
        await AsyncStorage.setItem('theme', themeName);
      } catch (error) {
        console.error('Error saving theme preference:', error);
      }
    }
  };

  const changeFontSize = async (size) => {
    if (fontSizeMultipliers[size]) {
      setFontSize(size);
      try {
        await AsyncStorage.setItem('fontSize', size);
      } catch (error) {
        console.error('Error saving font size preference:', error);
      }
    }
  };

  const value = {
    theme,
    currentTheme,
    fontSize,
    availableThemes: Object.keys(themes),
    availableFontSizes: Object.keys(fontSizeMultipliers),
    changeTheme,
    changeFontSize,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}